'use client'

import {useEffect, useState} from 'react'
import Link from 'next/link'
import {Comparison} from './comparison'
import {StarChart} from './star-chart'
import {Section} from './ui'
import {ITEM_ORDER, SHORT_LENGTH} from '@/lib/personality/items'
import {profileFromMeans, traitMeans, type Profile} from '@/lib/personality/score'
import {TEST_PATH} from '@/lib/personality/share'
import {loadTest, rememberFriend} from '@/lib/personality/storage'

interface VisitorComparisonProps {
    id: string
    profile: Profile
    name: string
}

/**
 * Guarda en este navegador el resultado que se está viendo y, si el visitante ya hizo el test, lo
 * compara al momento. Si no, lo invita: al terminar encontrará aquí a esta persona.
 */
export function VisitorComparison({id, profile, name}: VisitorComparisonProps) {
    const [own, setOwn] = useState<Profile | null>(null)

    useEffect(() => {
        const test = loadTest()
        const hasShort = ITEM_ORDER.slice(0, SHORT_LENGTH).every((item) => test.answers[item])
        const mode = ITEM_ORDER.every((item) => test.answers[item]) ? 'full' : 'short'
        const mine = hasShort && test.finished ? profileFromMeans(traitMeans(test.answers, mode), mode) : null
        setOwn(mine)

        // Abrir el enlace propio no te agrega como amistad de ti mismo.
        const isSelf = mine?.means.every((x, i) => Math.abs(x - profile.means[i]) < 0.01)
        if (!isSelf) rememberFriend(id)
    }, [id, profile])

    const who = name || 'esta persona'

    if (own) {
        return (
            <Section title={`Tú y ${who}`}>
                <div className="dark rounded-xl border border-border bg-background text-foreground px-2 sm:px-6 py-4 mb-6">
                    <StarChart
                        percentiles={own.percentiles}
                        overlay={profile.percentiles}
                        label={`Tu constelación junto a la de ${who}`}
                    />
                    <p className="px-2 pt-2 text-sm text-muted-foreground">Línea continua: tú. Punteada: {who}.</p>
                </div>
                <Comparison own={own} other={profile} name={who}/>
                <CallToAction label="Ver mi resultado completo"/>
            </Section>
        )
    }

    return (
        <Section title={`¿Qué tanto te pareces a ${who}?`}>
            <p className="text-muted-foreground max-w-[58ch]">
                Haz el test: son 60 preguntas, unos 6 minutos. Al terminar verás tu constelación encima de la suya.
            </p>
            <CallToAction label="Hacer el test"/>
        </Section>
    )
}

function CallToAction({label}: {label: string}) {
    return (
        <Link
            href={TEST_PATH}
            className="mt-6 inline-flex items-center justify-center min-h-12 rounded-lg bg-foreground text-background px-6 font-medium hover:opacity-85 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            {label}
        </Link>
    )
}
