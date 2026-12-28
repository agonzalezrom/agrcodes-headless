import {CharacterEmblem} from './character-emblem'
import {Eyebrow} from './ui'
import type {CharacterMatch} from '@/lib/personality/characters'
import {characterShare, type Mode} from '@/lib/personality/score'

interface CharacterCardProps {
    match: CharacterMatch
    mode: Mode
    eyebrow: string
    heading: 'h1' | 'h2'
}

export function CharacterCard({match: {primary, secondary, index}, mode, eyebrow, heading: Heading}: CharacterCardProps) {
    return (
        <div className="grid gap-6 sm:grid-cols-[minmax(0,260px)_1fr] sm:gap-10 sm:items-center mb-10">
            <CharacterEmblem character={primary} className="w-full max-w-[220px] sm:max-w-none h-auto"/>
            <div>
                <Eyebrow className="mb-3 break-words">{eyebrow}</Eyebrow>
                <Heading className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05]">{primary.name}</Heading>
                <p className="mt-2 text-lg text-muted-foreground">
                    con algo de {secondary.name.toLowerCase()} · {Math.round(characterShare(mode, index))} de cada 100 adultos
                </p>
                <p className="mt-5 text-xl md:text-2xl font-medium tracking-tight leading-snug text-balance">«{primary.phrase}»</p>
                <p className="mt-5 leading-relaxed max-w-[56ch]">
                    <strong className="font-semibold">De la misma madera que {primary.famous}.</strong> {primary.because}
                </p>
            </div>
        </div>
    )
}
