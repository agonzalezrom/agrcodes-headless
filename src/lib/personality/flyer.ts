import type {CharacterMatch} from './characters'
import {TRAITS, formatPercent} from './copy'
import {astronaut, circle, cream, CREAM, emblem, fade, INK, shape, stroke, type Context} from './drawing'
import type {Profile} from './score'
import {seededRandom} from './sky'

/**
 * Flyers para historia (1080 × 1920) en estilo caricatura, dibujados en canvas: la vista previa ES
 * el archivo que se comparte. Cada personaje trae su emblema, su paleta y su frase, así que cada
 * diseño sale distinto. El contenido importante vive entre y = 250 y y = 1600, fuera de las zonas
 * que Instagram tapa con el perfil arriba y la barra de respuesta abajo.
 */
export const FLYER_WIDTH = 1080
export const FLYER_HEIGHT = 1920

export const FLYER_STYLES = [
  {id: 'personaje', name: 'Personaje', about: 'Tu emblema en la Luna y tus cinco rasgos como estrellas.'},
  {id: 'orbita', name: 'Órbita', about: 'Cinco planetas con cara: el tamaño y el gesto salen de tus percentiles.'},
  {id: 'reflejo', name: 'Reflejo', about: 'Tu frase sobre un atardecer en calma.'},
] as const

export type FlyerStyle = (typeof FLYER_STYLES)[number]['id'] | 'ia'

export interface FlyerData {
  profile: Profile
  match: CharacterMatch
  name: string
  /** Dirección del test sin protocolo, tal como se lee en el flyer. */
  url: string
  fonts: {sans: string; mono: string}
  /** Ilustración generada por IA; solo la usa el estilo `ia`. */
  art?: ImageBitmap
}

interface Point {x: number; y: number}

export function drawFlyer(ctx: Context, style: FlyerStyle, data: FlyerData): void {
  ctx.save()
  ctx.clearRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT)
  ctx.textBaseline = 'alphabetic'
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  if (style === 'personaje') drawCharacter(ctx, data)
  else if (style === 'orbita') drawOrbit(ctx, data)
  else if (style === 'reflejo') drawReflection(ctx, data)
  else drawArt(ctx, data)
  ctx.restore()
}

/** Estrella de cuatro puntas redondeada, con contorno para que resalte sobre cualquier cielo. */
function star(ctx: Context, x: number, y: number, r: number): void {
  const k = r * 0.26
  shape(ctx, '#ffd866', () => {
    ctx.moveTo(x, y - r)
    ctx.quadraticCurveTo(x + k, y - k, x + r, y)
    ctx.quadraticCurveTo(x + k, y + k, x, y + r)
    ctx.quadraticCurveTo(x - k, y + k, x - r, y)
    ctx.quadraticCurveTo(x - k, y - k, x, y - r)
    ctx.closePath()
  }, 8)
  shape(ctx, '#fff6d6', () => circle(ctx, x - r * 0.06, y - r * 0.1, r * 0.15), 0)
}

function sprinkle(ctx: Context, seed: string, count: number, maxY: number): void {
  const random = seededRandom(seed)
  for (let i = 0; i < count; i++) {
    const x = random() * FLYER_WIDTH
    const y = random() * maxY
    const r = 2 + random() * 5
    // Franja del título: sin estrellas detrás de las letras.
    if (y > 230 && y < 490 && x > 80 && x < 1000) continue
    ctx.fillStyle = cream(0.35 + random() * 0.5)
    ctx.beginPath()
    if (r > 5.4) {
      ctx.moveTo(x, y - r * 2)
      ctx.quadraticCurveTo(x, y, x + r * 2, y)
      ctx.quadraticCurveTo(x, y, x, y + r * 2)
      ctx.quadraticCurveTo(x, y, x - r * 2, y)
      ctx.quadraticCurveTo(x, y, x, y - r * 2)
    } else {
      ctx.arc(x, y, r * 0.7, 0, Math.PI * 2)
    }
    ctx.fill()
  }
}

/* ---------- Datos y texto ---------- */

/** Estrellas del perfil: una columna por rasgo, más arriba cuanto mayor el percentil. */
function profilePoints(profile: Profile, top: number, height: number): Point[] {
  return profile.percentiles.map((p, i) => ({x: 140 + i * 200, y: top + (1 - p / 100) * height}))
}

