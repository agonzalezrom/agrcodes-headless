import {NextResponse, type NextRequest} from 'next/server'
import {isArtEnabled} from '@/lib/personality/art'
import {EMAIL_RECAPTCHA_ACTION} from '@/lib/personality/copy'
import {
  CHALLENGE_COOKIE, checkChallenge, cookieOptions, createPass, normalizeEmail, PASS_COOKIE, PASS_MAX_AGE, subscribe,
} from '@/lib/personality/email'
import {isHuman} from '@/lib/personality/human'

export async function POST(request: NextRequest) {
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
    if (!checkChallenge(request.cookies.get(CHALLENGE_COOKIE)?.value, email, body.code)) {
      return NextResponse.json({error: 'Código incorrecto o vencido'}, {status: 401})
    }

    if (body.newsletter === true) {
      // Un fallo del newsletter no debe impedir que la persona reciba su flyer.
      await subscribe(email).catch((error) => console.error('Error al suscribir:', error instanceof Error ? error.message : 'desconocido'))
    }

    const response = NextResponse.json({verified: true})
    response.cookies.set(PASS_COOKIE, createPass(email), cookieOptions(PASS_MAX_AGE))
    response.cookies.set(CHALLENGE_COOKIE, '', cookieOptions(0))
    return response
  } catch (error) {
    console.error('Error al verificar el código:', error instanceof Error ? error.message : 'desconocido')
    return NextResponse.json({error: 'No se pudo verificar el código'}, {status: 502})
  }
}
