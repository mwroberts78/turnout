import type { DemoImage } from './demoImages';

// Content for the capstone demo. Dates are offsets from the day the seed runs
// so the demo never goes stale: negative days are in the past.

export const DEMO_TIME_ZONE = 'America/New_York';

// Fake volunteers exist only in the database (they can't sign in) and fill
// out signups and reports. Their Clerk IDs carry this prefix.
export const DEMO_CLERK_ID_PREFIX = 'demo-seed-';

export const demoVolunteers = [
  ['Jordan', 'Alvarez'],
  ['Casey', 'Nguyen'],
  ['Morgan', 'Patel'],
  ['Riley', 'Thompson'],
  ['Taylor', 'Brooks'],
  ['Avery', 'Kim'],
  ['Sam', 'Rodriguez'],
  ['Drew', 'Bennett'],
  ['Priya', 'Shah'],
  ['Marcus', 'Johnson'],
  ['Elena', 'Garcia'],
  ['Noah', 'Williams'],
] as const;

export type DemoProjectKey = 'serviceWeek' | 'cleanupMonth';

export const demoProjects: Record<
  DemoProjectKey,
  { title: string; description: string; isPublished: boolean }
> = {
  serviceWeek: {
    title: 'Week of Service',
    description:
      'Five days of volunteering across the city. Join one day or all five; every shift counts toward our company-wide goal of 500 hours.',
    isPublished: true,
  },
  cleanupMonth: {
    title: 'Community Cleanup Month',
    description:
      'A month of outdoor cleanups at parks, rivers, and schoolyards near our offices.',
    isPublished: true,
  },
};

export type DemoOpportunity = {
  title: string;
  description: string;
  opportunityType: 'in-person' | 'virtual' | 'skills-based';
  location: string | null;
  // Leave out to show the colored type placeholder instead of a photo.
  image?: DemoImage;
  // Days from today and local start hour (in DEMO_TIME_ZONE for located
  // opportunities, UTC-equivalent for virtual ones).
  day: number;
  startHour: number;
  hours: number;
  maxSignupsAllowed: number | null;
  meals?: string[];
  tshirtProvided?: boolean;
  isPublished?: boolean;
  project?: DemoProjectKey;
  // How many fake volunteers sign up, and (for past ones) how many of them
  // have their hours logged.
  fakeSignups: number;
  completed?: number;
};