function constellation(ctx: Context, data: FlyerData, points: Point[], size: number, labels = true): void {
  ctx.beginPath()
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
  ctx.strokeStyle = cream(0.9)
  ctx.lineWidth = 6
  ctx.setLineDash([2, 16])
  ctx.stroke()
  ctx.setLineDash([])
  points.forEach((p) => star(ctx, p.x, p.y, size))
  if (!labels) return

  // Etiqueta del lado contrario a las líneas que llegan a la estrella.
  ctx.textAlign = 'center'
  points.forEach((point, i) => {
    const around = [points[i - 1], points[i + 1]].filter(Boolean)
    const below = around.reduce((sum, p) => sum + p.y, 0) / around.length < point.y
    const y = below ? point.y + size + 48 : point.y - size - 48
    ctx.fillStyle = CREAM
    ctx.font = `700 44px ${data.fonts.sans}`
    ctx.fillText(String(Math.round(data.profile.percentiles[i])), point.x, y)
    ctx.fillStyle = cream(0.85)
    ctx.font = `500 25px ${data.fonts.sans}`
    ctx.fillText(TRAITS[i].name, point.x, y + 33)
  })
}

/** Reduce la letra hasta que el texto quepa en una línea. */
function fitText(ctx: Context, text: string, y: number, maxWidth: number, size: number, weight: number, font: string): void {
  let current = size
  do {
    ctx.font = `${weight} ${current}px ${font}`
    current -= 4
  } while (ctx.measureText(text).width > maxWidth && current > 28)
  ctx.fillText(text, 540, y)
}

function splitLines(ctx: Context, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  text.split(' ').forEach((word) => {
    const last = lines[lines.length - 1]
    if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= maxWidth) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  })
  return lines
}

/** Escribe el texto en las líneas necesarias, parejas entre sí. Devuelve la altura de la última. */
function wrapText(ctx: Context, text: string, y: number, maxWidth: number, lineHeight: number): number {
  let lines = splitLines(ctx, text, maxWidth)
  for (let width = maxWidth - 20; width > 200; width -= 20) {
    const narrower = splitLines(ctx, text, width)
    if (narrower.length > lines.length) break
    lines = narrower
  }
  lines.forEach((line, i) => ctx.fillText(line, 540, y + i * lineHeight))
  return y + (lines.length - 1) * lineHeight
}

/** Personaje, de quién es y con qué famoso lo comparte. */
function heading(ctx: Context, {match, name, fonts}: FlyerData): void {
  ctx.textAlign = 'center'
  ctx.fillStyle = cream(0.92)
  fitText(ctx, name ? `El personaje de ${name}` : 'Mi personaje', 284, 900, 42, 500, fonts.sans)
  ctx.fillStyle = CREAM
  ctx.letterSpacing = '-3px'
  fitText(ctx, match.primary.name, 394, 920, 118, 800, fonts.sans)
  ctx.letterSpacing = '0px'
  ctx.fillStyle = match.primary.palette.accent
  fitText(ctx, `De la misma madera que ${match.primary.famous}`, 456, 900, 38, 600, fonts.sans)
}

const quote = (data: FlyerData) => `«${data.match.primary.phrase}»`
const rarity = (data: FlyerData) => `Solo ${formatPercent(data.profile.frequency)} comparte mi combinación`

/** Cierre: una línea, la pastilla que marca dónde va el sticker de enlace, y un dato menor. */
function footer(ctx: Context, data: FlyerData, y: number, line: string, small: string, color = CREAM): void {
  ctx.textAlign = 'center'
  ctx.fillStyle = color
  fitText(ctx, line, y, 940, 52, 700, data.fonts.sans)
  ctx.font = `600 36px ${data.fonts.mono}`
  const width = ctx.measureText(data.url).width + 92
  shape(ctx, data.match.primary.palette.accent, () => ctx.roundRect(540 - width / 2, y + 34, width, 90, 45), 8)
  ctx.fillStyle = INK
  ctx.fillText(data.url, 540, y + 91)
  ctx.fillStyle = color
  ctx.font = `500 29px ${data.fonts.sans}`
  ctx.fillText(small, 540, y + 172)
}

/* ---------- 1. Personaje ---------- */

