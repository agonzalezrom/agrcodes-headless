import 'server-only'
import {createHmac, randomInt, timingSafeEqual} from 'node:crypto'

/**
 * Verificación de correo sin base de datos. Al pedir el código, el navegador recibe una cookie
 * firmada que no lo contiene; al escribirlo se recalcula la firma. Si coincide, otra cookie firmada
 * (el pase) permite crear ilustraciones. Ninguna guarda el correo: solo un hash con llave.
 */
export const CHALLENGE_COOKIE = 'agrcodes_test_challenge'
export const PASS_COOKIE = 'agrcodes_test_pass'
export const CHALLENGE_MINUTES = 10
const PASS_DAYS = 30

/** Las cookies solo viajan a las rutas del test. */
export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/api/tests/personality',
  maxAge,
})
export const CHALLENGE_MAX_AGE = CHALLENGE_MINUTES * 60
export const PASS_MAX_AGE = PASS_DAYS * 86_400

export const isEmailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM)

/** Llave derivada del secreto de Resend: evita pedir una variable más y separa cada uso. */
function sign(purpose: string, value: string): string {
  return createHmac('sha256', process.env.RESEND_API_KEY!).update(`agrcodes:${purpose}:${value}`).digest('base64url')
}

function matches(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const email = raw.trim().toLowerCase()
  return email.length <= 254 && /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(email) ? email : null
}

export function createChallenge(email: string): {code: string; challenge: string} {
  const code = String(randomInt(1_000_000)).padStart(6, '0')
  const expires = Date.now() + CHALLENGE_MAX_AGE * 1000
  return {code, challenge: `${expires}.${sign('challenge', `${expires}:${email}:${code}`)}`}
}

export function checkChallenge(challenge: string | undefined, email: string, code: unknown): boolean {
  const [expires, signature] = challenge?.split('.') ?? []
  if (!signature || typeof code !== 'string' || !/^\d{6}$/.test(code) || Number(expires) < Date.now()) return false
  return matches(signature, sign('challenge', `${expires}:${email}:${code}`))
}

export function createPass(email: string): string {
  const value = `${Date.now() + PASS_MAX_AGE * 1000}.${sign('email', email)}`
  return `${value}.${sign('pass', value)}`
}

export function checkPass(pass: string | undefined): boolean {
  const [expires, email, signature] = pass?.split('.') ?? []
  if (!signature || Number(expires) < Date.now()) return false
  return matches(signature, sign('pass', `${expires}.${email}`))
}

/**
 * El mensaje no incluye el nombre que escribió la persona: cualquiera puede pedir un código para un
 * correo ajeno y no debe poder mandarle texto propio desde este dominio.
 */
export async function sendCode(email: string, code: string): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      from: process.env.RESEND_FROM,
      to: [email],
      subject: `${code} es tu código de agrcodes`,
      text: `Tu código para crear tu flyer es ${code}\n\nVence en ${CHALLENGE_MINUTES} minutos. Si no lo pediste, ignora este correo.\n\nagrcodes.com`,
      html: `<div style="background:#0b1020;color:#f3e9c6;font-family:Helvetica,Arial,sans-serif;padding:40px 24px;text-align:center">
<p style="margin:0 0 20px;font-size:16px">Tu código para crear tu flyer</p>
<p style="margin:0 0 20px;font-size:40px;font-weight:700;letter-spacing:8px;color:#ffd866">${code}</p>
<p style="margin:0;font-size:14px;color:#c9c2a8">Vence en ${CHALLENGE_MINUTES} minutos. Si no lo pediste, ignora este correo.</p>
</div>`,
    }),
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error(`Resend respondió ${response.status}`)
}

/** Alta en el mismo newsletter del blog; solo se llama si la persona marcó la casilla. */
export async function subscribe(email: string): Promise<void> {
  const url = process.env.NEXT_PUBLIC_WORDPRESS_URL
  const key = process.env.NEXT_PUBLIC_NEWSLETTER_CLIENT_KEY
  const secret = process.env.NEXT_PUBLIC_NEWSLETTER_SECRET_KEY
  if (!url || !key || !secret) return

  const response = await fetch(
    `${url}/wp-json/newsletter/v2/subscribers?${new URLSearchParams({client_key: key, client_secret: secret})}`,
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email}),
      signal: AbortSignal.timeout(10_000),
    },
  )
  if (!response.ok) throw new Error(`El newsletter respondió ${response.status}`)
}
