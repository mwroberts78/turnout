import { fromZonedTime } from 'date-fns-tz';
import { and, eq, isNull, like } from 'drizzle-orm';
import type { db as AppDb } from '@/db';
import {
  mealOptions,
  opportunities,
  projects,
  signUps,
  tenants,
  users,
} from '@/db/schema';
import {
  DEMO_CLERK_ID_PREFIX,
  DEMO_TIME_ZONE,
  type DemoOpportunity,
  type DemoProjectKey,
  demoOpportunities,
  demoProjects,
  demoVolunteers,
  realUserSignups,
} from './demoData';
import { demoImageUrls } from './demoImages';

type Db = typeof AppDb;

export type DemoSeedSummary = {
  tenantName: string;
  projects: number;
  opportunities: number;
  volunteers: number;
  signUps: number;
};

const tshirtSizes = ['sm', 'md', 'lg', 'xl'] as const;

function toDateString(date: Date) {
  return date.toISOString().slice(0, 10);
}

function scheduleFor(opportunity: DemoOpportunity, now: Date) {
  const day = new Date(now);
  day.setUTCDate(day.getUTCDate() + opportunity.day);
  const hour = String(opportunity.startHour).padStart(2, '0');
  const local = `${toDateString(day)}T${hour}:00:00`;

  // Located opportunities happen at a local time; virtual ones are stored
  // in UTC and each viewer sees them in their own time zone.
  const startTime = opportunity.location
    ? fromZonedTime(local, DEMO_TIME_ZONE)
    : new Date(`${local}Z`);
  const endTime = new Date(
    startTime.getTime() + opportunity.hours * 60 * 60 * 1000,
  );

  return {
    startTime,
    endTime,
    timeZone: opportunity.location ? DEMO_TIME_ZONE : null,
  };
}

