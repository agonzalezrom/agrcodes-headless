import {TRAITS, formatPercent} from './copy'
import type {Profile} from './score'
import {seededRandom} from './sky'

/**
 * Flyers para historia (1080 × 1920) en estilo caricatura, dibujados en canvas: la vista previa ES
 * el archivo que se comparte. El contenido vive entre y = 250 y y = 1600, fuera de las zonas que
 * Instagram tapa con el perfil arriba y la barra de respuesta abajo.
 */
export const FLYER_WIDTH = 1080
export const FLYER_HEIGHT = 1920

export const FLYER_STYLES = [
  {id: 'constelacion', name: 'Constelación', about: 'Tus cinco rasgos como estrellas, vistos desde la Luna.'},
  {id: 'orbita', name: 'Órbita', about: 'Cinco planetas con cara: el tamaño y el gesto salen de tus percentiles.'},
  {id: 'reflejo', name: 'Reflejo', about: 'Tu constelación sobre el agua, con una frase para ti.'},
] as const

export type FlyerStyle = (typeof FLYER_STYLES)[number]['id'] | 'ia'

export interface FlyerData {
  profile: Profile
  name: string
  phrase: string
  /** Dirección del test sin protocolo, tal como se lee en el flyer. */
  url: string
  fonts: {sans: string; mono: string}
  /** Ilustración generada por IA; solo la usa el estilo `ia`. */
  art?: ImageBitmap
}

type Context = CanvasRenderingContext2D
interface Point {x: number; y: number}

const CREAM = '#f3e9c6'
const INK = '#0b1020'
const cream = (alpha: number) => `rgb(243 233 198 / ${alpha})`

export function drawFlyer(ctx: Context, style: FlyerStyle, data: FlyerData): void {
  ctx.save()
  ctx.clearRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT)
  ctx.textBaseline = 'alphabetic'
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  if (style === 'constelacion') drawConstellation(ctx, data)
  else if (style === 'orbita') drawOrbit(ctx, data)
  else if (style === 'reflejo') drawReflection(ctx, data)
  else drawArt(ctx, data)
  ctx.restore()
}

/* ---------- Trazo de caricatura ---------- */

/** Rellena una figura plana y le pone contorno grueso. */
function shape(ctx: Context, fill: string, draw: () => void, outline = 9): void {
  ctx.beginPath()
  draw()
  ctx.fillStyle = fill
  ctx.fill()
  if (!outline) return
  ctx.strokeStyle = INK
  ctx.lineWidth = outline
  ctx.stroke()
}

