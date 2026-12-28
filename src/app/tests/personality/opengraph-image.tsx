import {OG_SIZE, skyImage} from '@/components/personality/og-sky'

export const alt = 'Test de personalidad: ¿qué personaje eres?'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
    return skyImage({
        percentiles: [38, 72, 88, 55, 24],
        eyebrow: 'Test de personalidad',
        title: '¿Qué personaje eres?',
        subtitle: 'Diez personajes, diez famosos y 60 preguntas sin opción neutral',
        footer: 'agrcodes.com/tests/personality',
    })
}
