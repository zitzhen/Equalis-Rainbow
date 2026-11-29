import { defineConfig } from 'drizzle-kit'

// `drizzle-kit generate` writes plain SQL into `migrations/`, which is the same
// directory Wrangler reads when applying migrations to D1. Keeping one source of
// truth means local and remote databases always receive identical statements.
export default defineConfig({
  dialect: 'sqlite',
  schema: './db/schema.ts',
  out: './migrations',
  migrations: {
    table: 'd1_migrations',
  },
})
