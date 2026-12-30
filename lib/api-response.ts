import { NextResponse } from 'next/server'
import { PayloadTooLargeError, ValidationError } from '@/lib/api-validation'
import { StorageConfigurationError, StorageUnavailableError } from '@/lib/intake-storage'

export function apiError(error: unknown) {
  if (error instanceof PayloadTooLargeError) return NextResponse.json({ error: 'Dados excedem o limite de 64 KiB.' }, { status: 413 })
  if (error instanceof SyntaxError) return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 })
  if (error instanceof ValidationError) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
  if (error instanceof StorageConfigurationError || error instanceof StorageUnavailableError) {
    console.warn('Intake storage unavailable')
    return NextResponse.json(
      { error: 'O envio está temporariamente indisponível. Nenhum protocolo foi confirmado. Preserve uma cópia e tente novamente mais tarde.' },
      { status: 503 },
    )
  }
  console.error('Intake request failed')
  return NextResponse.json(
    { error: 'Não foi possível salvar agora. Tente novamente em alguns instantes.' },
    { status: 500 },
  )
}