function drawCharacter(ctx: Context, data: FlyerData): void {
  const {palette, slug} = data.match.primary
  ctx.fillStyle = palette.sky[0]
  ctx.fillRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT)
  shape(ctx, palette.sky[1], () => circle(ctx, 540, 1180, 860), 0)
  shape(ctx, palette.sky[2], () => circle(ctx, 540, 1230, 620), 0)
  sprinkle(ctx, `personaje${data.profile.means.join()}`, 90, 1250)

  // Luna
  shape(ctx, '#e4d9b2', () => {
    ctx.moveTo(-40, 1440)
    ctx.quadraticCurveTo(540, 1250, 1120, 1440)
    ctx.lineTo(1120, 1960)
    ctx.lineTo(-40, 1960)
    ctx.closePath()
  }, 10)
  ;[[66, 1580, 50, 16], [1012, 1566, 58, 18], [230, 1790, 110, 30], [820, 1820, 130, 34], [520, 1750, 60, 17]].forEach(([x, y, rx, ry]) => {
    shape(ctx, '#c9bc8f', () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), 7)
  })
  astronaut(ctx, 300, 1382, 0.62)
  emblem(ctx, slug, 670, 1384, 1.22)

  constellation(ctx, data, profilePoints(data.profile, 648, 140), 38)
  heading(ctx, data)
  footer(ctx, data, 1476, quote(data), rarity(data), INK)
}

/* ---------- 2. Órbita ---------- */

const PLANET_COLORS = [
  {base: '#e8694a', shade: '#c44e33'},
  {base: '#ffc24d', shade: '#dd9a2a'},
  {base: '#6fc3d8', shade: '#4699b3'},
  {base: '#f19ab4', shade: '#cf7290'},
  {base: '#a493e0', shade: '#7f6dc0'},
]
const PLANET_ANGLES = [3.95, 0.1, 2.2, 5.35, 0.9]

/**
 * El gesto de cada planeta depende de si el rasgo es alto o bajo: preocupado o en calma, sonrisa
 * abierta o tímida, ojos curiosos o adormilados, sonrojo o mirada de reojo, lentes o lengua de fuera.
 */
