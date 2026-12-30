const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export class ValidationError extends Error {}
export class PayloadTooLargeError extends Error {}

const MAX_INTAKE_BYTES = 64 * 1024

/** Bounds the stream, not merely Content-Length, before parsing untrusted JSON. */
export async function readIntakeJson(request: Request): Promise<unknown> {
  const declared = request.headers.get('content-length')
  if (declared && Number(declared) > MAX_INTAKE_BYTES) throw new PayloadTooLargeError()
  if (!request.body) throw new ValidationError('Dados ausentes.')
  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let total = 0
  let body = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > MAX_INTAKE_BYTES) {
        await reader.cancel().catch(() => undefined)
        throw new PayloadTooLargeError()
      }
      body += decoder.decode(value, { stream: true })
    }
    body += decoder.decode()
    return JSON.parse(body)
  } catch (error) {
    if (error instanceof PayloadTooLargeError || error instanceof SyntaxError) throw error
    throw new ValidationError('JSON inválido.')
  } finally {
    reader.releaseLock()
  }
}

export function requiredString(
  value: unknown,
  field: string,
  options: { min?: number; max?: number } = {},
) {
  if (typeof value !== 'string') throw new ValidationError(`${field} é obrigatório.`)
  const normalized = value.trim()
  const min = options.min ?? 1
  const max = options.max ?? 5000
  if (normalized.length < min || normalized.length > max) {
    throw new ValidationError(`${field} deve ter entre ${min} e ${max} caracteres.`)
  }
  return normalized
}

export function optionalString(value: unknown, field: string, max = 5000) {
  if (value === undefined || value === null || value === '') return null
  return requiredString(value, field, { max })
}

export function email(value: unknown) {
  const normalized = requiredString(value, 'E-mail', { max: 254 }).toLowerCase()
  if (!EMAIL_PATTERN.test(normalized)) throw new ValidationError('E-mail inválido.')
  return normalized
}

export function plainObject(value: unknown, field: string) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ValidationError(`${field} é inválido.`)
  }
  return value as Record<string, unknown>
}

export function assertConsent(value: unknown) {
  if (value !== true && value !== 'autorizado') {
    throw new ValidationError('É necessário autorizar o armazenamento e o contato.')
  }
}

export function protocol(prefix: 'CAM' | 'DEM') {
  return `${prefix}-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
}
