import "server-only";
import postgres from "postgres";

// One shared connection pool per server process. DATABASE_URL is the Supabase
// Postgres connection string, kept in .env.local (never committed).
// prepare: false keeps it compatible with Supabase's transaction pooler.
declare global {
  var __daaliSql: postgres.Sql | undefined;
}

export function sql(): postgres.Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Add your Supabase connection string to .env.local (see supabase/README.md).");
  globalThis.__daaliSql ??= postgres(url, { prepare: false, max: 5, idle_timeout: 20 });
  return globalThis.__daaliSql;
}
