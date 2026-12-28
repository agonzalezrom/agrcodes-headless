/** Aleatorio determinístico (mulberry32): el mismo texto dibuja siempre el mismo cielo. */
export function seededRandom(seed: string): () => number {
  let state = 2166136261
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Trazo SVG de una estrella de cuatro puntas centrada en (x, y). */
export function starPath(x: number, y: number, r: number): string {
  const k = r * 0.16
  return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`
}

/**
 * Posiciones de las estrellas que se encienden al contestar: un cúmulo por rasgo, repartidos a lo
 * ancho, con las estrellas de cada cúmulo en espiral para que las líneas no se amontonen.
 */
export function clusterStars(perTrait: number, width: number, height: number): {x: number; y: number}[][] {
  return Array.from({length: 5}, (_, trait) => {
    const random = seededRandom(`agrcodes-${trait}-${perTrait}`)
    const cx = (width / 5) * (trait + 0.5)
    const cy = height * (trait % 2 ? 0.58 : 0.42)
    return Array.from({length: perTrait}, (_, i) => {
      const angle = i * 2.4 + trait
      const radius = Math.sqrt((i + 0.6) / perTrait) * (width / 10.5)
      return {
        x: Math.round(cx + Math.cos(angle) * radius + (random() - 0.5) * 10),
        y: Math.round(cy + Math.sin(angle) * radius * 0.95 + (random() - 0.5) * 10),
      }
    })
  })
}
