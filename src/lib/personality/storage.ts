import {decodeResult} from './share'
import type {Answers} from './score'

/** Todo se guarda en el navegador de cada quien; nada de esto llega al servidor. */
const TEST_KEY = 'agrcodes-personality'
const FRIENDS_KEY = 'agrcodes-personality-friends'
const MAX_FRIENDS = 12

export interface StoredTest {
  answers: Answers
  /** Posición dentro de `ITEM_ORDER`. */
  index: number
  elapsed: number
  extended: boolean
  finished: boolean
  /** Rasgo que la persona creyó tener más alto, antes de ver el resultado. */
  guess: number | null
  name: string
  /** El correo ya se verificó aquí. Solo decide qué mostrar: quien autoriza es la cookie firmada. */
  verified: boolean
}

export const EMPTY_TEST: StoredTest = {
  answers: {}, index: 0, elapsed: 0, extended: false, finished: false, guess: null, name: '', verified: false,
}

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null
  } catch {
    return null
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Sin almacenamiento (modo privado o lleno) el test sigue funcionando en memoria.
  }
}

export function loadTest(): StoredTest {
  const stored = read<Partial<StoredTest>>(TEST_KEY)
  return stored?.answers ? {...EMPTY_TEST, ...stored} : EMPTY_TEST
}

export const saveTest = (test: StoredTest) => write(TEST_KEY, test)

/** Resultados de otras personas que se han abierto en este navegador, del más reciente al más viejo. */
export function loadFriends(): string[] {
  const stored = read<unknown>(FRIENDS_KEY)
  return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string' && decodeResult(id)) : []
}

export function rememberFriend(id: string): void {
  write(FRIENDS_KEY, [id, ...loadFriends().filter((other) => other !== id)].slice(0, MAX_FRIENDS))
}

export function forgetFriend(id: string): string[] {
  const rest = loadFriends().filter((other) => other !== id)
  write(FRIENDS_KEY, rest)
  return rest
}