export const demoOpportunities: DemoOpportunity[] = [
  // Week of Service: upcoming, grouped in a project.
  {
    title: 'Food bank sorting and packing',
    image: 'donation-sorting',
    description:
      'Sort donated food, check dates, and pack boxes for families. Closed-toe shoes required.',
    opportunityType: 'in-person',
    location: 'Downtown Community Food Bank, 210 Market St',
    day: 10,
    startHour: 9,
    hours: 3,
    maxSignupsAllowed: 12,
    meals: ['Turkey sandwich', 'Veggie wrap'],
    tshirtProvided: true,
    project: 'serviceWeek',
    fakeSignups: 9,
  },
  {
    title: 'Habitat build day',
    image: 'house-build',
    description:
      'Help frame walls and install siding on a Habitat for Humanity home. No experience needed; crew leaders will teach you.',
    opportunityType: 'in-person',
    location: '48 Linden Ave',
    day: 11,
    startHour: 8,
    hours: 6,
    maxSignupsAllowed: 8,
    meals: ['Pizza', 'Salad'],
    tshirtProvided: true,
    project: 'serviceWeek',
    fakeSignups: 7,
  },
  {
    title: 'Senior center game afternoon',
    image: 'senior-support',
    description:
      'Play cards, board games, and trivia with residents. Bring your best stories.',
    opportunityType: 'in-person',
    location: 'Maple Grove Senior Center',
    day: 12,
    startHour: 13,
    hours: 2,
    maxSignupsAllowed: 10,
    project: 'serviceWeek',
    fakeSignups: 4,
  },
  {
    title: 'Resume reviews for job seekers',
    image: 'skills-consulting',
    description:
      'Review resumes one-on-one over video with clients from the workforce center.',
    opportunityType: 'virtual',
    location: null,
    day: 13,
    startHour: 17,
    hours: 2,
    maxSignupsAllowed: 6,
    project: 'serviceWeek',
    fakeSignups: 6,
  },
  {
    title: 'Riverbank tree planting',
    image: 'community-garden',
    description:
      'Plant native saplings along the river trail. Gloves and tools provided.',
    opportunityType: 'in-person',
    location: 'Riverside Trailhead',
    day: 14,
    startHour: 9,
    hours: 4,
    maxSignupsAllowed: 20,
    meals: ['BBQ chicken', 'Grilled veggies'],
    tshirtProvided: true,
    project: 'serviceWeek',
    fakeSignups: 5,
  },

  // Other upcoming opportunities.
  {
    title: 'Coding club mentor',
    image: 'skills-consulting',
    description:
      'Help middle schoolers debug their first games in Scratch and Python.',
    opportunityType: 'skills-based',
    location: 'Lincoln Middle School Library',
    day: 3,
    startHour: 15,
    hours: 2,
    maxSignupsAllowed: 5,
    fakeSignups: 3,
  },
  {
    title: 'Virtual ESL conversation practice',
    image: 'virtual-session',
    description:
      'Chat with adult English learners in small video breakout rooms.',
    opportunityType: 'virtual',
    location: null,
    day: 5,
    startHour: 23,
    hours: 1,
    maxSignupsAllowed: null,
    fakeSignups: 4,
  },
  {
    title: 'Animal shelter walk and socialize',
    image: 'animal-shelter',
    description: 'Walk dogs and socialize cats waiting for their new homes.',
    opportunityType: 'in-person',
    location: 'Second Chance Animal Shelter',
    day: 7,
    startHour: 10,
    hours: 2,
    maxSignupsAllowed: 6,
    fakeSignups: 6,
  },
  {
    title: 'Nonprofit website accessibility audit',
    description:
      "Use your design and engineering skills to audit a local nonprofit's website for accessibility issues.",
    opportunityType: 'skills-based',
    location: null,
    day: 18,
    startHour: 18,
    hours: 3,
    maxSignupsAllowed: 4,
    fakeSignups: 1,
  },
  {
    title: 'Toy drive wrapping party',
    description: 'Still being planned: date and details to be confirmed.',
    opportunityType: 'in-person',
    location: 'Main office, 3rd floor',
    day: 25,
    startHour: 16,
    hours: 2,
    maxSignupsAllowed: 25,
    isPublished: false,
    fakeSignups: 0,
  },

  // Community Cleanup Month: past, grouped in a project.
  {
    title: 'Lakeside park cleanup',
    image: 'outdoor-cleanup',
    description: 'Pick up litter and clear brush around the lake loop.',
    opportunityType: 'in-person',
    location: 'Lakeside Park, north lot',
    day: -40,
    startHour: 9,
    hours: 3,
    maxSignupsAllowed: 15,
    tshirtProvided: true,
    project: 'cleanupMonth',
    fakeSignups: 10,
    completed: 10,
  },
  {
    title: 'Schoolyard garden refresh',
    image: 'community-garden',
    description: 'Weed, mulch, and replant the elementary school garden beds.',
    opportunityType: 'in-person',
    location: 'Oakwood Elementary',
    day: -33,
    startHour: 9,
    hours: 4,
    maxSignupsAllowed: 12,
    meals: ['Pizza'],
    project: 'cleanupMonth',
    fakeSignups: 8,
    completed: 7,
  },
  {
    title: 'River trail litter sweep',
    image: 'outdoor-cleanup',
    description: 'Walk the river trail and collect trash and recycling.',
    opportunityType: 'in-person',
    location: 'Riverside Trailhead',
    day: -26,
    startHour: 8,
    hours: 3,
    maxSignupsAllowed: null,
    project: 'cleanupMonth',
    fakeSignups: 9,
    completed: 8,
  },

  // Other past opportunities.
  {
    title: 'Meal delivery route',
    image: 'meal-service',
    description: 'Deliver hot meals to homebound neighbors.',
    opportunityType: 'in-person',
    location: 'Meals on Wheels hub',
    day: -12,
    startHour: 11,
    hours: 2,
    maxSignupsAllowed: 8,
    fakeSignups: 6,
    completed: 5,
  },
  {
    title: 'Virtual tutoring night',
    image: 'virtual-session',
    description: 'Help high schoolers with algebra and essays over video.',
    opportunityType: 'virtual',
    location: null,
    day: -6,
    startHour: 23,
    hours: 2,
    maxSignupsAllowed: 10,
    fakeSignups: 7,
    completed: 4,
  },
  {
    title: 'Blood drive check-in desk',
    image: 'blood-drive',
    description: 'Greet donors, check them in, and hand out snacks.',
    opportunityType: 'in-person',
    location: 'Main office lobby',
    day: -2,
    startHour: 10,
    hours: 4,
    maxSignupsAllowed: 6,
    fakeSignups: 5,
    completed: 1,
  },
];

// The real (sign-in-able) accounts' activity, by opportunity title, so their
// dashboards and My Signups pages have something to show.
export const realUserSignups: {
  role: 'admin' | 'employee';
  title: string;
  loggedHours?: number;
}[] = [
  { role: 'employee', title: 'Food bank sorting and packing' },
  { role: 'employee', title: 'Coding club mentor' },
  { role: 'employee', title: 'Lakeside park cleanup', loggedHours: 3 },
  { role: 'employee', title: 'River trail litter sweep', loggedHours: 2.5 },
  { role: 'employee', title: 'Meal delivery route', loggedHours: 2 },
  // Left unlogged so the "Log hours" button can be shown in the demo.
  { role: 'employee', title: 'Blood drive check-in desk' },
  { role: 'admin', title: 'Habitat build day' },
  { role: 'admin', title: 'Schoolyard garden refresh', loggedHours: 4 },
];
