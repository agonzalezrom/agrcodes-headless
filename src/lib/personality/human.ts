import 'server-only'

const MIN_SCORE = 0.5

/**
 * Verifica un token de reCAPTCHA v3 en el servidor. Cada token sirve una sola vez, así que también
 * frena los intentos repetidos de adivinar un código.
 */
export async function isHuman(token: unknown, action: string): Promise<boolean> {
  if (typeof token !== 'string' || !token || !process.env.RECAPTCHA_SECRET_KEY) return false
  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    body: new URLSearchParams({secret: process.env.RECAPTCHA_SECRET_KEY, response: token}),
  })
  const data = await response.json()
  return data.success === true && data.action === action && data.score >= MIN_SCORE
}
