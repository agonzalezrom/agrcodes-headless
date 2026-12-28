import {OG_SIZE, skyImage} from '@/components/personality/og-sky'
import {matchCharacter} from '@/lib/personality/characters'
import {decodeResult} from '@/lib/personality/share'

export const alt = 'Resultado del test de personalidad'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({params}: {params: Promise<{id: string}>}) {
    const result = decodeResult(decodeURIComponent((await params).id))
    if (!result) return new Response('No encontrado', {status: 404})

    const {profile, name} = result
    const {primary} = matchCharacter(profile.percentiles)
    return skyImage({
        percentiles: profile.percentiles,
        eyebrow: name ? `El personaje de ${name}` : 'Mi personaje',
        title: primary.name,
        subtitle: `De la misma madera que ${primary.famous}`,
        footer: '¿Cuál es el tuyo? agrcodes.com/tests/personality',
        sky: primary.palette.sky,
        accent: primary.palette.accent,
    })
}
