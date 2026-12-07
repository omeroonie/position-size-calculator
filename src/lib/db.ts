import { Pool } from "pg";

// Database support is switched on by setting DATABASE_URL.
// On Vercel it is not set, so the app keeps using JSON/Blob storage.
export function isDatabaseEnabled() {
  return Boolean(process.env.DATABASE_URL);
}

// Keep one connection pool per server process. Storing it on globalThis stops
// `npm run dev` from opening a new pool every time a file is hot-reloaded.
const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
  pgSchemaReady?: Promise<void>;
};

function getPool() {
  globalForDb.pgPool ??= new Pool({ connectionString: process.env.DATABASE_URL });
  return globalForDb.pgPool;
}

// Creates the table the first time it is needed, so there is no separate setup step.
async function ensureSchema(pool: Pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS trades (
      id                  UUID PRIMARY KEY,
      created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
      symbol              TEXT NOT NULL,
      account_size        DOUBLE PRECISION NOT NULL,
      risk_percent        DOUBLE PRECISION NOT NULL,
      entry_price         DOUBLE PRECISION NOT NULL,
      stop_loss_price     DOUBLE PRECISION NOT NULL,
      take_profit_price   DOUBLE PRECISION,
      point_value_per_lot DOUBLE PRECISION NOT NULL,
      lot_size_units      DOUBLE PRECISION NOT NULL,
      stop_distance       DOUBLE PRECISION NOT NULL,
      risk_amount         DOUBLE PRECISION NOT NULL,
      position_size_lots  DOUBLE PRECISION NOT NULL,
      position_size_units DOUBLE PRECISION NOT NULL,
      notes               TEXT
    )
  `);
}

export async function getDb() {
  const pool = getPool();
  globalForDb.pgSchemaReady ??= ensureSchema(pool);

  try {
    await globalForDb.pgSchemaReady;
  } catch (error) {
    // Let the next request try again (e.g. the database was still starting up).
    globalForDb.pgSchemaReady = undefined;
    throw error;
  }

  return pool;
}
