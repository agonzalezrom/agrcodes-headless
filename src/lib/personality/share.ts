import {profileFromMeans, type Mode, type Profile} from './score'

/**
 * El resultado viaja completo en el enlace, así que no hace falta base de datos: una letra para la
 * versión (`s` 60 preguntas, `f` 120), dos dígitos base 36 por rasgo y, si la persona quiso, su nombre.
 *
 *   /tests/personality/r/s9kd2m1x0c7a-Alejandro
 */
export const TEST_PATH = '/tests/personality'
export const NAME_MAX_LENGTH = 24

const MIN = 0.9
const RANGE = 4.2
const STEPS = 36 * 36 - 1
const ID_PATTERN = /^([sf])([0-9a-z]{10})(?:-(.+))?$/

export interface SharedResult {
  profile: Profile
  name: string
}

/** Deja letras, números y puntuación de nombres; el texto del enlace lo puede escribir cualquiera. */
export function cleanName(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, '')
    .replace(/\s+/g, ' ')
    .slice(0, NAME_MAX_LENGTH)
}

export function encodeMeans(means: number[], mode: Mode): string {
  const digits = means.map((mean) =>
    Math.max(0, Math.min(STEPS, Math.round(((mean - MIN) / RANGE) * STEPS))).toString(36).padStart(2, '0'),
  )
  return (mode === 'full' ? 'f' : 's') + digits.join('')
}

export function resultId(means: number[], mode: Mode, name = ''): string {
  const clean = cleanName(name).trim()
  return encodeMeans(means, mode) + (clean ? `-${encodeURIComponent(clean)}` : '')
}

export function decodeResult(id: string): SharedResult | null {
  const match = ID_PATTERN.exec(id)
  if (!match) return null

  const means = match[2].match(/../g)!.map((pair) => MIN + (parseInt(pair, 36) / STEPS) * RANGE)
  let name = ''
  try {
    name = cleanName(decodeURIComponent(match[3] ?? '')).trim()
  } catch {
    // Nombre mal codificado: el resultado sigue siendo válido sin él.
  }
  return {profile: profileFromMeans(means, match[1] === 'f' ? 'full' : 'short'), name}
}
