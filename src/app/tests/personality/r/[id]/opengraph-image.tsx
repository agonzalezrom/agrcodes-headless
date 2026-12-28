import {OG_SIZE, skyImage} from '@/components/personality/og-sky'
import {formatPercent} from '@/lib/personality/copy'
import {decodeResult} from '@/lib/personality/share'

export const alt = 'Constelación de personalidad'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({params}: {params: Promise<{id: string}>}) {
    const result = decodeResult(decodeURIComponent((await params).id))
    if (!result) return new Response('No encontrado', {status: 404})

    const {profile, name} = result
    return skyImage({
        percentiles: profile.percentiles,
        eyebrow: `Solo ${formatPercent(profile.frequency)} de los adultos comparte esta combinación`,
        title: name ? `El cielo de ${name}` : 'Este es mi cielo',
        footer: '¿Qué tanto se parece al tuyo? agrcodes.com/tests/personality',
    })
}
