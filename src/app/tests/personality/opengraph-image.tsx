import {OG_SIZE, skyImage} from '@/components/personality/og-sky'

export const alt = 'Test de personalidad: dibuja tu constelación'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
    return skyImage({
        percentiles: [38, 72, 88, 55, 24],
        eyebrow: 'Test de personalidad',
        title: 'Dibuja tu constelación',
        footer: 'agrcodes.com/tests/personality',
    })
}