function face(ctx: Context, trait: number, isHigh: boolean, x: number, y: number, r: number): void {
  const eye = (side: -1 | 1, size: number, pupil = 0.55, dx = 0) => {
    shape(ctx, '#ffffff', () => circle(ctx, x + side * r * 0.32, y - r * 0.12, r * size), r * 0.07)
    shape(ctx, INK, () => circle(ctx, x + side * r * 0.32 + dx * r, y - r * 0.12, r * size * pupil), 0)
  }
  const line = (draw: () => void, width = 0.09) => stroke(ctx, INK, r * width, draw)
  const smile = (width: number, depth: number) =>
    line(() => {
      ctx.moveTo(x - r * width, y + r * 0.3)
      ctx.quadraticCurveTo(x, y + r * (0.3 + depth), x + r * width, y + r * 0.3)
    })
  const closedEyes = () =>
    ([-1, 1] as const).forEach((side) =>
      line(() => ctx.arc(x + side * r * 0.32, y - r * 0.14, r * 0.15, 0.1, Math.PI - 0.1)))

  if (trait === 0 && isHigh) {
    eye(-1, 0.21, 0.4)
    eye(1, 0.21, 0.4)
    line(() => {
      ctx.moveTo(x - r * 0.56, y - r * 0.36)
      ctx.lineTo(x - r * 0.24, y - r * 0.5)
      ctx.moveTo(x + r * 0.56, y - r * 0.36)
      ctx.lineTo(x + r * 0.24, y - r * 0.5)
      ctx.moveTo(x - r * 0.24, y + r * 0.4)
      ctx.quadraticCurveTo(x - r * 0.12, y + r * 0.26, x, y + r * 0.4)
      ctx.quadraticCurveTo(x + r * 0.12, y + r * 0.54, x + r * 0.24, y + r * 0.4)
    })
  } else if (trait === 0) {
    closedEyes()
    smile(0.24, 0.2)
  } else if (trait === 1 && isHigh) {
    eye(-1, 0.18)
    eye(1, 0.18)
    shape(ctx, '#7a2230', () => {
      ctx.moveTo(x - r * 0.4, y + r * 0.2)
      ctx.quadraticCurveTo(x, y + r * 0.95, x + r * 0.4, y + r * 0.2)
      ctx.closePath()
    }, r * 0.08)
  } else if (trait === 1) {
    eye(-1, 0.15, 0.6, -0.04)
    eye(1, 0.15, 0.6, -0.04)
    smile(0.12, 0.1)
  } else if (trait === 2 && isHigh) {
    eye(-1, 0.25, 0.6)
    eye(1, 0.25, 0.6)
    ;([-1, 1] as const).forEach((side) => shape(ctx, '#ffffff', () => circle(ctx, x + side * r * 0.32 + r * 0.06, y - r * 0.2, r * 0.06), 0))
    shape(ctx, INK, () => circle(ctx, x, y + r * 0.42, r * 0.1), 0)
  } else if (trait === 2) {
    eye(-1, 0.18)
    eye(1, 0.18)
    line(() => {
      ctx.moveTo(x - r * 0.52, y - r * 0.18)
      ctx.lineTo(x - r * 0.12, y - r * 0.18)
      ctx.moveTo(x + r * 0.52, y - r * 0.18)
      ctx.lineTo(x + r * 0.12, y - r * 0.18)
      ctx.moveTo(x - r * 0.18, y + r * 0.38)
      ctx.lineTo(x + r * 0.18, y + r * 0.38)
    }, 0.1)
  } else if (trait === 3 && isHigh) {
    closedEyes()
    ;([-1, 1] as const).forEach((side) => shape(ctx, '#ff6f8f', () => ctx.ellipse(x + side * r * 0.56, y + r * 0.18, r * 0.15, r * 0.1, 0, 0, Math.PI * 2), 0))
    smile(0.28, 0.3)
  } else if (trait === 3) {
    eye(-1, 0.18, 0.5, 0.08)
    eye(1, 0.18, 0.5, 0.08)
    line(() => {
      ctx.moveTo(x - r * 0.54, y - r * 0.42)
      ctx.lineTo(x - r * 0.16, y - r * 0.32)
      ctx.moveTo(x - r * 0.16, y + r * 0.4)
      ctx.quadraticCurveTo(x + r * 0.14, y + r * 0.44, x + r * 0.3, y + r * 0.24)
    })
  } else if (isHigh) {
    eye(-1, 0.13, 0.7)
    eye(1, 0.13, 0.7)
    line(() => {
      ctx.roundRect(x - r * 0.58, y - r * 0.34, r * 0.5, r * 0.44, r * 0.12)
      ctx.roundRect(x + r * 0.08, y - r * 0.34, r * 0.5, r * 0.44, r * 0.12)
      ctx.moveTo(x - r * 0.08, y - r * 0.14)
      ctx.lineTo(x + r * 0.08, y - r * 0.14)
    }, 0.08)
    smile(0.2, 0.14)
  } else {
    eye(-1, 0.22)
    line(() => {
      ctx.moveTo(x + r * 0.18, y - r * 0.2)
      ctx.lineTo(x + r * 0.4, y - r * 0.1)
      ctx.lineTo(x + r * 0.18, y)
    })
    smile(0.3, 0.26)
    shape(ctx, '#ff6f8f', () => ctx.roundRect(x + r * 0.02, y + r * 0.4, r * 0.2, r * 0.28, [0, 0, r * 0.1, r * 0.1]), r * 0.06)
  }
}