// Adds a full set of demo data to one existing tenant. It only ever adds
// rows, refuses a tenant that doesn't exist or was already seeded, and runs
// in a single transaction so a failure leaves nothing behind.
export async function seedDemo(
  db: Db,
  tenantId: string,
  now: Date = new Date(),
): Promise<DemoSeedSummary> {
  return db.transaction(async (tx) => {
    const tenant = await tx.query.tenants.findFirst({
      where: and(eq(tenants.id, tenantId), isNull(tenants.deletedAt)),
    });

    if (!tenant) throw new Error(`No active tenant with id ${tenantId}`);

    const [alreadySeeded] = await tx
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          eq(users.tenantId, tenantId),
          like(users.clerkUserId, `${DEMO_CLERK_ID_PREFIX}%`),
        ),
      )
      .limit(1);

    if (alreadySeeded) {
      throw new Error(
        `${tenant.name} already has demo data; refusing to add it twice`,
      );
    }

    const realUsers = await tx
      .select()
      .from(users)
      .where(and(eq(users.tenantId, tenantId), isNull(users.deletedAt)));
    const admin = realUsers.find((u) => u.role === 'admin');
    const employees = realUsers.filter((u) => u.role === 'employee');

    if (!admin) {
      throw new Error(
        `${tenant.name} has no admin user yet; sign up and create the organization first`,
      );
    }

    const volunteers = await tx
      .insert(users)
      .values(
        demoVolunteers.map(([firstName, lastName]) => ({
          tenantId,
          clerkUserId: `${DEMO_CLERK_ID_PREFIX}${crypto.randomUUID()}`,
          firstName,
          lastName,
          email: `${firstName}.${lastName}@example.com`.toLowerCase(),
          role: 'employee' as const,
        })),
      )
      .returning();

    const projectIds = {} as Record<DemoProjectKey, string>;
    for (const [key, project] of Object.entries(demoProjects)) {
      const [created] = await tx
        .insert(projects)
        .values({ ...project, tenantId, createdBy: admin.id })
        .returning({ id: projects.id });
      projectIds[key as DemoProjectKey] = created.id;
    }

    const opportunityIds = new Map<string, string>();
    const mealIdsByOpportunity = new Map<string, string[]>();
    const capacity = new Map<string, number | null>();
    const startTimes = new Map<string, Date>();
    let signUpCount = 0;

    for (const opportunity of demoOpportunities) {
      const schedule = scheduleFor(opportunity, now);
      const meals = opportunity.meals ?? [];

      const [created] = await tx
        .insert(opportunities)
        .values({
          tenantId,
          createdBy: admin.id,
          title: opportunity.title,
          description: opportunity.description,
          opportunityType: opportunity.opportunityType,
          location: opportunity.location,
          imageUrl: opportunity.image ? demoImageUrls[opportunity.image] : null,
          ...schedule,
          mealProvided: meals.length > 0,
          tshirtProvided: opportunity.tshirtProvided ?? false,
          maxSignupsAllowed: opportunity.maxSignupsAllowed,
          isPublished: opportunity.isPublished ?? true,
          projectId: opportunity.project
            ? projectIds[opportunity.project]
            : null,
        })
        .returning({ id: opportunities.id });

      opportunityIds.set(opportunity.title, created.id);
      capacity.set(created.id, opportunity.maxSignupsAllowed);
      startTimes.set(created.id, schedule.startTime);

      if (meals.length > 0) {
        const createdMeals = await tx
          .insert(mealOptions)
          .values(
            meals.map((mealName) => ({
              tenantId,
              opportunityId: created.id,
              mealName,
              createdBy: admin.id,
            })),
          )
          .returning({ id: mealOptions.id });
        mealIdsByOpportunity.set(
          created.id,
          createdMeals.map((m) => m.id),
        );
      }

      // Rotate through the volunteers so each opportunity gets a different mix.
      const offset = demoOpportunities.indexOf(opportunity);
      const signers = Array.from(
        { length: Math.min(opportunity.fakeSignups, volunteers.length) },
        (_, i) => volunteers[(offset + i) % volunteers.length],
      );

      if (signers.length > 0) {
        const mealIds = mealIdsByOpportunity.get(created.id) ?? [];
        const completed = opportunity.completed ?? 0;

        await tx.insert(signUps).values(
          signers.map((volunteer, i) => {
            const wantsMeal = mealIds.length > 0 && i % 3 !== 2;
            const wantsTShirt =
              (opportunity.tshirtProvided ?? false) && i % 2 === 0;
            const isCompleted = i < completed;

            return {
              tenantId,
              userId: volunteer.id,
              opportunityId: created.id,
              estimatedHours: opportunity.hours,
              actualHours: isCompleted
                ? opportunity.hours - (i % 4 === 3 ? 0.5 : 0)
                : null,
              workCompleted: isCompleted,
              wantsMeal,
              selectedMeal: wantsMeal ? mealIds[i % mealIds.length] : null,
              wantsTShirt,
              tshirtSize: wantsTShirt
                ? tshirtSizes[i % tshirtSizes.length]
                : null,
              createdBy: volunteer.id,
            };
          }),
        );
        signUpCount += signers.length;
      }
    }

    for (const signup of realUserSignups) {
      const people = signup.role === 'admin' ? [admin] : employees;
      const opportunityId = opportunityIds.get(signup.title);
      if (!opportunityId)
        throw new Error(`Unknown demo opportunity "${signup.title}"`);

      const max = capacity.get(opportunityId) ?? null;
      const isPast = (startTimes.get(opportunityId) ?? now) <= now;

      for (const person of people) {
        if (max !== null) {
          const taken = await tx
            .select({ id: signUps.id })
            .from(signUps)
            .where(eq(signUps.opportunityId, opportunityId));
          if (taken.length >= max) continue;
        }

        const opportunity = demoOpportunities.find(
          (o) => o.title === signup.title,
        );

        await tx.insert(signUps).values({
          tenantId,
          userId: person.id,
          opportunityId,
          estimatedHours: opportunity?.hours ?? 2,
          workCompleted: isPast && signup.loggedHours !== undefined,
          actualHours: isPast ? (signup.loggedHours ?? null) : null,
          createdBy: person.id,
        });
        signUpCount += 1;
      }
    }

    return {
      tenantName: tenant.name,
      projects: Object.keys(projectIds).length,
      opportunities: demoOpportunities.length,
      volunteers: volunteers.length,
      signUps: signUpCount,
    };
  });
}
