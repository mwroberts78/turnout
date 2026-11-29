// Adds the capstone demo data set to one existing tenant:
//   pnpm db:seed:demo -- <tenantId>        local database
//   pnpm db:seed:demo:prod -- <tenantId>   production (run deliberately)
//
// It connects with DATABASE_URL directly instead of going through src/env.ts,
// because .env.neon.production only holds the database URL.
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { seedDemo } from './demo/seedDemo';
import * as schema from './schema';

const tenantId = process.argv.slice(2).find((arg) => arg !== '--');

if (!tenantId) {
  console.error('Usage: pnpm db:seed:demo -- <tenantId>');
  process.exit(1);
}

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const client = postgres(process.env.DATABASE_URL, { max: 1 });
const db = drizzle(client, { schema });

seedDemo(db, tenantId)
  .then((summary) => {
    console.log(`Seeded demo data for ${summary.tenantName}:`);
    console.log(`  ${summary.projects} projects`);
    console.log(`  ${summary.opportunities} opportunities`);
    console.log(`  ${summary.volunteers} demo volunteers`);
    console.log(`  ${summary.signUps} signups`);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => client.end());