function drawOrbit(ctx: Context, data: FlyerData): void {
  const {palette, slug} = data.match.primary
  const standout = Math.floor(data.match.index / 2)
  const cx = 540
  const cy = 926
  ctx.fillStyle = palette.sky[0]
  ctx.fillRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT)
  shape(ctx, palette.sky[1], () => circle(ctx, cx, cy, 640), 0)
  shape(ctx, palette.sky[2], () => circle(ctx, cx, cy, 400), 0)
  sprinkle(ctx, `orbita${data.profile.means.join()}`, 130, FLYER_HEIGHT)

  const orbits = [225, 285, 345, 392, 440]
  ctx.setLineDash([3, 15])
  orbits.forEach((orbit) => stroke(ctx, cream(0.5), 4, () => circle(ctx, cx, cy, orbit)))
  ctx.setLineDash([])

  // Sol con el emblema del personaje
  shape(ctx, '#ff9d3c', () => {
    for (let i = 0; i <= 28; i++) {
      const angle = (i / 28) * Math.PI * 2
      const radius = i % 2 ? 106 : 130
      const point = [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as const
      if (i) ctx.lineTo(...point)
      else ctx.moveTo(...point)
    }
    ctx.closePath()
  })
  shape(ctx, palette.sky[0], () => circle(ctx, cx, cy, 96), 8)
  emblem(ctx, slug, cx, cy + 66, 0.44)

  data.profile.percentiles.forEach((percentile, i) => {
    const r = 44 + percentile * 0.3
    const x = cx + Math.cos(PLANET_ANGLES[i]) * orbits[i]
    const y = cy + Math.sin(PLANET_ANGLES[i]) * orbits[i]
    const {base, shade} = PLANET_COLORS[i]
    // El rasgo que define al personaje lleva un halo.
    if (i === standout) shape(ctx, fade(palette.accent, 0.4), () => circle(ctx, x, y, r + 20), 0)
    shape(ctx, base, () => circle(ctx, x, y, r))
    ctx.save()
    ctx.beginPath()
    ctx.arc(x, y, r - 4, 0, Math.PI * 2)
    ctx.clip()
    // Sombra del lado contrario al sol.
    const away = PLANET_ANGLES[i]
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.arc(x - Math.cos(away) * r * 0.34, y - Math.sin(away) * r * 0.34, r, 0, Math.PI * 2, true)
    ctx.fillStyle = shade
    ctx.fill('evenodd')
    ctx.restore()
    face(ctx, i, percentile > 50, x, y, r)

    ctx.textAlign = 'center'
    const tx = Math.max(130, Math.min(950, x))
    const text = (value: string, font: string, ty: number, color: string) => {
      ctx.font = font
      ctx.strokeStyle = palette.sky[0]
      ctx.lineWidth = 14
      ctx.strokeText(value, tx, ty)
      ctx.fillStyle = color
      ctx.fillText(value, tx, ty)
    }
    // El planeta más cercano al sol lleva la etiqueta arriba para no taparlo.
    const labelY = i === 0 ? y - r - 66 : y + r + 46
    text(TRAITS[i].name, `600 28px ${data.fonts.sans}`, labelY, CREAM)
    text(String(Math.round(percentile)), `800 40px ${data.fonts.sans}`, labelY + 38, '#ffd866')
  })

  heading(ctx, data)
  footer(ctx, data, 1486, quote(data), rarity(data))
}

/* ---------- 3. Reflejo ---------- */

function drawReflection(ctx: Context, data: FlyerData): void {
  const {palette, slug, phrase, name: character, famous} = data.match.primary
  const horizon = 1130
  // Atardecer en bandas planas.
  ctx.fillStyle = palette.sky[0]
  ctx.fillRect(0, 0, FLYER_WIDTH, horizon)
  ;([[palette.sky[1], 560], [palette.sky[2], 800], ['#c9617f', 950], ['#f0896a', 1050]] as const).forEach(([color, y]) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, y)
    for (let x = 0; x <= FLYER_WIDTH; x += 90) ctx.quadraticCurveTo(x + 45, y + ((x / 90) % 2 ? 16 : -16), x + 90, y)
    ctx.lineTo(FLYER_WIDTH, horizon)
    ctx.lineTo(0, horizon)
    ctx.fill()
  })
  sprinkle(ctx, `reflejo${data.profile.means.join()}`, 80, 860)
  shape(ctx, '#ffd866', () => ctx.arc(836, horizon, 92, Math.PI, 0), 9)

  const points = profilePoints(data.profile, 668, 130)
  constellation(ctx, data, points, 34, false)

  // Agua: el cielo invertido por franjas que se desfasan más cuanto más cerca del espectador.
  const depth = FLYER_HEIGHT - horizon
  const {a: sx, d: sy} = ctx.getTransform()
  ctx.fillStyle = palette.sky[0]
  ctx.fillRect(0, horizon, FLYER_WIDTH, depth)
  for (let y = 0; y < depth; y += 3) {
    const from = horizon - (y + 3) * 1.9
    if (from < 0) break
    const wave = Math.sin(y * 0.09) * (3 + y * 0.02) + Math.sin(y * 0.031) * 5
    ctx.drawImage(ctx.canvas, 0, from * sy, FLYER_WIDTH * sx, 5 * sy, wave - 24, horizon + y, FLYER_WIDTH + 48, 4)
  }
  const water = ctx.createLinearGradient(0, horizon, 0, FLYER_HEIGHT)
  water.addColorStop(0, fade(palette.sky[0], 0.3))
  water.addColorStop(0.32, fade(palette.sky[0], 0.74))
  water.addColorStop(1, fade(palette.sky[0], 0.98))
  ctx.fillStyle = water
  ctx.fillRect(0, horizon, FLYER_WIDTH, depth)
  ctx.fillStyle = INK
  ctx.fillRect(0, horizon - 4, FLYER_WIDTH, 8)
  ;[[60, 1225, 110], [880, 1205, 140], [740, 1330, 110], [180, 1345, 140]].forEach(([x, y, w]) =>
    stroke(ctx, cream(0.55), 6, () => {
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + w / 4, y - 14, x + w / 2, y)
      ctx.quadraticCurveTo(x + (w * 3) / 4, y + 14, x + w, y)
    }))

  // Barco de papel con su tripulante y su emblema.
  astronaut(ctx, 320, 1162, 0.44)
  emblem(ctx, slug, 510, 1148, 0.56)
  shape(ctx, '#fff6dc', () => {
    ctx.moveTo(176, 1138)
    ctx.lineTo(664, 1138)
    ctx.lineTo(590, 1242)
    ctx.lineTo(250, 1242)
    ctx.closePath()
  })
  shape(ctx, '#dccf9f', () => {
    ctx.moveTo(430, 1144)
    ctx.lineTo(656, 1143)
    ctx.lineTo(587, 1237)
    ctx.closePath()
  }, 0)

  // Las etiquetas van al final para que no se reflejen.
  constellation(ctx, data, points, 34)
  ctx.textAlign = 'center'
  ctx.fillStyle = CREAM
  ctx.letterSpacing = '-1.5px'
  ctx.font = `800 66px ${data.fonts.sans}`
  const end = wrapText(ctx, phrase, 310, 900, 72)
  ctx.letterSpacing = '0px'
  ctx.fillStyle = cream(0.92)
  fitText(ctx, data.name ? `${data.name} · ${character}` : character, end + 58, 900, 40, 600, data.fonts.sans)
  ctx.fillStyle = palette.accent
  fitText(ctx, `De la misma madera que ${famous}`, end + 104, 900, 34, 600, data.fonts.sans)
  footer(ctx, data, 1450, rarity(data), '¿Cuál es tu personaje?')
}

