/** Piezas de caricatura en canvas: contorno grueso, color plano y formas redondas. */
export type Context = CanvasRenderingContext2D

export const CREAM = '#f3e9c6'
export const INK = '#0b1020'
export const cream = (alpha: number) => `rgb(243 233 198 / ${alpha})`

/** Color hexadecimal con transparencia. */
export function fade(hex: string, alpha: number): string {
  const value = parseInt(hex.slice(1), 16)
  return `rgb(${value >> 16} ${(value >> 8) & 255} ${value & 255} / ${alpha})`
}

/** Rellena una figura plana y le pone contorno. Con `outline` 0 queda sin él. */
export function shape(ctx: Context, fill: string, draw: () => void, outline = 9): void {
  ctx.beginPath()
  draw()
  ctx.fillStyle = fill
  ctx.fill()
  if (!outline) return
  ctx.strokeStyle = INK
  ctx.lineWidth = outline
  ctx.stroke()
}

export function stroke(ctx: Context, color: string, width: number, draw: () => void): void {
  ctx.beginPath()
  draw()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

export function circle(ctx: Context, x: number, y: number, r: number): void {
  ctx.moveTo(x + r, y)
  ctx.arc(x, y, r, 0, Math.PI * 2)
}

export function polygon(ctx: Context, points: [number, number][]): void {
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
}

/** Astronauta sentado de espaldas, mirando hacia arriba. (x, y) es donde se sienta. */
export function astronaut(ctx: Context, x: number, y: number, scale: number): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  shape(ctx, '#d6dcec', () => ctx.roundRect(-112, -46, 100, 58, 28))
  shape(ctx, '#d6dcec', () => ctx.roundRect(12, -46, 100, 58, 28))
  ;([-1, 1] as const).forEach((side) =>
    shape(ctx, '#eef1fa', () => {
      ctx.moveTo(side * 70, -170)
      ctx.bezierCurveTo(side * 150, -140, side * 160, -50, side * 138, -8)
      ctx.bezierCurveTo(side * 118, 8, side * 96, -4, side * 96, -24)
      ctx.bezierCurveTo(side * 104, -70, side * 84, -100, side * 56, -112)
      ctx.closePath()
    }))
  shape(ctx, '#eef1fa', () => ctx.roundRect(-88, -190, 176, 192, 62))
  shape(ctx, '#e8694a', () => ctx.roundRect(-66, -178, 132, 146, 30))
  shape(ctx, '#ffb09a', () => ctx.roundRect(-42, -152, 84, 20, 10), 0)
  shape(ctx, '#ffd866', () => circle(ctx, -26, -76, 12), 6)
  shape(ctx, '#7cc7d9', () => circle(ctx, 26, -76, 12), 6)
  stroke(ctx, INK, 9, () => {
    ctx.moveTo(78, -342)
    ctx.lineTo(112, -404)
  })
  shape(ctx, '#e8694a', () => circle(ctx, 115, -410, 15), 8)
  shape(ctx, '#ffffff', () => circle(ctx, 0, -280, 116))
  shape(ctx, '#d6dcec', () => {
    ctx.arc(0, -280, 111, 0.15, Math.PI - 0.15)
    ctx.quadraticCurveTo(0, -205, 110, -263)
  }, 0)
  shape(ctx, '#e8694a', () => ctx.roundRect(-20, -396, 40, 96, 18), 7)
  stroke(ctx, '#eef6ff', 14, () => ctx.arc(0, -280, 84, Math.PI * 1.12, Math.PI * 1.36))
  ctx.restore()
}

/* ---------- Un emblema por personaje, de unos 260 × 300, apoyado en (0, 0) ---------- */

