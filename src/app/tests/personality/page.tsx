import type {Metadata} from 'next'
import Link from 'next/link'

import {PersonalityTest} from '@/components/personality/personality-test'
import {TestNav} from '@/components/personality/test-nav'
import {Eyebrow} from '@/components/personality/ui'
import {SiteFooter} from '@/components/site-footer'
import {isArtEnabled} from '@/lib/personality/art'
import {TEST_PATH} from '@/lib/personality/share'

const title = 'Test de personalidad'
const description = 'Sesenta preguntas sin opción neutral. Descubre cuál de diez personajes eres, con qué famoso lo compartes y qué tan rara es tu combinación.'

export const metadata: Metadata = {
    title,
    description,
    alternates: {canonical: TEST_PATH},
    openGraph: {type: 'website', locale: 'es_MX', siteName: 'agrcodes.com', url: TEST_PATH, title, description},
    twitter: {card: 'summary_large_image', creator: '@agonzalezrom', title, description},
}

export default function PersonalityTestPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <TestNav href="/" label="Blog"/>
            <main className="flex-1 mx-auto w-full max-w-[1080px] px-6 pt-10 md:pt-16 pb-16">
                <header className="mb-8 md:mb-10">
                    <Eyebrow className="mb-3">Test de personalidad</Eyebrow>
                    <h1 className="text-3xl md:text-5xl font-semibold tracking-tight leading-[1.1] mb-4 max-w-2xl text-balance">
                        ¿Qué personaje eres
                        <span className="text-muted-foreground"> y con qué famoso lo compartes?</span>
                    </h1>
                    <p className="text-base text-muted-foreground max-w-xl">
                        60 preguntas, unos 6 minutos y ninguna respuesta neutral. Para mayores de 18.{' '}
                        <Link href={`${TEST_PATH}/ciencia`} className="text-foreground underline underline-offset-3">
                            En qué se basa
                        </Link>
                    </p>
                </header>
                <PersonalityTest artEnabled={isArtEnabled()}/>
            </main>
            <SiteFooter/>
        </div>
    )
}
