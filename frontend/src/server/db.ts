import { Pool, type PoolClient, type QueryResultRow } from 'pg'

const globalForPg = globalThis as unknown as {
  __banquetPgPool?: Pool
}

function createPool(): Pool {
  const connectionString =
    process.env.DATABASE_URL ||
    'postgres://postgres:Prince%4013@localhost:5432/banquete'

  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  })
}

export const db: Pool = globalForPg.__banquetPgPool ?? createPool()
if (process.env.NODE_ENV !== 'production') {
  globalForPg.__banquetPgPool = db
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<T[]> {
  const res = await db.query<T>(text, params)
  return res.rows
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<T | null> {
  const rows = await query<T>(text, params)
  return rows[0] ?? null
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