const EMBLEMS: Record<string, (ctx: Context) => void> = {
  piloto(ctx) {
    shape(ctx, '#c44e33', () => polygon(ctx, [[96, -170], [142, -238], [160, -232], [142, -150]]))
    shape(ctx, '#ffd866', () => ctx.roundRect(-96, -112, 172, 34, 16))
    shape(ctx, '#e8694a', () => {
      ctx.moveTo(-124, -148)
      ctx.quadraticCurveTo(-110, -208, -30, -202)
      ctx.quadraticCurveTo(80, -196, 146, -164)
      ctx.quadraticCurveTo(80, -98, -40, -100)
      ctx.quadraticCurveTo(-112, -102, -124, -148)
    })
    shape(ctx, '#cfe9f3', () => {
      ctx.moveTo(-40, -200)
      ctx.quadraticCurveTo(-34, -252, 10, -250)
      ctx.quadraticCurveTo(46, -244, 52, -192)
      ctx.closePath()
    })
    shape(ctx, '#ffd866', () => ctx.roundRect(-70, -152, 178, 32, 16))
    shape(ctx, '#f3e9c6', () => ctx.ellipse(-140, -150, 13, 82, 0, 0, Math.PI * 2), 8)
    shape(ctx, '#e8694a', () => circle(ctx, -138, -150, 18), 8)
    ;[[-46, 26], [34, 22]].forEach(([x, r]) => shape(ctx, '#3b4260', () => circle(ctx, x, -r - 34, r)))
    stroke(ctx, cream(0.85), 8, () => {
      ctx.moveTo(-110, -12)
      ctx.lineTo(-30, -12)
      ctx.moveTo(0, -12)
      ctx.lineTo(120, -12)
    })
  },
  centinela(ctx) {
    shape(ctx, '#8a5a3c', () => ctx.roundRect(-118, -300, 236, 34, 14))
    shape(ctx, '#dd9a2a', () => circle(ctx, 0, -46, 28))
    shape(ctx, '#ffd866', () => {
      ctx.moveTo(-110, -72)
      ctx.quadraticCurveTo(-78, -104, -76, -168)
      ctx.bezierCurveTo(-72, -248, -36, -266, 0, -266)
      ctx.bezierCurveTo(36, -266, 72, -248, 76, -168)
      ctx.quadraticCurveTo(78, -104, 110, -72)
      ctx.closePath()
    })
    stroke(ctx, '#fff6d6', 14, () => {
      ctx.moveTo(-44, -132)
      ctx.quadraticCurveTo(-46, -206, -20, -230)
    })
    stroke(ctx, CREAM, 9, () => {
      ;([-1, 1] as const).forEach((side) => {
        ctx.moveTo(side * 126, -200)
        ctx.quadraticCurveTo(side * 146, -160, side * 132, -120)
        ctx.moveTo(side * 154, -216)
        ctx.quadraticCurveTo(side * 182, -160, side * 162, -102)
      })
    })
  },
  guardafaros(ctx) {
    ctx.fillStyle = 'rgb(255 232 150 / 0.4)'
    ctx.beginPath()
    polygon(ctx, [[0, -262], [-230, -330], [-230, -200]])
    polygon(ctx, [[0, -262], [230, -330], [230, -200]])
    ctx.fill()
    shape(ctx, '#5a6684', () => {
      ctx.moveTo(-132, 0)
      ctx.quadraticCurveTo(-112, -50, -58, -44)
      ctx.quadraticCurveTo(0, -72, 62, -44)
      ctx.quadraticCurveTo(116, -48, 132, 0)
      ctx.closePath()
    })
    shape(ctx, '#ffffff', () => polygon(ctx, [[-54, -46], [-38, -222], [38, -222], [54, -46]]))
    ;[[-50, -84, -46, -128], [-43, -172, -39, -214]].forEach(([x1, y1, x2, y2]) =>
      shape(ctx, '#e8694a', () => polygon(ctx, [[x1, y1], [x2, y2], [-x2, y2], [-x1, y1]]), 7))
    shape(ctx, '#3b4260', () => ctx.roundRect(-54, -238, 108, 20, 8))
    shape(ctx, '#ffe896', () => ctx.roundRect(-30, -286, 60, 50, 8))
    shape(ctx, '#e8694a', () => {
      ctx.moveTo(-42, -284)
      ctx.quadraticCurveTo(0, -352, 42, -284)
      ctx.closePath()
    })
  },
  'alma-de-la-fiesta'(ctx) {
    ;([-1, 1] as const).forEach((side) => {
      ctx.save()
      ctx.translate(side * 24, -12)
      ctx.rotate(side * 0.42)
      shape(ctx, '#c98b52', () => ctx.roundRect(-13, -150, 26, 150, 12))
      shape(ctx, side < 0 ? '#ffc24d' : '#6fc3d8', () => ctx.ellipse(0, -204, 62, 76, 0, 0, Math.PI * 2))
      stroke(ctx, '#ffffff', 11, () => {
        ctx.moveTo(-56, -190)
        for (let i = 1; i <= 6; i++) ctx.lineTo(-56 + i * 18.6, i % 2 ? -214 : -190)
      })
      stroke(ctx, INK, 9, () => ctx.ellipse(0, -204, 62, 76, 0, 0, Math.PI * 2))
      ctx.restore()
    })
    const note = (x: number, y: number) => {
      stroke(ctx, CREAM, 10, () => {
        ctx.moveTo(x + 14, y)
        ctx.lineTo(x + 14, y - 56)
        ctx.quadraticCurveTo(x + 40, y - 46, x + 42, y - 24)
      })
      ctx.fillStyle = CREAM
      ctx.beginPath()
      ctx.ellipse(x, y, 17, 13, -0.3, 0, Math.PI * 2)
      ctx.fill()
    }
    note(-8, -262)
    note(-150, -296)
    note(128, -300)
  },
  'pies-en-la-tierra'(ctx) {
    ;[[42, -16, '#a8683a', '#c98b52'], [-62, 0, '#c07a45', '#e0a56b']].forEach(([x, y, body, cuff]) => {
      ctx.save()
      ctx.translate(x as number, y as number)
      shape(ctx, body as string, () => {
        ctx.moveTo(-54, -238)
        ctx.lineTo(44, -238)
        ctx.lineTo(48, -122)
        ctx.quadraticCurveTo(126, -112, 128, -30)
        ctx.lineTo(-60, -30)
        ctx.closePath()
      })
      shape(ctx, '#3b2a20', () => ctx.roundRect(-70, -36, 206, 36, 12))
      shape(ctx, cuff as string, () => ctx.roundRect(-64, -264, 118, 44, 18))
      stroke(ctx, '#ffe9b8', 9, () => {
        ;[-196, -164, -132].forEach((ly) => {
          ctx.moveTo(6, ly)
          ctx.lineTo(50, ly + 14)
        })
      })
      ctx.restore()
    })
  },
  'mente-inquieta'(ctx) {
    shape(ctx, '#e8694a', () => ctx.roundRect(-118, -40, 236, 40, 10))
    shape(ctx, '#ffc24d', () => ctx.roundRect(-100, -78, 206, 38, 10))
    shape(ctx, '#fff6dc', () => {
      ctx.moveTo(0, -92)
      ctx.quadraticCurveTo(-56, -132, -126, -106)
      ctx.lineTo(-126, -222)
      ctx.quadraticCurveTo(-56, -246, 0, -206)
      ctx.quadraticCurveTo(56, -246, 126, -222)
      ctx.lineTo(126, -106)
      ctx.quadraticCurveTo(56, -132, 0, -92)
    })
    stroke(ctx, INK, 7, () => {
      ctx.moveTo(0, -204)
      ctx.lineTo(0, -94)
    })
    stroke(ctx, '#b9ab7c', 7, () => {
      ;[-196, -172, -148].forEach((y) => {
        ctx.moveTo(-102, y)
        ctx.lineTo(-32, y + 10)
      })
    })
    stroke(ctx, INK, 34, () => {
      ctx.moveTo(92, -150)
      ctx.lineTo(138, -98)
    })
    stroke(ctx, '#c98b52', 18, () => {
      ctx.moveTo(92, -150)
      ctx.lineTo(138, -98)
    })
    shape(ctx, 'rgb(207 240 247 / 0.85)', () => circle(ctx, 54, -196, 56), 14)
    stroke(ctx, '#ffffff', 10, () => ctx.arc(54, -196, 36, Math.PI * 1.05, Math.PI * 1.45))
    shape(ctx, '#ffd866', () => {
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5
        const r = i % 2 ? 15 : 34
        const point = [-52 + Math.cos(angle) * r, -286 + Math.sin(angle) * r] as const
        if (i) ctx.lineTo(...point)
        else ctx.moveTo(...point)
      }
      ctx.closePath()
    }, 8)
  },
  rebelde(ctx) {
    shape(ctx, '#8a5a3c', () => ctx.roundRect(-122, -62, 244, 62, 10))
    stroke(ctx, INK, 6, () => {
      ctx.moveTo(-122, -31)
      ctx.lineTo(122, -31)
    })
    shape(ctx, '#3b4260', () => polygon(ctx, [[-54, -138], [-14, -138], [0, -62], [-40, -62]]))
    shape(ctx, '#ffffff', () => ctx.roundRect(-122, -210, 70, 72, 18))
    shape(ctx, '#e8694a', () => {
      ctx.moveTo(-58, -212)
      ctx.quadraticCurveTo(20, -218, 92, -276)
      ctx.lineTo(92, -72)
      ctx.quadraticCurveTo(20, -130, -58, -136)
      ctx.closePath()
    })
    shape(ctx, '#ffd866', () => ctx.ellipse(92, -174, 28, 104, 0, 0, Math.PI * 2))
    stroke(ctx, CREAM, 12, () => {
      ctx.moveTo(140, -236)
      ctx.lineTo(182, -268)
      ctx.moveTo(148, -174)
      ctx.lineTo(202, -174)
      ctx.moveTo(140, -112)
      ctx.lineTo(182, -80)
    })
  },
  'mano-amiga'(ctx) {
    shape(ctx, '#f0607c', () => {
      ctx.moveTo(0, -20)
      ctx.bezierCurveTo(-168, -128, -146, -276, -66, -276)
      ctx.bezierCurveTo(-26, -276, -6, -250, 0, -226)
      ctx.bezierCurveTo(6, -250, 26, -276, 66, -276)
      ctx.bezierCurveTo(146, -276, 168, -128, 0, -20)
    })
    stroke(ctx, '#ffd3dc', 15, () => {
      ctx.moveTo(-96, -178)
      ctx.quadraticCurveTo(-100, -226, -66, -240)
    })
    stroke(ctx, INK, 9, () => {
      ctx.arc(-36, -160, 15, Math.PI, 0)
      ctx.moveTo(51, -160)
      ctx.arc(36, -160, 15, 0, Math.PI, true)
      ctx.moveTo(-22, -130)
      ctx.quadraticCurveTo(0, -104, 22, -130)
    })
    ;([-1, 1] as const).forEach((side) => {
      stroke(ctx, INK, 34, () => {
        ctx.moveTo(side * 104, -138)
        ctx.quadraticCurveTo(side * 158, -146, side * 160, -200)
      })
      stroke(ctx, '#f0607c', 17, () => {
        ctx.moveTo(side * 100, -138)
        ctx.quadraticCurveTo(side * 158, -146, side * 160, -200)
      })
      shape(ctx, '#ffffff', () => circle(ctx, side * 161, -212, 23), 8)
    })
  },
  'espiritu-libre'(ctx) {
    stroke(ctx, CREAM, 7, () => {
      ctx.moveTo(18, -128)
      ctx.bezierCurveTo(-90, -96, 40, -44, -70, 0)
    })
    ;[[-24, -98, '#e8694a'], [-6, -58, '#ffd866'], [-42, -18, '#6fc3d8']].forEach(([x, y, color]) =>
      shape(ctx, color as string, () => {
        const px = x as number
        const py = y as number
        polygon(ctx, [[px, py], [px - 30, py - 17], [px - 30, py + 17]])
        polygon(ctx, [[px, py], [px + 30, py - 17], [px + 30, py + 17]])
      }, 6))
    ctx.save()
    ctx.translate(26, -224)
    ctx.rotate(0.3)
    const [top, right, bottom, left]: [number, number][] = [[0, -112], [84, -14], [0, 106], [-84, -14]]
    shape(ctx, '#ffd866', () => polygon(ctx, [top, right, [0, -14]]), 0)
    shape(ctx, '#e8694a', () => polygon(ctx, [left, top, [0, -14]]), 0)
    shape(ctx, '#6fc3d8', () => polygon(ctx, [right, bottom, [0, -14]]), 0)
    shape(ctx, '#f19ab4', () => polygon(ctx, [bottom, left, [0, -14]]), 0)
    stroke(ctx, INK, 9, () => {
      polygon(ctx, [top, right, bottom, left])
      ctx.moveTo(...top)
      ctx.lineTo(...bottom)
      ctx.moveTo(...left)
      ctx.lineTo(...right)
    })
    ctx.restore()
  },
  perfeccionista(ctx) {
    shape(ctx, 'rgb(226 244 248 / 0.95)', () => {
      ctx.moveTo(-34, -262)
      ctx.lineTo(-34, -172)
      ctx.lineTo(-112, -34)
      ctx.quadraticCurveTo(-122, 0, -84, 0)
      ctx.lineTo(84, 0)
      ctx.quadraticCurveTo(122, 0, 112, -34)
      ctx.lineTo(34, -172)
      ctx.lineTo(34, -262)
      ctx.closePath()
    })
    shape(ctx, '#58c9a5', () => {
      ctx.moveTo(-72, -96)
      ctx.quadraticCurveTo(-36, -116, 0, -96)
      ctx.quadraticCurveTo(36, -78, 72, -96)
      ctx.lineTo(106, -32)
      ctx.quadraticCurveTo(110, -5, 84, -5)
      ctx.lineTo(-84, -5)
      ctx.quadraticCurveTo(-110, -5, -106, -32)
      ctx.closePath()
    }, 0)
    shape(ctx, '#ffffff', () => ctx.roundRect(-48, -284, 96, 30, 12))
    shape(ctx, '#ffffff', () => circle(ctx, 0, -48, 34), 8)
    stroke(ctx, '#2c8f70', 12, () => {
      ctx.moveTo(-16, -48)
      ctx.lineTo(-4, -35)
      ctx.lineTo(18, -62)
    })
    ;[[-8, -140, 11], [14, -196, 9], [-10, -314, 15], [24, -346, 10]].forEach(([x, y, r]) =>
      shape(ctx, '#b8f0dd', () => circle(ctx, x, y, r), 6))
  },
}

/** Emblema del personaje, apoyado en (x, y). */
export function emblem(ctx: Context, slug: string, x: number, y: number, scale: number): void {
  ctx.save()
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  EMBLEMS[slug]?.(ctx)
  ctx.restore()
}
