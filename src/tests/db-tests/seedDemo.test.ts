import { and, eq, isNull } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { db } from '@/db';
import { demoOpportunities } from '@/db/demo/demoData';
import { seedDemo } from '@/db/demo/seedDemo';
import { opportunities, projects, signUps, users } from '@/db/schema';
import {
  cleanupTestTenant,
  createTestTenantAndAdmin,
  createTestVolunteer,
} from '../dal-tests/dal-test-utils';

const now = new Date('2026-11-29T12:00:00Z');

describe('seedDemo', () => {
  let tenant: Awaited<ReturnType<typeof createTestTenantAndAdmin>>['tenant'];
  let admin: Awaited<ReturnType<typeof createTestTenantAndAdmin>>['admin'];
  let employee: Awaited<ReturnType<typeof createTestVolunteer>>;

  beforeEach(async () => {
    ({ tenant, admin } = await createTestTenantAndAdmin());
    employee = await createTestVolunteer(tenant.id);
  });

  afterEach(async () => {
    await cleanupTestTenant(tenant.id);
  });

  async function tenantOpportunities() {
    return db.query.opportunities.findMany({
      where: eq(opportunities.tenantId, tenant.id),
      with: { signUps: { where: isNull(signUps.deletedAt) } },
    });
  }

  it('adds projects, opportunities, volunteers, and signups', async () => {
    const summary = await seedDemo(db, tenant.id, now);

    expect(summary).toMatchObject({
      tenantName: tenant.name,
      projects: 2,
      opportunities: demoOpportunities.length,
      volunteers: 12,
    });

    const seeded = await tenantOpportunities();
    expect(seeded).toHaveLength(demoOpportunities.length);
    expect(
      await db.select().from(projects).where(eq(projects.tenantId, tenant.id)),
    ).toHaveLength(2);
    expect(seeded.reduce((sum, o) => sum + o.signUps.length, 0)).toBe(
      summary.signUps,
    );
  });

  it('gives most opportunities a shared demo photo', async () => {
    await seedDemo(db, tenant.id, now);
    const seeded = await tenantOpportunities();

    const withPhotos = seeded.filter((o) => o.imageUrl !== null);
    expect(withPhotos.length).toBeGreaterThan(10);
    expect(
      withPhotos.every((o) =>
        /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\/demo-images\/[a-z-]+\.jpg$/.test(
          o.imageUrl ?? '',
        ),
      ),
    ).toBe(true);
  });

  it('never fills an opportunity past its capacity', async () => {
    await seedDemo(db, tenant.id, now);

    for (const opportunity of await tenantOpportunities()) {
      if (opportunity.maxSignupsAllowed !== null) {
        expect(opportunity.signUps.length).toBeLessThanOrEqual(
          opportunity.maxSignupsAllowed,
        );
      }
    }
  });

  it('places dates relative to today, with upcoming and past opportunities', async () => {
    await seedDemo(db, tenant.id, now);
    const seeded = await tenantOpportunities();

    const upcoming = seeded.filter((o) => o.startTime > now);
    const past = seeded.filter((o) => o.startTime <= now);
    expect(upcoming.length).toBeGreaterThan(5);
    expect(past.length).toBeGreaterThan(3);

    const virtual = seeded.filter((o) => o.opportunityType === 'virtual');
    expect(virtual.every((o) => o.timeZone === null)).toBe(true);
    expect(seeded.some((o) => !o.isPublished)).toBe(true);
  });

  it('only logs hours on past opportunities', async () => {
    await seedDemo(db, tenant.id, now);

    for (const opportunity of await tenantOpportunities()) {
      if (opportunity.startTime > now) {
        expect(opportunity.signUps.every((s) => !s.workCompleted)).toBe(true);
      }
    }
  });

  it('gives the real accounts upcoming, completed, and unlogged signups', async () => {
    await seedDemo(db, tenant.id, now);

    const employeeSignUps = await db.query.signUps.findMany({
      where: eq(signUps.userId, employee.id),
      with: { opportunity: true },
    });

    expect(employeeSignUps.some((s) => s.opportunity.startTime > now)).toBe(
      true,
    );
    expect(employeeSignUps.some((s) => s.workCompleted)).toBe(true);
    expect(
      employeeSignUps.some(
        (s) => s.opportunity.startTime <= now && !s.workCompleted,
      ),
    ).toBe(true);

    const adminSignUps = await db
      .select()
      .from(signUps)
      .where(eq(signUps.userId, admin.id));
    expect(adminSignUps.length).toBeGreaterThan(0);
  });

  it('refuses to seed the same tenant twice', async () => {
    await seedDemo(db, tenant.id, now);

    await expect(seedDemo(db, tenant.id, now)).rejects.toThrow(
      'already has demo data',
    );
    expect(await tenantOpportunities()).toHaveLength(demoOpportunities.length);
  });

  it('refuses an unknown tenant', async () => {
    await expect(seedDemo(db, crypto.randomUUID(), now)).rejects.toThrow(
      'No active tenant',
    );
  });

  it('refuses a tenant with no admin and leaves nothing behind', async () => {
    await db
      .update(users)
      .set({ role: 'employee' })
      .where(and(eq(users.id, admin.id)));

    await expect(seedDemo(db, tenant.id, now)).rejects.toThrow('no admin');
    expect(
      await db.select().from(users).where(eq(users.tenantId, tenant.id)),
    ).toHaveLength(2);
  });
});
