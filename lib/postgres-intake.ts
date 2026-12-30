import 'server-only'
import { Pool } from 'pg'
import { StorageConfigurationError, StorageUnavailableError } from './storage-errors'
import type { IntakeRecord } from './intake-storage'

const INSERT_SUBMISSION = `insert into public.submissions
  (protocol, type, name, email, phone, locality, relationship, details, notes, consented_at)
  values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10::timestamptz)
  returning protocol`
const INSERT_DEMAND = `insert into public.demands
  (protocol, name, email, locality, manifestation_type, topic, territorial_reference, report, consented_at)
  values ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamptz)
  returning protocol`

let pool: Pool | undefined

function getPool() {
  if (pool) return pool
  const connectionString = process.env.INTAKE_DATABASE_URL
  if (!connectionString) throw new StorageConfigurationError('INTAKE_DATABASE_URL ausente.')
  let parsed: URL
  try { parsed = new URL(connectionString) } catch { throw new StorageConfigurationError('URL PostgreSQL inválida.') }
  if (!['postgres:', 'postgresql:'].includes(parsed.protocol) || !parsed.hostname || !parsed.username) {
    throw new StorageConfigurationError('URL PostgreSQL inválida.')
  }
  // Only a local disposable instance may omit TLS. Deployed providers require full verification.
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname) && !process.env.VERCEL_ENV
  if (!local) {
    if (parsed.searchParams.get('sslmode') !== 'verify-full' || parsed.searchParams.has('uselibpqcompat')) {
      throw new StorageConfigurationError('Configure sslmode=verify-full no PostgreSQL remoto.')
    }
    for (const key of ['sslcert', 'sslkey', 'sslrootcert', 'ssl']) {
      if (parsed.searchParams.has(key)) throw new StorageConfigurationError('Parâmetro TLS não permitido.')
    }
  }
  pool = new Pool({
    connectionString,
    max: 2,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
    // Database-side statement_timeout belongs to the role (compatible with transaction pooling).
    query_timeout: 12_000,
    allowExitOnIdle: true,
  })
  pool.on('error', () => console.warn('Intake database connection closed'))
  return pool
}

export async function insertIntoPostgres({ table, record }: IntakeRecord): Promise<void> {
  // Deliberately fixed table/column names; values only travel as bound parameters.
  const params = table === 'submissions'
    ? [record.protocol, record.type, record.name, record.email, record.phone, record.locality, record.relationship, JSON.stringify(record.details), record.notes, record.consented_at]
    : [record.protocol, record.name, record.email, record.locality, record.manifestation_type, record.topic, record.territorial_reference, record.report, record.consented_at]
  const client = getPool()
  try {
    const result = await client.query<{ protocol: string }>(table === 'submissions' ? INSERT_SUBMISSION : INSERT_DEMAND, params)
    if (result.rowCount !== 1 || result.rows[0]?.protocol !== record.protocol) {
      throw new StorageUnavailableError('Armazenamento não confirmou o registro.')
    }
  } catch {
    // Never log a driver error, connection URL or values; they may contain private data.
    throw new StorageUnavailableError('Não foi possível confirmar o registro no PostgreSQL.')
  }
}
