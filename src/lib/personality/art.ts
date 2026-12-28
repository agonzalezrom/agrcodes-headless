import 'server-only'
import {cacheLife} from 'next/cache'
import type {Character} from './characters'
import {findCharacter} from './characters'
import {isEmailEnabled} from './email'

/**
 * Ilustración del flyer con GPT Image 2.6 Sunburst, de OpenAI, vía OpenRouter. Es opcional: sin
 * OpenRouter, reCAPTCHA y Resend configurados el test funciona igual y el diseño con IA no aparece.
 *
 * El modelo solo recibe el personaje y su «con algo de…»: ni nombre, ni correo, ni texto libre. Son
 * 10 × 8 = 80 ilustraciones posibles, cacheadas entre visitantes.
 */
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/images'
const MODEL = process.env.OPENROUTER_IMAGE_MODEL || 'openai/gpt-image-2.6-sunburst'

export const isArtEnabled = () =>
  isEmailEnabled() &&
  Boolean(process.env.OPENROUTER_API_KEY && process.env.RECAPTCHA_SECRET_KEY && process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY)

function promptFor(character: Character, twist: Character): string {
  return [
    'Full-bleed vertical cartoon illustration for a phone story.',
    'Style: original hand-drawn cartoon, thick clean dark-navy outlines, flat bold colors with one simple shadow tone, rounded playful shapes, expressive and humorous.',
    `Night scene. Palette: sky in ${character.palette.sky.join(', ')}, accents in ${character.palette.accent}, cream and coral.`,
    `Main character: an original, invented adult cartoon person with an androgynous look and a big expressive head: ${character.art.scene}.`,
    `Subtle secondary detail: ${twist.art.twist}.`,
    'Composition: the character fills the middle third of the image. Keep the top quarter and the bottom third calm and dark, with only sky or ground and small stars, because text will be placed there.',
    'No text, letters, numbers, logos, watermarks, borders or frames. Do not depict or resemble any real person, existing character or brand.',
  ].join('\n')
}

/** Los identificadores llegan ya validados por la ruta. */
export async function getArt(characterSlug: string, twistSlug: string): Promise<{base64: string; mediaType: string}> {
  'use cache: remote'
  cacheLife('max')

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
      prompt: promptFor(findCharacter(characterSlug)!, findCharacter(twistSlug)!),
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
