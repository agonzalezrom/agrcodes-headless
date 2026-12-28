import {NextResponse, type NextRequest} from 'next/server'
import {getArt, isArtEnabled} from '@/lib/personality/art'
import {canCombine, findCharacter} from '@/lib/personality/characters'
import {ART_RECAPTCHA_ACTION} from '@/lib/personality/copy'
import {checkPass, PASS_COOKIE} from '@/lib/personality/email'
import {isHuman} from '@/lib/personality/human'

/** Generar la ilustración tarda alrededor de medio minuto, a veces más. */
export const maxDuration = 200

interface RouteContext {
  params: Promise<{character: string; twist: string}>
}

/** Solo para correos verificados. La imagen se reutiliza entre personas con el mismo personaje. */
export async function GET(request: NextRequest, {params}: RouteContext) {
  const {character: characterSlug, twist: twistSlug} = await params
  const character = findCharacter(characterSlug)
  const twist = findCharacter(twistSlug)

  if (!character || !twist || !canCombine(character, twist)) {
    return NextResponse.json({error: 'Personaje inválido'}, {status: 400})
  }
  if (!isArtEnabled()) {
    return NextResponse.json({error: 'Ilustraciones con IA no configuradas'}, {status: 503})
  }
  if (!checkPass(request.cookies.get(PASS_COOKIE)?.value)) {
    return NextResponse.json({error: 'Verifica tu correo primero'}, {status: 401})
  }

  try {
    if (!(await isHuman(request.headers.get('x-recaptcha-token'), ART_RECAPTCHA_ACTION))) {
      return NextResponse.json({error: 'No se pudo verificar que eres humano'}, {status: 403})
    }
    const {base64, mediaType} = await getArt(character.slug, twist.slug)
    return new NextResponse(Buffer.from(base64, 'base64'), {
      headers: {'Content-Type': mediaType, 'Cache-Control': 'private, max-age=86400'},
    })
  } catch (error) {
    console.error('Error al generar la ilustración:', error)
    return NextResponse.json({error: 'No se pudo generar la ilustración'}, {status: 502})
  }
}
