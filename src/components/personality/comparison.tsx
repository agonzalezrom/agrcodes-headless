import {TRAITS} from '@/lib/personality/copy'
import {similarity, type Profile} from '@/lib/personality/score'

/** Resumen del parecido entre dos perfiles. `own` es quien lee. */
export function Comparison({own, other, name}: {own: Profile; other: Profile; name: string}) {
    const score = Math.round(similarity(own, other))
    const gaps = TRAITS.map((trait, i) => ({trait, gap: other.percentiles[i] - own.percentiles[i]}))
        .sort((a, b) => Math.abs(a.gap) - Math.abs(b.gap))
    const closest = gaps[0]
    const farthest = gaps[gaps.length - 1]

    return (
        <div className="grid gap-2 sm:grid-cols-[auto_1fr] sm:gap-8 sm:items-center">
            <p className="text-5xl font-semibold tracking-tight tabular-nums">{score}</p>
            <p className="leading-relaxed max-w-[54ch]">
                Se parecen más que {score} de cada 100 parejas al azar. Coinciden sobre todo en{' '}
                <strong className="font-semibold">{closest.trait.name.toLowerCase()}</strong> y se separan en{' '}
                <strong className="font-semibold">{farthest.trait.name.toLowerCase()}</strong>, donde {name} puntúa{' '}
                {Math.abs(Math.round(farthest.gap))} puntos {farthest.gap > 0 ? 'más alto' : 'más bajo'} que tú.
            </p>
        </div>
    )
}