/* ---------- 4. Ilustración con IA ---------- */

/** La IA solo pinta la escena: textos, datos y enlace se dibujan aquí para que siempre sean exactos. */
function drawArt(ctx: Context, data: FlyerData): void {
  const {palette, slug} = data.match.primary
  ctx.fillStyle = palette.sky[0]
  ctx.fillRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT)
  if (data.art) {
    const scale = Math.max(FLYER_WIDTH / data.art.width, FLYER_HEIGHT / data.art.height)
    const width = data.art.width * scale
    const height = data.art.height * scale
    ctx.drawImage(data.art, (FLYER_WIDTH - width) / 2, (FLYER_HEIGHT - height) / 2, width, height)
  } else {
    // Mientras no hay ilustración, la vista previa muestra el emblema.
    shape(ctx, palette.sky[2], () => circle(ctx, 540, 890, 330), 0)
    emblem(ctx, slug, 540, 1090, 1.4)
  }
  const top = ctx.createLinearGradient(0, 0, 0, 640)
  top.addColorStop(0, fade(INK, 0.88))
  top.addColorStop(0.7, fade(INK, 0.62))
  top.addColorStop(1, fade(INK, 0))
  ctx.fillStyle = top
  ctx.fillRect(0, 0, FLYER_WIDTH, 640)
  const bottom = ctx.createLinearGradient(0, 1080, 0, FLYER_HEIGHT)
  bottom.addColorStop(0, fade(INK, 0))
  bottom.addColorStop(0.24, fade(INK, 0.8))
  bottom.addColorStop(1, fade(INK, 0.95))
  ctx.fillStyle = bottom
  ctx.fillRect(0, 1080, FLYER_WIDTH, 840)

  heading(ctx, data)
  data.profile.percentiles.forEach((percentile, i) => {
    const x = 140 + i * 200
    ctx.textAlign = 'center'
    ctx.fillStyle = palette.accent
    ctx.font = `800 62px ${data.fonts.sans}`
    ctx.fillText(String(Math.round(percentile)), x, 1348)
    ctx.fillStyle = CREAM
    ctx.font = `500 25px ${data.fonts.sans}`
    ctx.fillText(TRAITS[i].name, x, 1386)
  })
  footer(ctx, data, 1470, quote(data), 'Ilustración generada con IA')
}
