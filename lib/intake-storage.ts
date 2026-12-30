import 'server-only'
import { insertIntoSupabase } from './supabase'
import { insertIntoPostgres } from './postgres-intake'
import { StorageConfigurationError, StorageUnavailableError } from './storage-errors'

export { StorageConfigurationError, StorageUnavailableError }

export type IntakeRecord = { table: 'submissions' | 'demands'; record: Record<string, unknown> }

/** Keep persistence behind this boundary so the HTTP contract survives a provider migration. */
export async function insertIntakeRecord(input: IntakeRecord): Promise<void> {
  // Preview builds must not write to production, even when secrets were inherited.
  if (process.env.VERCEL_ENV === 'preview') {
    throw new StorageUnavailableError('Escrita desabilitada em preview.')
  }
  const provider = process.env.INTAKE_STORAGE_PROVIDER ?? 'supabase'
  if (provider === 'supabase') return void await insertIntoSupabase(input)
  if (provider === 'postgres') return insertIntoPostgres(input)
  throw new StorageConfigurationError('Provider de persistência inválido.')
}
