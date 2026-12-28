import {ITEMS, ITEM_ORDER, SHORT_LENGTH} from '@/lib/personality/items'
import {TRAIT_KEYS, type Answers} from '@/lib/personality/score'
import {clusterStars, starPath} from '@/lib/personality/sky'

const WIDTH = 640
const HEIGHT = 190

interface AnswerSkyProps {
    answers: Answers
    extended: boolean
    current: number
}

/**
 * Cada respuesta enciende una estrella en el cúmulo de su rasgo y la une con la anterior. Brilla más
 * cuanto más tajante es la respuesta; no revela hacia qué lado va, para no sesgar las siguientes.
 */
export function AnswerSky({answers, extended, current}: AnswerSkyProps) {
    const items = ITEM_ORDER.slice(0, extended ? ITEM_ORDER.length : SHORT_LENGTH)
    const clusters = clusterStars(items.length / TRAIT_KEYS.length, WIDTH, HEIGHT)

    return (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full h-auto" aria-hidden="true">
            {TRAIT_KEYS.map((key, trait) => {
                const stars = items
                    .filter((item) => ITEMS[item].facet[0] === key)
                    .map((item, i) => ({item, ...clusters[trait][i]}))
                const lit = stars.filter(({item}) => answers[item])

                return (
                    <g key={key}>
                        <polyline
                            points={lit.map(({x, y}) => `${x},${y}`).join(' ')}
                            className="fill-none stroke-star/45"
                            strokeWidth={1}
                        />
                        {stars.map(({item, x, y}) => {
                            const answer = answers[item]
                            if (!answer) return <circle key={item} cx={x} cy={y} r={1.6} className="fill-star/30"/>
                            const strength = Math.abs(answer - 3.5)
                            return (
                                <path
                                    key={item}
                                    d={starPath(x, y, 4 + strength * 2.6)}
                                    className="fill-star motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500"
                                />
                            )
                        })}
                        {stars.map(({item, x, y}) =>
                            item === current && !answers[item] ? (
                                <circle key={item} cx={x} cy={y} r={6} className="fill-none stroke-star/70 motion-safe:animate-pulse"/>
                            ) : null,
                        )}
                    </g>
                )
            })}
        </svg>
    )
}
