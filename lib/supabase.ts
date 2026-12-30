import 'server-only'

type SupabaseInsertOptions = {
  table: 'submissions' | 'demands'
  record: Record<string, unknown>
}

export class StorageConfigurationError extends Error {}
export class StorageUnavailableError extends Error {}

export async function insertIntoSupabase({ table, record }: SupabaseInsertOptions) {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new StorageConfigurationError(
      'Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente do servidor.',
    )
  }

  const baseUrl = url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '')
  let response: Response
  try {
    response = await fetch(`${baseUrl}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(record),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  })
  } catch {
    throw new StorageUnavailableError('Falha de conexão com armazenamento.')
  }

  if (!response.ok) {
    console.warn('Intake storage request failed', table, response.status)
    throw new StorageUnavailableError('Não foi possível armazenar o registro.')
  }

  const rows: unknown = await response.json().catch(() => null)
  if (!Array.isArray(rows) || rows[0]?.protocol !== record.protocol) throw new StorageUnavailableError('Armazenamento não confirmou o registro.')
  return rows[0]
}
