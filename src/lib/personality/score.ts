import {ITEMS, ITEM_ORDER, SHORT_LENGTH} from './items'
import norms from './norms.json'

/**
 * Puntaje del test. Los baremos de `norms.json` salen de las respuestas abiertas al IPIP-NEO de
 * Johnson (osf.io/tbmh5): 117,294 adultos que contestaron los 300 ítems entre 2001 y 2011.
 *
 * Orden de los rasgos en todos los arreglos: N, E, O, A, C.
 */
export const TRAIT_KEYS = ['N', 'E', 'O', 'A', 'C'] as const
export const SAMPLE_SIZE = norms.sampleSize

export type Answer = 1 | 2 | 3 | 4 | 5 | 6
export type Answers = Record<number, Answer>
export type Mode = 'short' | 'full'
export type Group = keyof typeof norms.short.quantiles

export interface Profile {
  mode: Mode
  /** Media por rasgo en la escala 1–5 de la muestra de referencia. */
  means: number[]
  percentiles: number[]
  /** Percentiles a ±1 error estándar de medida. */
  low: number[]
  high: number[]
  /** `true` si el rasgo queda en la mitad alta de la muestra. */
  above: boolean[]
  /** % de adultos con la misma combinación alto/bajo, y su lugar entre las 32. */
  frequency: number
  rank: number
  /** Probabilidad estimada (0–1) de obtener la misma combinación al repetir el test. */
  repeatability: number
  /** % de adultos con un perfil menos inusual que este (distancia de Mahalanobis). */
  atypicality: number
  /** Cercanía a cada tipo de Gerlach: % de adultos que queda más lejos de su centro. */
  typeCloseness: number[]
  nearestType: number
  nearestDistance: number
}

/** Centros de los cuatro tipos de Gerlach et al. (2018), en puntajes factoriales N, E, O, A, C. */
const TYPE_CENTERS = [
  [0.55, 0.51, -0.6, 0.25, 0.25],
  [-0.54, -0.07, -0.77, 0.12, 0.19],
  [-0.23, 0.7, -0.75, -0.56, -0.44],
  [-0.7, 0.52, 0.23, 0.62, 0.78],
]

const MAHALANOBIS_LEVELS = [...Array.from({length: 100}, (_, i) => i), 99.5, 99.9]

/** Distribución normal acumulada (Abramowitz y Stegun 26.2.17). */
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const d = 0.3989423 * Math.exp((-z * z) / 2)
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))
  return z > 0 ? 1 - p : p
}

/** Percentil de `value` por interpolación lineal entre cuantiles observados. */
function percentileOf(value: number, quantiles: number[], levels: number[]): number {
  if (value <= quantiles[0]) return levels[0]
  for (let i = 1; i < quantiles.length; i++) {
    if (value <= quantiles[i]) {
      const span = quantiles[i] - quantiles[i - 1] || 1
      return levels[i - 1] + ((levels[i] - levels[i - 1]) * (value - quantiles[i - 1])) / span
    }
  }
  return levels[levels.length - 1]
}

/**
 * Lleva una respuesta de 6 opciones a la escala 1–5 de la muestra, suponiendo intervalos iguales, y
 * la invierte si el ítem es inverso.
 */
function itemValue(index: number, answer: Answer): number {
  const value = 1 / 12 + (answer * 5) / 6
  return ITEMS[index].key > 0 ? value : 6 - value
}

export function itemsFor(mode: Mode): number[] {
  return mode === 'full' ? ITEM_ORDER : ITEM_ORDER.slice(0, SHORT_LENGTH)
}

