import {TRAITS} from '@/lib/personality/copy'
import {starPath} from '@/lib/personality/sky'
import {cn} from '@/lib/utils'

const WIDTH = 600
const HEIGHT = 330
const TOP = 34
const PLOT = 262

const pointsFor = (percentiles: number[]) =>
    percentiles.map((p, i) => ({x: 60 + i * 120, y: TOP + (1 - p / 100) * PLOT}))

interface StarChartProps {
    percentiles: number[]
    /** Segunda constelación para comparar, en trazo punteado. */
    overlay?: number[]
    selected?: number
    onSelect?: (trait: number) => void
    label: string
}

/** El perfil como constelación: una estrella por rasgo, más arriba cuanto mayor el percentil. */
export function StarChart({percentiles, overlay, selected, onSelect, label}: StarChartProps) {
    const points = pointsFor(percentiles)
    const other = overlay ? pointsFor(overlay) : []
    const line = (list: {x: number; y: number}[]) => list.map(({x, y}) => `${x},${y}`).join(' ')

    return (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full h-auto" role="img" aria-label={label}>
            <line x1={0} x2={WIDTH} y1={TOP + PLOT / 2} y2={TOP + PLOT / 2} className="stroke-star/25" strokeDasharray="2 7"/>
            {overlay && (
                <polyline points={line(other)} className="fill-none stroke-star/60" strokeWidth={1.5} strokeDasharray="5 6"/>
            )}
            <polyline points={line(points)} className="fill-none stroke-star/80" strokeWidth={1.75}/>
            {other.map(({x, y}, i) => (
                <circle key={i} cx={x} cy={y} r={6} className="fill-background stroke-star" strokeWidth={1.75}/>
            ))}
            {points.map(({x, y}, i) => (
                <g key={i} onClick={() => onSelect?.(i)} className={cn(onSelect && 'cursor-pointer')}>
                    <rect x={x - 60} y={0} width={120} height={HEIGHT} className="fill-transparent"/>
                    {selected === i && <circle cx={x} cy={y} r={27} className="fill-star/10 stroke-star/50"/>}
                    <path d={starPath(x, y, selected === i ? 22 : 17)} className="fill-star transition-all"/>
                    <circle cx={x} cy={y} r={5} className="fill-star"/>
                    <title>{`${TRAITS[i].name}: percentil ${Math.round(percentiles[i])}`}</title>
                </g>
            ))}
        </svg>
    )
}