const circle = (ctx: Context, x: number, y: number, r: number) => {
  ctx.moveTo(x + r, y)
  ctx.arc(x, y, r, 0, Math.PI * 2)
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

/** Astronauta sentado de espaldas, mirando hacia arriba. (x, y) es donde se sienta. */
function astronaut(ctx: Context, x: number, y: number, scale: number): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  // Piernas y brazos
  shape(ctx, '#d6dcec', () => ctx.roundRect(-112, -46, 100, 58, 28))
  shape(ctx, '#d6dcec', () => ctx.roundRect(12, -46, 100, 58, 28))
  shape(ctx, '#eef1fa', () => {
    ctx.moveTo(-70, -170)
    ctx.bezierCurveTo(-150, -140, -160, -50, -138, -8)
    ctx.bezierCurveTo(-118, 8, -96, -4, -96, -24)
    ctx.bezierCurveTo(-104, -70, -84, -100, -56, -112)
    ctx.closePath()
  })
  shape(ctx, '#eef1fa', () => {
    ctx.moveTo(70, -170)
    ctx.bezierCurveTo(150, -140, 160, -50, 138, -8)
    ctx.bezierCurveTo(118, 8, 96, -4, 96, -24)
    ctx.bezierCurveTo(104, -70, 84, -100, 56, -112)
    ctx.closePath()
  })
  // Torso y mochila
  shape(ctx, '#eef1fa', () => ctx.roundRect(-88, -190, 176, 192, 62))
  shape(ctx, '#e8694a', () => ctx.roundRect(-66, -178, 132, 146, 30))
  shape(ctx, '#ffb09a', () => ctx.roundRect(-42, -152, 84, 20, 10), 0)
  shape(ctx, '#ffd866', () => circle(ctx, -26, -76, 12), 6)
  shape(ctx, '#7cc7d9', () => circle(ctx, 26, -76, 12), 6)
  // Casco con antena
  ctx.beginPath()
  ctx.moveTo(78, -342)
  ctx.lineTo(112, -404)
  ctx.strokeStyle = INK
  ctx.lineWidth = 9
  ctx.stroke()
  shape(ctx, '#e8694a', () => circle(ctx, 115, -410, 15), 8)
  shape(ctx, '#ffffff', () => circle(ctx, 0, -280, 116))
  shape(ctx, '#d6dcec', () => {
    ctx.arc(0, -280, 111, 0.15, Math.PI - 0.15)
    ctx.quadraticCurveTo(0, -205, 110, -263)
  }, 0)
  shape(ctx, '#e8694a', () => ctx.roundRect(-20, -396, 40, 96, 18), 7)
  ctx.beginPath()
  ctx.arc(0, -280, 84, Math.PI * 1.12, Math.PI * 1.36)
  ctx.strokeStyle = '#eef6ff'
  ctx.lineWidth = 14
  ctx.stroke()
  ctx.restore()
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

/** Título con el nombre; sin nombre se queda en primera persona. */
function heading(ctx: Context, data: FlyerData, prefix: string, alone: string): void {
  ctx.textAlign = 'center'
  ctx.fillStyle = cream(0.9)
  ctx.font = `500 42px ${data.fonts.sans}`
  if (data.name) ctx.fillText(prefix, 540, 300)
  ctx.fillStyle = CREAM
  ctx.letterSpacing = '-3px'
  fitText(ctx, data.name || alone, data.name ? 412 : 380, 900, 120, 800, data.fonts.sans)
  ctx.letterSpacing = '0px'
}

/** Rareza y llamado final. La pastilla marca dónde va el sticker de enlace de Instagram. */
function footer(ctx: Context, data: FlyerData, y: number, color = CREAM): void {
  ctx.textAlign = 'center'
  ctx.fillStyle = color
  fitText(ctx, `Solo ${formatPercent(data.profile.frequency)} comparte mi combinación`, y, 900, 48, 700, data.fonts.sans)
  ctx.font = `600 36px ${data.fonts.mono}`
  const width = ctx.measureText(data.url).width + 92
  shape(ctx, '#ffd866', () => ctx.roundRect(540 - width / 2, y + 36, width, 92, 46), 8)
  ctx.fillStyle = INK
  ctx.fillText(data.url, 540, y + 94)
}

/* ---------- 1. Constelación ---------- */

function drawConstellation(ctx: Context, data: FlyerData): void {
  ctx.fillStyle = '#16234a'
  ctx.fillRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT)
  shape(ctx, '#1d2d5c', () => circle(ctx, 540, 1180, 860), 0)
  shape(ctx, '#263a70', () => circle(ctx, 540, 1230, 620), 0)
  sprinkle(ctx, `constelacion${data.profile.means.join()}`, 90, 1250)

  // Luna
  shape(ctx, '#e4d9b2', () => {
    ctx.moveTo(-40, 1440)
    ctx.quadraticCurveTo(540, 1250, 1120, 1440)
    ctx.lineTo(1120, 1960)
    ctx.lineTo(-40, 1960)
    ctx.closePath()
  }, 10)
  ;[[66, 1560, 50, 16], [1012, 1548, 58, 18], [230, 1760, 110, 30], [820, 1800, 130, 34], [520, 1700, 60, 17]].forEach(([x, y, rx, ry]) => {
    shape(ctx, '#c9bc8f', () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), 7)
  })
  astronaut(ctx, 540, 1372, 0.92)

  constellation(ctx, data, profilePoints(data.profile, 605, 235), 44)
  heading(ctx, data, 'El cielo de', 'Este es mi cielo')
  footer(ctx, data, 1466, INK)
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
  const stroke = (draw: () => void, width = 0.09) => {
    ctx.beginPath()
    draw()
    ctx.strokeStyle = INK
    ctx.lineWidth = r * width
    ctx.stroke()
  }
  const smile = (width: number, depth: number) =>
    stroke(() => {
      ctx.moveTo(x - r * width, y + r * 0.3)
      ctx.quadraticCurveTo(x, y + r * (0.3 + depth), x + r * width, y + r * 0.3)
    })
  const closedEyes = () =>
    ([-1, 1] as const).forEach((side) =>
      stroke(() => ctx.arc(x + side * r * 0.32, y - r * 0.14, r * 0.15, 0.1, Math.PI - 0.1)))

  if (trait === 0 && isHigh) {
    eye(-1, 0.21, 0.4)
    eye(1, 0.21, 0.4)
    stroke(() => {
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
    stroke(() => {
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
    stroke(() => {
      ctx.moveTo(x - r * 0.54, y - r * 0.42)
      ctx.lineTo(x - r * 0.16, y - r * 0.32)
      ctx.moveTo(x - r * 0.16, y + r * 0.4)
      ctx.quadraticCurveTo(x + r * 0.14, y + r * 0.44, x + r * 0.3, y + r * 0.24)
    })
  } else if (isHigh) {
    eye(-1, 0.13, 0.7)
    eye(1, 0.13, 0.7)
    stroke(() => {
      ctx.roundRect(x - r * 0.58, y - r * 0.34, r * 0.5, r * 0.44, r * 0.12)
      ctx.roundRect(x + r * 0.08, y - r * 0.34, r * 0.5, r * 0.44, r * 0.12)
      ctx.moveTo(x - r * 0.08, y - r * 0.14)
      ctx.lineTo(x + r * 0.08, y - r * 0.14)
    }, 0.08)
    smile(0.2, 0.14)
  } else {
    eye(-1, 0.22)
    stroke(() => {
      ctx.moveTo(x + r * 0.18, y - r * 0.2)
      ctx.lineTo(x + r * 0.4, y - r * 0.1)
      ctx.lineTo(x + r * 0.18, y)
    })
    smile(0.3, 0.26)
    shape(ctx, '#ff6f8f', () => ctx.roundRect(x + r * 0.02, y + r * 0.4, r * 0.2, r * 0.28, [0, 0, r * 0.1, r * 0.1]), r * 0.06)
  }
}

function drawOrbit(ctx: Context, data: FlyerData): void {
  ctx.fillStyle = '#251f4d'
  ctx.fillRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT)
  const cx = 540
  const cy = 905
  shape(ctx, '#2f2860', () => circle(ctx, cx, cy, 640), 0)
  shape(ctx, '#3a3274', () => circle(ctx, cx, cy, 400), 0)
  sprinkle(ctx, `orbita${data.profile.means.join()}`, 130, FLYER_HEIGHT)

  const orbits = [225, 285, 345, 395, 440]
  ctx.strokeStyle = cream(0.5)
  ctx.lineWidth = 4
  ctx.setLineDash([3, 15])
  orbits.forEach((orbit) => {
    ctx.beginPath()
    ctx.arc(cx, cy, orbit, 0, Math.PI * 2)
    ctx.stroke()
  })
  ctx.setLineDash([])

  // Sol
  shape(ctx, '#ff9d3c', () => {
    for (let i = 0; i <= 28; i++) {
      const angle = (i / 28) * Math.PI * 2
      const radius = i % 2 ? 76 : 100
      const point = [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as const
      if (i) ctx.lineTo(...point)
      else ctx.moveTo(...point)
    }
    ctx.closePath()
  })
  shape(ctx, '#ffd866', () => circle(ctx, cx, cy, 68), 8)
  face(ctx, 3, true, cx, cy, 68)

  data.profile.percentiles.forEach((percentile, i) => {
    const r = 46 + percentile * 0.32
    const x = cx + Math.cos(PLANET_ANGLES[i]) * orbits[i]
    const y = cy + Math.sin(PLANET_ANGLES[i]) * orbits[i]
    const {base, shade} = PLANET_COLORS[i]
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
      ctx.strokeStyle = '#251f4d'
      ctx.lineWidth = 14
      ctx.strokeText(value, tx, ty)
      ctx.fillStyle = color
      ctx.fillText(value, tx, ty)
    }
    // El planeta más cercano al sol lleva la etiqueta arriba para no taparlo.
    const labelY = i === 0 ? y - r - 60 : y + r + 42
    text(TRAITS[i].name, `600 28px ${data.fonts.sans}`, labelY, CREAM)
    text(String(Math.round(percentile)), `800 40px ${data.fonts.sans}`, labelY + 40, '#ffd866')
  })

  heading(ctx, data, 'El sistema de', 'Este es mi sistema')
  footer(ctx, data, 1486)
}

/* ---------- 3. Reflejo ---------- */

function drawReflection(ctx: Context, data: FlyerData): void {
  const horizon = 1130
  // Atardecer en bandas planas.
  ctx.fillStyle = '#1b2559'
  ctx.fillRect(0, 0, FLYER_WIDTH, horizon)
  ;[['#33307a', 560], ['#6a4390', 800], ['#b75a86', 950], ['#f0896a', 1050]].forEach(([color, y]) => {
    ctx.fillStyle = color as string
    ctx.beginPath()
    ctx.moveTo(0, y as number)
    for (let x = 0; x <= FLYER_WIDTH; x += 90) ctx.quadraticCurveTo(x + 45, (y as number) + (((x / 90) % 2) ? 16 : -16), x + 90, y as number)
    ctx.lineTo(FLYER_WIDTH, horizon)
    ctx.lineTo(0, horizon)
    ctx.fill()
  })
  sprinkle(ctx, `reflejo${data.profile.means.join()}`, 80, 860)
  shape(ctx, '#ffd866', () => ctx.arc(800, horizon, 92, Math.PI, 0), 9)

  const points = profilePoints(data.profile, 620, 170)
  constellation(ctx, data, points, 36, false)

  // Agua: el cielo invertido por franjas que se desfasan más cuanto más cerca del espectador.
  const depth = FLYER_HEIGHT - horizon
  const {a: sx, d: sy} = ctx.getTransform()
  ctx.fillStyle = '#1b2559'
  ctx.fillRect(0, horizon, FLYER_WIDTH, depth)
  for (let y = 0; y < depth; y += 3) {
    const from = horizon - (y + 3) * 1.9
    if (from < 0) break
    const wave = Math.sin(y * 0.09) * (3 + y * 0.02) + Math.sin(y * 0.031) * 5
    ctx.drawImage(ctx.canvas, 0, from * sy, FLYER_WIDTH * sx, 5 * sy, wave - 24, horizon + y, FLYER_WIDTH + 48, 4)
  }
  const water = ctx.createLinearGradient(0, horizon, 0, FLYER_HEIGHT)
  water.addColorStop(0, 'rgb(20 28 78 / 0.3)')
  water.addColorStop(0.32, 'rgb(20 28 78 / 0.72)')
  water.addColorStop(1, 'rgb(14 20 58 / 0.98)')
  ctx.fillStyle = water
  ctx.fillRect(0, horizon, FLYER_WIDTH, depth)
  ctx.fillStyle = INK
  ctx.fillRect(0, horizon - 4, FLYER_WIDTH, 8)
  ;[[90, 1215, 120], [860, 1200, 150], [720, 1330, 110], [180, 1345, 140]].forEach(([x, y, w]) => {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + w / 4, y - 14, x + w / 2, y)
    ctx.quadraticCurveTo(x + (w * 3) / 4, y + 14, x + w, y)
    ctx.strokeStyle = cream(0.55)
    ctx.lineWidth = 6
    ctx.stroke()
  })

  // Barco de papel con su tripulante.
  astronaut(ctx, 400, 1164, 0.5)
  shape(ctx, '#fff6dc', () => {
    ctx.moveTo(236, 1138)
    ctx.lineTo(564, 1138)
    ctx.lineTo(500, 1236)
    ctx.lineTo(300, 1236)
    ctx.closePath()
  })
  shape(ctx, '#dccf9f', () => {
    ctx.moveTo(400, 1144)
    ctx.lineTo(558, 1142)
    ctx.lineTo(497, 1231)
    ctx.closePath()
  }, 0)

  // Las etiquetas van al final para que no se reflejen.
  constellation(ctx, data, points, 36)
  ctx.textAlign = 'center'
  ctx.fillStyle = CREAM
  ctx.letterSpacing = '-1.5px'
  ctx.font = `800 62px ${data.fonts.sans}`
  const end = wrapText(ctx, data.phrase, 320, 920, 70)
  ctx.letterSpacing = '0px'
  ctx.fillStyle = cream(0.9)
  ctx.font = `500 38px ${data.fonts.sans}`
  ctx.fillText(data.name ? `Reflejo de ${data.name}` : 'Mi reflejo', 540, end + 58)
  footer(ctx, data, 1452)
}

/* ---------- 4. Ilustración con IA ---------- */

/** La IA solo pinta la escena: nombre, datos y enlace se dibujan aquí para que siempre sean exactos. */
function drawArt(ctx: Context, data: FlyerData): void {
  ctx.fillStyle = '#16234a'
  ctx.fillRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT)
  if (data.art) {
    const scale = Math.max(FLYER_WIDTH / data.art.width, FLYER_HEIGHT / data.art.height)
    const width = data.art.width * scale
    const height = data.art.height * scale
    ctx.drawImage(data.art, (FLYER_WIDTH - width) / 2, (FLYER_HEIGHT - height) / 2, width, height)
  } else {
    // Mientras no hay ilustración, la vista previa muestra al personaje esperando.
    shape(ctx, '#1d2d5c', () => circle(ctx, 540, 880, 380), 0)
    sprinkle(ctx, 'agrcodes', 90, 1300)
    astronaut(ctx, 540, 1090, 1.1)
  }
  const top = ctx.createLinearGradient(0, 0, 0, 620)
  top.addColorStop(0, 'rgb(11 16 32 / 0.85)')
  top.addColorStop(0.65, 'rgb(11 16 32 / 0.55)')
  top.addColorStop(1, 'rgb(11 16 32 / 0)')
  ctx.fillStyle = top
  ctx.fillRect(0, 0, FLYER_WIDTH, 620)
  const bottom = ctx.createLinearGradient(0, 1060, 0, FLYER_HEIGHT)
  bottom.addColorStop(0, 'rgb(11 16 32 / 0)')
  bottom.addColorStop(0.24, 'rgb(11 16 32 / 0.78)')
  bottom.addColorStop(1, 'rgb(11 16 32 / 0.94)')
  ctx.fillStyle = bottom
  ctx.fillRect(0, 1060, FLYER_WIDTH, 860)

  heading(ctx, data, 'El universo de', 'Este es mi universo')
  data.profile.percentiles.forEach((percentile, i) => {
    const x = 140 + i * 200
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffd866'
    ctx.font = `800 66px ${data.fonts.sans}`
    ctx.fillText(String(Math.round(percentile)), x, 1336)
    ctx.fillStyle = CREAM
    ctx.font = `500 25px ${data.fonts.sans}`
    ctx.fillText(TRAITS[i].name, x, 1376)
  })
  footer(ctx, data, 1456)
  ctx.fillStyle = cream(0.7)
  ctx.font = `400 24px ${data.fonts.sans}`
  ctx.fillText('Ilustración generada con IA', 540, 1624)
}
