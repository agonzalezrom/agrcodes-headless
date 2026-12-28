import {NextResponse} from 'next/server'
import {getArt, isArtEnabled} from '@/lib/personality/art'
import {ART_RECAPTCHA_ACTION, isArtScene} from '@/lib/personality/copy'

/** Generar la ilustración tarda alrededor de medio minuto, a veces más. */
export const maxDuration = 200

const RECAPTCHA_MIN_SCORE = 0.5

interface RouteContext {
  params: Promise<{scene: string; levels: string}>
}

/** Cada imagen nueva cuesta: el token se verifica aquí mismo y no se confía en el cliente. */
async function isHuman(token: string | null): Promise<boolean> {
  if (!token) return false
  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    body: new URLSearchParams({secret: process.env.RECAPTCHA_SECRET_KEY!, response: token}),
  })
  const data = await response.json()
  return data.success === true && data.action === ART_RECAPTCHA_ACTION && data.score >= RECAPTCHA_MIN_SCORE
}

/**
 * GET para que la CDN guarde cada ilustración: si ya existe, se sirve sin llegar a esta función ni
 * pagar otra. Solo las que faltan pasan por la verificación.
 */
export async function GET(request: Request, {params}: RouteContext) {
  const {scene, levels} = await params

  if (!isArtScene(scene) || !/^[bma]{5}$/.test(levels)) {
    return NextResponse.json({error: 'Escena o perfil inválido'}, {status: 400})
  }
  if (!isArtEnabled()) {
    return NextResponse.json({error: 'Ilustraciones con IA no configuradas'}, {status: 503})
  }

  try {
    if (!(await isHuman(request.headers.get('x-recaptcha-token')))) {
      return NextResponse.json({error: 'No se pudo verificar que eres humano'}, {status: 403})
    }
    const {base64, mediaType} = await getArt(scene, levels)
    return new NextResponse(Buffer.from(base64, 'base64'), {
      headers: {
        'Content-Type': mediaType,
        'Cache-Control': 'public, max-age=86400, s-maxage=31536000',
      },
    })
  } catch (error) {
    console.error('Error al generar la ilustración:', error)
    return NextResponse.json({error: 'No se pudo generar la ilustración'}, {status: 502})
  }
}
