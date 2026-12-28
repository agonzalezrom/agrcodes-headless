'use client'

import {useState} from 'react'
import {StarChart} from './star-chart'
import {Bar, Section} from './ui'
import {TRAITS, TYPES, formatPercent, standoutTrait} from '@/lib/personality/copy'
import {SAMPLE_SIZE, type Profile} from '@/lib/personality/score'
import {cn} from '@/lib/utils'

interface ProfileViewProps {
    profile: Profile
    /** Nombre de la persona si se está viendo el resultado de alguien más. */
    of?: string
    /** Percentiles recalculados frente a otro grupo; combinación y tipos no cambian. */
    compared?: Profile
    groupPicker?: React.ReactNode
    overlay?: {percentiles: number[]; label: string}
}

/** Constelación de los cinco rasgos, rareza y tipos. */
export function ProfileView({profile, of, compared = profile, groupPicker, overlay}: ProfileViewProps) {
    const [selected, setSelected] = useState(() => standoutTrait(profile.percentiles))
    const {percentiles, low, high} = compared
    const trait = TRAITS[selected]
    const p = percentiles[selected]
    const own = of === undefined

    return (
        <>
            <div className="dark rounded-xl border border-border bg-background text-foreground overflow-hidden">
                <div className="px-2 pt-4 sm:px-6">
                    <StarChart
                        percentiles={percentiles}
                        overlay={overlay?.percentiles}
                        selected={selected}
                        onSelect={setSelected}
                        label={`Constelación: ${TRAITS.map((t, i) => `${t.name} ${Math.round(percentiles[i])}`).join(', ')}`}
                    />
                </div>
                <div className="grid grid-cols-5 px-2 pb-3 sm:px-6" role="group" aria-label="Rasgos">
                    {TRAITS.map((t, i) => (
                        <button
                            key={t.name}
                            type="button"
                            aria-pressed={i === selected}
                            onClick={() => setSelected(i)}
                            className={cn(
                                'min-h-14 rounded-lg px-1 py-2 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                i === selected ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <span className="block text-lg font-semibold tabular-nums leading-tight">{Math.round(percentiles[i])}</span>
                            <span className="hidden sm:block text-xs">{t.name}</span>
                            <span className="sm:hidden block text-xs">{t.short}</span>
                        </button>
                    ))}
                </div>
                {overlay && (
                    <p className="border-t border-border px-4 sm:px-6 py-3 text-sm text-muted-foreground">
                        Línea continua: {own ? 'tú' : of || 'esta persona'}. Punteada: {overlay.label}.
                    </p>
                )}
                <div className="border-t border-border px-4 sm:px-6 py-5" aria-live="polite">
                    <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-lg font-semibold text-foreground">{trait.name}</h3>
                        <span className="text-sm text-muted-foreground tabular-nums">percentil {Math.round(p)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{trait.about}</p>
                    <div className="relative h-3 rounded-full bg-muted my-4">
                        <span
                            className="absolute inset-y-0 rounded-full bg-star/35"
                            style={{left: `${low[selected]}%`, right: `${100 - high[selected]}%`}}
                        />
                        <span className="absolute inset-y-0 left-1/2 w-px bg-foreground/50"/>
                        <span className="absolute -inset-y-1 w-1 -ml-0.5 rounded-full bg-star" style={{left: `${p}%`}}/>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground -mt-1 mb-4">
                        <span>{trait.low}</span>
                        <span>{trait.high}</span>
                    </div>
                    <p className="leading-relaxed">
                        {/* Los textos están en segunda persona; en el resultado de alguien más solo se nombra el polo. */}
                        {own
                            ? p <= 30 ? trait.lowText : p >= 70 ? trait.highText : trait.midText
                            : p <= 30 ? `Tira hacia: ${trait.low.toLowerCase()}.` : p >= 70 ? `Tira hacia: ${trait.high.toLowerCase()}.` : 'Cerca de la mitad: aquí manda más la situación que el rasgo.'}
                    </p>
                </div>
            </div>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <p className="text-sm text-muted-foreground max-w-[52ch]">
                    Toca una estrella para leer su rasgo. Percentil 70 significa puntuar más alto que 70 de cada 100
                    personas. La franja clara es el margen de error (±1 error estándar).
                </p>
                {groupPicker}
            </div>

            <dl className="mt-12 grid gap-8 sm:grid-cols-3">
                <Stat value={formatPercent(profile.frequency)}>
                    de los adultos comparte esta combinación: 1 de cada {Math.round(100 / profile.frequency)}. Es la
                    número {profile.rank} en frecuencia de 32.
                </Stat>
                <Stat value={profile.atypicality > 99 ? '<1 %' : `${Math.round(100 - profile.atypicality)} %`}>
                    de los adultos tiene un perfil más inusual que este, contando qué tan extremo es cada rasgo.
                </Stat>
                <Stat value={`${Math.round(profile.repeatability * 100)} %`}>
                    es la probabilidad estimada de obtener la misma combinación al repetir el test.{' '}
                    {profile.repeatability < 0.4
                        ? 'Es baja porque hay rasgos cerca de la mitad: mira las estrellas, no la etiqueta.'
                        : 'Es buena señal: pocos rasgos quedan cerca del corte.'}
                </Stat>
            </dl>

            <Section title={own ? 'Qué tipo se te parece más' : 'A qué tipo se parece más'}>
                <p className="leading-relaxed max-w-[62ch]">
                    <TypeVerdict profile={profile} own={own}/>
                </p>
                <ul className="mt-6 space-y-4 max-w-xl">
                    {profile.typeCloseness
                        .map((closeness, i) => ({closeness, i}))
                        .sort((a, b) => b.closeness - a.closeness)
                        .map(({closeness, i}) => (
                            <li key={TYPES[i].name}>
                                <div className="flex justify-between gap-4 text-sm mb-1.5">
                                    <span className="font-medium">{TYPES[i].name}</span>
                                    <span className="tabular-nums text-muted-foreground">{Math.round(closeness)}</span>
                                </div>
                                <Bar value={closeness} highlight={i === profile.nearestType}/>
                            </li>
                        ))}
                </ul>
                <p className="mt-4 text-sm text-muted-foreground max-w-[62ch]">
                    El número dice a cuántos de cada 100 adultos le gana en cercanía al centro de ese tipo. Referencia:{' '}
                    {SAMPLE_SIZE.toLocaleString('es-MX')} adultos.
                </p>
            </Section>
        </>
    )
}

function Stat({value, children}: {value: string; children: React.ReactNode}) {
    return (
        <div className="flex flex-col-reverse justify-end border-t border-border pt-4">
            <dt className="text-sm text-muted-foreground leading-relaxed mt-2">{children}</dt>
            <dd className="text-4xl font-semibold tracking-tight tabular-nums">{value}</dd>
        </div>
    )
}

/** Umbrales medidos en la muestra: 10 % de los adultos queda a menos de 1, y 34 % a menos de 1.5. */
function TypeVerdict({profile, own}: {profile: Profile; own: boolean}) {
    const name = <strong className="font-semibold">{TYPES[profile.nearestType].name}</strong>
    if (profile.nearestDistance < 1) {
        return <>{own ? 'Estás' : 'Está'} en la zona densa del tipo {name}. Solo 1 de cada 10 adultos cae tan cerca de algún centro.</>
    }
    if (profile.nearestDistance < 1.5) {
        return <>{own ? 'Te acercas' : 'Se acerca'} al tipo {name}, sin estar en su centro. Un tercio de los adultos queda a esta distancia o menos de algún tipo.</>
    }
    return <>No {own ? 'encajas' : 'encaja'} con claridad en ningún tipo. Es lo normal: le pasa a 2 de cada 3 adultos. El menos lejano es {name}.</>
}
