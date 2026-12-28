import 'server-only'
import {cacheLife} from 'next/cache'
import type {ArtScene} from './copy'

/**
 * Ilustración del flyer con GPT Image 2.6 Sunburst, de OpenAI, vía OpenRouter. Es opcional: sin
 * `OPENROUTER_API_KEY` y reCAPTCHA el test funciona igual y el diseño con IA no aparece.
 *
 * El modelo solo recibe cinco niveles (bajo, medio, alto) y una escena de la lista: no hay texto
 * libre ni nombre, y hay 5 × 3⁵ = 1,215 ilustraciones posibles, cacheadas entre visitantes.
 */
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/images'
const MODEL = process.env.OPENROUTER_IMAGE_MODEL || 'openai/gpt-image-2.6-sunburst'

export const isArtEnabled = () =>
  Boolean(process.env.OPENROUTER_API_KEY && process.env.RECAPTCHA_SECRET_KEY && process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY)

const SCENES: Record<ArtScene, string> = {
  luna: 'sitting on a small cratered moon with a tiny flag and a thermos',
  oceano: 'sailing a paper boat across a calm ocean that reflects the galaxy',
  ciudad: 'on a rooftop above a cozy futuristic city full of antennas and lit windows',
  bosque: 'in a forest of giant glowing mushrooms under the stars',
  nave: 'inside the messy cockpit of a small spaceship with a huge window facing a nebula',
}

/** Cómo se ve cada rasgo en la escena, del nivel bajo al alto. Orden N, E, O, A, C. */
const VISUAL_CUES = [
  {b: 'the astronaut looks relaxed, body loose, still air', m: 'the astronaut looks attentive', a: 'the astronaut looks alert and wide-eyed, hair-raising sparks and swirling clouds around'},
  {b: 'the astronaut is happily alone in lots of open space', m: 'one small alien friend keeps the astronaut company', a: 'a lively crowd of small round aliens parties around the astronaut'},
  {b: 'everything in the scene is familiar, simple and practical', m: 'one surprising, whimsical object appears in the scene', a: 'surreal details everywhere: floating doors, upside-down islands, painted comets'},
  {b: 'confident pose with crossed arms and a sly half smile', m: 'friendly open pose', a: 'the astronaut warmly shares a snack or a light with a small creature'},
  {b: 'charming mess: gadgets, socks and star maps scattered around', m: 'a few belongings lying around', a: 'perfectly organized gear, checklists without readable text, neatly aligned stars'},
]

/** `levels` es una cadena de cinco letras (b, m, a), ya validada por la ruta. */
export async function getArt(scene: ArtScene, levels: string): Promise<{base64: string; mediaType: string}> {
  'use cache: remote'
  cacheLife('max')

  const cues = VISUAL_CUES.map((cue, i) => cue[levels[i] as keyof typeof cue])
  const prompt = [
    'Full-bleed vertical cartoon illustration for a phone story.',
    'Style: original hand-drawn cartoon, thick clean dark-navy outlines, flat bold colors with one simple shadow tone, rounded playful shapes, expressive and humorous.',
    'Palette: deep navy night sky, cream, warm yellow, coral red and soft teal.',
    `Main character: an original chubby cartoon astronaut with an oversized round white helmet with a clear visor, coral backpack and a small antenna, ${SCENES[scene]}.`,
    `Personality shown through acting and props: ${cues.join('; ')}.`,
    'Composition: the character sits in the middle third of the image. Keep the top quarter and the bottom third calm and dark, with only sky or ground and small stars, because text will be placed there.',
    'No text, letters, numbers, logos, watermarks, borders or frames. No existing characters or brands, no real people.',
  ].join('\n')

  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_BASE_URL || 'https://agrcodes.com',
      'X-OpenRouter-Title': 'agrcodes',
    },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      aspect_ratio: '9:16',
      quality: 'medium',
      output_format: 'jpeg',
      output_compression: 82,
    }),
    signal: AbortSignal.timeout(170_000),
  })
  if (!response.ok) throw new Error(`OpenRouter respondió ${response.status}`)

  // La API entrega la imagen como URL temporal o en base64, según el proveedor.
  const image = (await response.json()).data?.[0]
  if (image?.b64_json) return {base64: image.b64_json, mediaType: image.media_type ?? 'image/jpeg'}
  if (!image?.url) throw new Error('OpenRouter no devolvió ninguna imagen')

  const file = await fetch(image.url, {signal: AbortSignal.timeout(20_000)})
  if (!file.ok) throw new Error(`No se pudo descargar la imagen generada (${file.status})`)
  return {
    base64: Buffer.from(await file.arrayBuffer()).toString('base64'),
    mediaType: file.headers.get('content-type') ?? 'image/jpeg',
  }
}
