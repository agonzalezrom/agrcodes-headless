import {Suspense} from 'react'
import type {Metadata} from 'next'
import {notFound} from 'next/navigation'

import {ProfileView} from '@/components/personality/profile-view'
import {TestNav} from '@/components/personality/test-nav'
import {Eyebrow} from '@/components/personality/ui'
import {VisitorComparison} from '@/components/personality/visitor-comparison'
import {SiteFooter} from '@/components/site-footer'
import {Skeleton} from '@/components/skeleton'
import {formatPercent, standoutPhrase} from '@/lib/personality/copy'
import {decodeResult, TEST_PATH} from '@/lib/personality/share'

interface ResultPageProps {
    params: Promise<{ id: string }>
}

export async function generateMetadata({params}: ResultPageProps): Promise<Metadata> {
    const result = decodeResult(decodeURIComponent((await params).id))
    if (!result) return {title: 'Resultado no encontrado'}

    const title = result.name ? `El cielo de ${result.name}` : 'Una constelación de personalidad'
    const description = `Solo ${formatPercent(result.profile.frequency)} de los adultos comparte esta combinación. ¿Qué tanto se parece a la tuya?`
    return {
        title,
        description,
        // Los resultados son de personas: se comparten por enlace, no por buscadores.
        robots: {index: false, follow: true},
        alternates: {canonical: TEST_PATH},
        openGraph: {type: 'website', locale: 'es_MX', siteName: 'agrcodes.com', title, description},
        twitter: {card: 'summary_large_image', creator: '@agonzalezrom', title, description},
    }
}

export default function ResultPage({params}: ResultPageProps) {
    return (
        <div className="min-h-screen flex flex-col">
            <TestNav href={TEST_PATH} label="Hacer el test"/>
            <main className="flex-1 mx-auto w-full max-w-[1080px] px-6 pt-10 md:pt-16 pb-16">
                {/* El resultado viene en la URL, así que se resuelve dentro del boundary. */}
                <Suspense fallback={<Skeleton className="h-[480px] w-full"/>}>
                    <SharedResult params={params}/>
                </Suspense>
            </main>
            <SiteFooter newsletter={false}/>
        </div>
    )
}

async function SharedResult({params}: ResultPageProps) {
    const id = decodeURIComponent((await params).id)
    const result = decodeResult(id)
    if (!result) notFound()

    const {profile, name} = result
    return (
        <>
            <header className="mb-8">
                <Eyebrow className="mb-3">{name ? 'El cielo de' : 'Constelación compartida'}</Eyebrow>
                <h1 className="text-3xl md:text-5xl font-semibold tracking-tight leading-[1.1] mb-4 break-words">
                    {name || 'Alguien te mostró su cielo'}
                </h1>
                <p className="text-lg text-muted-foreground max-w-xl">«{standoutPhrase(profile.percentiles)}»</p>
            </header>
            <ProfileView profile={profile} of={name}/>
            <VisitorComparison id={id} profile={profile} name={name}/>
        </>
    )
}