function meanOf(answers: Answers, items: number[], prefix: string): number {
  const values = items.filter((i) => ITEMS[i].facet.startsWith(prefix)).map((i) => itemValue(i, answers[i]))
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

export function traitMeans(answers: Answers, mode: Mode): number[] {
  const items = itemsFor(mode)
  return TRAIT_KEYS.map((key) => meanOf(answers, items, key))
}

/** Percentil aproximado de las 30 facetas; solo tiene sentido con los 120 ítems. */
export function facetPercentiles(answers: Answers, group: Group = 'all'): number[] {
  const [means, sds] = norms.full.facets[group]
  return TRAIT_KEYS.flatMap((key) => [1, 2, 3, 4, 5, 6].map((n) => `${key}${n}`)).map((facet, i) => {
    const z = (meanOf(answers, ITEM_ORDER, facet) - means[i]) / sds[i]
    return Math.max(1, Math.min(99, 100 * normalCdf(z)))
  })
}

export function profileFromMeans(means: number[], mode: Mode, group: Group = 'all'): Profile {
  const m = norms[mode]
  const z = means.map((x, i) => (x - m.mean[i]) / m.sd[i])
  const percentile = (x: number, i: number) => percentileOf(x, m.quantiles[group][i], norms.levels)
  const standardError = (i: number) => m.sd[i] * Math.sqrt(1 - m.alpha[i])

  const above = means.map((x, i) => x > m.median[i])
  const code = above.reduce((sum, isAbove, i) => sum + (isAbove ? 16 >> i : 0), 0)
  const frequency = m.codeFrequency[code]

  const repeatability = means.reduce((product, x, i) => {
    const a = m.alpha[i]
    return product * normalCdf((a * Math.abs(x - m.median[i])) / m.sd[i] / Math.sqrt(1 - a * a))
  }, 1)

  const mahalanobis = z.reduce(
    (sum, zi, i) => sum + z.reduce((row, zk, k) => row + zi * m.precision[i][k] * zk, 0),
    0,
  )

  const factors = m.factorMatrix.map(
    (row, i) => row.reduce((sum, weight, k) => sum + weight * z[k], 0) + m.factorOffset[i],
  )
  const distances = TYPE_CENTERS.map((center) => Math.hypot(...center.map((x, i) => x - factors[i])))
  const nearestDistance = Math.min(...distances)

  return {
    mode,
    means,
    percentiles: means.map(percentile),
    low: means.map((x, i) => percentile(x - standardError(i), i)),
    high: means.map((x, i) => percentile(x + standardError(i), i)),
    above,
    frequency,
    rank: m.codeFrequency.filter((f) => f > frequency).length + 1,
    repeatability,
    atypicality: percentileOf(mahalanobis, m.mahalanobis, MAHALANOBIS_LEVELS),
    typeCloseness: distances.map((d, i) => 100 - percentileOf(d, m.typeDistance[i], norms.levels)),
    nearestType: distances.indexOf(nearestDistance),
    nearestDistance,
  }
}

/** Parecido entre dos perfiles: % de parejas al azar que se parecen menos que esta. */
export function similarity(a: Profile, b: Profile): number {
  const zOf = (p: Profile) => p.means.map((x, i) => (x - norms[p.mode].mean[i]) / norms[p.mode].sd[i])
  const za = zOf(a)
  const zb = zOf(b)
  const distance = Math.hypot(...za.map((x, i) => x - zb[i]))
  return 100 - percentileOf(distance, norms.short.pairDistance, norms.levels)
}

/** Racha más larga de la misma respuesta; de 9 en adelante casi nadie llega en la muestra. */
export function longestRun(answers: Answers, mode: Mode): number {
  let run = 1
  let longest = 1
  const items = itemsFor(mode)
  for (let i = 1; i < items.length; i++) {
    run = answers[items[i]] === answers[items[i - 1]] ? run + 1 : 1
    longest = Math.max(longest, run)
  }
  return longest
}

/** Las 32 combinaciones alto/bajo ordenadas de la más común a la más rara. */
export function combinations(mode: Mode = 'full'): { above: boolean[]; frequency: number }[] {
  return norms[mode].codeFrequency
    .map((frequency, code) => ({above: TRAIT_KEYS.map((_, i) => Boolean(code & (16 >> i))), frequency}))
    .sort((a, b) => b.frequency - a.frequency)
}

export const RELIABILITY = {short: norms.short.alpha, full: norms.full.alpha}
export const TYPE_SHARES = norms.full.nearestShare
/** % de adultos a quienes les toca cada personaje, en el orden de `CHARACTERS`. */
export const characterShare = (mode: Mode, index: number) => norms[mode].characterShare[index]
