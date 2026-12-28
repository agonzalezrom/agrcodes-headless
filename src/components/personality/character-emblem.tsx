'use client'

import {useEffect, useRef} from 'react'
import type {Character} from '@/lib/personality/characters'
import {circle, emblem, shape} from '@/lib/personality/drawing'
import {cn} from '@/lib/utils'

const SIZE = 480

/** El mismo emblema del flyer, sobre el cielo del personaje. Es decorativo: el nombre va al lado. */
export function CharacterEmblem({character, className}: {character: Character; className?: string}) {
    const ref = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const ctx = ref.current?.getContext('2d')
        if (!ctx) return
        const {sky} = character.palette
        ctx.clearRect(0, 0, SIZE, SIZE)
        ctx.fillStyle = sky[0]
        ctx.fillRect(0, 0, SIZE, SIZE)
        shape(ctx, sky[1], () => circle(ctx, SIZE / 2, SIZE * 0.62, SIZE * 0.5), 0)
        shape(ctx, sky[2], () => circle(ctx, SIZE / 2, SIZE * 0.66, SIZE * 0.34), 0)
        emblem(ctx, character.slug, SIZE / 2, SIZE * 0.83, 0.98)
    }, [character])

    return <canvas ref={ref} width={SIZE} height={SIZE} aria-hidden="true" className={cn('rounded-xl', className)}/>
}
