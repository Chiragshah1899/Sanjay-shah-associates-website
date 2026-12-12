import "server-only";

/**
 * Postgres access.
 * - Production: DATABASE_URL (Neon, or any Postgres reachable over Neon's HTTP driver).
 * - Local / tests: embedded Postgres (PGlite) persisted in .data/pglite.
 * Same SQL in both.
 */
type Row = Record<string, unknown>;
type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS enquiries (
  id BIGSERIAL PRIMARY KEY,
  ref TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  form TEXT NOT NULL,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  country TEXT,
  application TEXT,
  message TEXT,
  items JSONB NOT NULL DEFAULT '[]',
  extra JSONB NOT NULL DEFAULT '{}',
  page TEXT,
  referrer TEXT,
  ip_country TEXT,
  user_agent TEXT,
  email_status TEXT NOT NULL DEFAULT 'pending',
  email_error TEXT,
  crm_status TEXT
);
CREATE TABLE IF NOT EXISTS submit_log (
  ip_hash TEXT NOT NULL,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS submit_log_ip ON submit_log (ip_hash, at);
CREATE TABLE IF NOT EXISTS events (
  id BIGSERIAL PRIMARY KEY,
  at TIMESTAMPTZ NOT NULL DEFAULT now(),
  name TEXT NOT NULL,
  path TEXT,
  label TEXT,
  country TEXT
);
`;

type G = typeof globalThis & { __ssaDb?: Promise<Query> };
const g = globalThis as G;

async function connect(): Promise<Query> {
  let q: Query;
  if (process.env.DATABASE_URL) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(process.env.DATABASE_URL);
    q = async (text, params = []) => (await sql.query(text, params)) as Row[];
    for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) await q(stmt);
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdir } = await import("node:fs/promises");
    const dir = process.env.PGLITE_DIR ?? ".data/pglite";
    await mkdir(dir, { recursive: true });
    const db = new PGlite(dir);
    await db.exec(SCHEMA);
    q = async (text, params = []) => (await db.query<Row>(text, params)).rows;
  }
  return q;
}

export function db(): Promise<Query> {
  g.__ssaDb ??= connect().catch((e) => {
    g.__ssaDb = undefined;
    throw e;
  });
  return g.__ssaDb;
}
