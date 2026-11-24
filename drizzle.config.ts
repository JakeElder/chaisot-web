import { defineConfig } from "drizzle-kit";

// Migrations are SQL in ./drizzle: db:generate diffs and db:migrate applies.
// PG_DSN comes from the exported shell env (pass show env/chaisot-web/dev).
// pg exists for this CLI, which cannot speak Bun.SQL; the app driver is unaffected.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  // PostgreSQL owns these statistics views; they are not application schema.
  tablesFilter: ["!pg_stat_statements", "!pg_stat_statements_info"],
  dbCredentials: { url: process.env.PG_DSN! },
});
