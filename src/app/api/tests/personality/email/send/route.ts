import {NextResponse} from 'next/server'
import {isArtEnabled} from '@/lib/personality/art'
import {EMAIL_RECAPTCHA_ACTION} from '@/lib/personality/copy'
import {CHALLENGE_COOKIE, CHALLENGE_MAX_AGE, cookieOptions, createChallenge, normalizeEmail, sendCode} from '@/lib/personality/email'
import {isHuman} from '@/lib/personality/human'

export async function POST(request: Request) {
  if (!isArtEnabled()) {
    return NextResponse.json({error: 'Verificación no configurada'}, {status: 503})
  }

  try {
    const body = await request.json()
    const email = normalizeEmail(body.email)
    if (!email) return NextResponse.json({error: 'Correo inválido'}, {status: 400})
    if (!(await isHuman(body.token, EMAIL_RECAPTCHA_ACTION))) {
      return NextResponse.json({error: 'No se pudo verificar que eres humano'}, {status: 403})
    }

    const {code, challenge} = createChallenge(email)
    await sendCode(email, code)
    const response = NextResponse.json({sent: true})
    response.cookies.set(CHALLENGE_COOKIE, challenge, cookieOptions(CHALLENGE_MAX_AGE))
    return response
  } catch (error) {
    console.error('Error al enviar el código:', error instanceof Error ? error.message : 'desconocido')
    return NextResponse.json({error: 'No se pudo enviar el código'}, {status: 502})
  }
}
