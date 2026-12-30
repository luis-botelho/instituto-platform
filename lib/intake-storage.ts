import 'server-only'
import { insertIntoSupabase, StorageConfigurationError, StorageUnavailableError } from './supabase'

export { StorageConfigurationError, StorageUnavailableError }

export type IntakeRecord = { table: 'submissions' | 'demands'; record: Record<string, unknown> }

/** Keep persistence behind this boundary so the HTTP contract survives a provider migration. */
export async function insertIntakeRecord(input: IntakeRecord): Promise<void> {
  // Preview builds must not write to production, even when secrets were inherited.
  if (process.env.VERCEL_ENV === 'preview') {
    throw new StorageUnavailableError('Escrita desabilitada em preview.')
  }
  await insertIntoSupabase(input)
}
