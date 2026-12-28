'use client'

import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import Link from 'next/link'
import {AnswerSky} from './answer-sky'
import {CharacterCard} from './character-card'
import {Comparison} from './comparison'
import {ProfileView} from './profile-view'
import {StoryStudio} from './story-studio'
import {Bar, Button, Eyebrow, Section} from './ui'
import {matchCharacter} from '@/lib/personality/characters'
import {ANSWERS, FACETS, TRAITS} from '@/lib/personality/copy'
import {ITEM_ORDER, ITEMS, SHORT_LENGTH} from '@/lib/personality/items'
import {facetPercentiles, longestRun, profileFromMeans, traitMeans, type Answer, type Group} from '@/lib/personality/score'
import {decodeResult, encodeMeans, TEST_PATH} from '@/lib/personality/share'
import {EMPTY_TEST, forgetFriend, loadFriends, loadTest, saveTest, type StoredTest} from '@/lib/personality/storage'
import {cn} from '@/lib/utils'

const GROUPS: {id: Group; label: string}[] = [
    {id: 'all', label: 'Todos los adultos'},
    {id: 'women', label: 'Mujeres'},
    {id: 'men', label: 'Hombres'},
    {id: '18-24', label: '18 a 24 años'},
    {id: '25-34', label: '25 a 34 años'},
    {id: '35-49', label: '35 a 49 años'},
    {id: '50+', label: '50 años o más'},
]

/** Anchos de las seis opciones: el reloj de arena marca el punto medio que no existe. */
const OPTION_WIDTHS = ['w-full', 'w-[86%]', 'w-[72%]', 'w-[72%] mt-4', 'w-[86%]', 'w-full']

const MILESTONES: Record<number, string> = {
    12: 'Primeras doce estrellas.',
    30: 'Mitad del cielo.',
    48: 'Se empieza a ver la figura.',
    59: 'Falta una estrella.',
}

/** Debajo de 2 s por pregunta es señal de no estar leyendo (Huang et al., 2012; Bowling et al., 2023). */
const MIN_MS_PER_ITEM = 2000
const SUSPICIOUS_RUN = 9

export function PersonalityTest({artEnabled}: {artEnabled: boolean}) {
    const [test, setTest] = useState<StoredTest>(EMPTY_TEST)
    const [ready, setReady] = useState(false)
    const topRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        setTest(loadTest())
        setReady(true)
    }, [])

    useEffect(() => {
        if (ready) saveTest(test)
    }, [ready, test])

    const update = useCallback((patch: Partial<StoredTest>) => setTest((current) => ({...current, ...patch})), [])
    const scrollToTop = useCallback(() => topRef.current?.scrollIntoView({block: 'start'}), [])

    const total = test.extended ? ITEM_ORDER.length : SHORT_LENGTH
    const complete = ITEM_ORDER.slice(0, total).every((item) => test.answers[item])
    const reveal = test.finished && ITEM_ORDER.slice(0, SHORT_LENGTH).every((item) => test.answers[item])

    return (
        <div ref={topRef} className="scroll-mt-20">
            {reveal ? (
                <OwnResult test={test} update={update} artEnabled={artEnabled} onLeave={scrollToTop}/>
            ) : complete && test.guess === null ? (
                <Guess
                    onGuess={(guess) => {
                        update({guess, finished: true})
                        scrollToTop()
                    }}
                />
            ) : (
                <Quiz test={test} total={total} setTest={setTest} onStart={scrollToTop}/>
            )}
        </div>
    )
}

/* ---------- Cuestionario ---------- */

interface QuizProps {
    test: StoredTest
    total: number
    setTest: React.Dispatch<React.SetStateAction<StoredTest>>
    /** Con la primera respuesta el cuestionario sube, para que quepa completo en el teléfono. */
    onStart: () => void
}

function Quiz({test, total, setTest, onStart}: QuizProps) {
    const item = ITEM_ORDER[test.index]
    const startedAt = useRef(0)
    const locked = useRef(false)
    const [picked, setPicked] = useState<Answer | null>(null)
    const answered = ITEM_ORDER.slice(0, total).filter((i) => test.answers[i]).length

    useEffect(() => {
        startedAt.current = performance.now()
        locked.current = false
        setPicked(null)
    }, [item])

    const answer = useCallback((value: Answer) => {
        if (locked.current) return
        locked.current = true
        setPicked(value)
        const spent = Math.min(performance.now() - startedAt.current, 60_000)
        if (answered === 0) onStart()

        setTimeout(() => {
            setTest((current) => {
                const answers = {...current.answers, [item]: value}
                const pending = ITEM_ORDER.slice(0, total).findIndex((i) => !answers[i])
                const isLast = current.index === total - 1
                return {
                    ...current,
                    answers,
                    elapsed: current.elapsed + spent,
                    index: isLast ? (pending === -1 ? current.index : pending) : current.index + 1,
                    // Con la apuesta ya hecha (ampliación o revisión) se vuelve directo al resultado.
                    finished: isLast && pending === -1 && current.guess !== null,
                }
            })
            locked.current = false
        }, 160)
    }, [answered, item, onStart, setTest, total])

    const back = useCallback(
        () => setTest((current) => ({...current, index: Math.max(0, current.index - 1)})),
        [setTest],
    )

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement
            if (e.metaKey || e.ctrlKey || e.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
            if (e.key >= '1' && e.key <= '6') answer(Number(e.key) as Answer)
            else if (e.key === 'ArrowLeft') back()
        }
        document.addEventListener('keydown', handler)
        return () => document.removeEventListener('keydown', handler)
    }, [answer, back])

    const current = picked ?? test.answers[item]

    return (
        <section aria-label="Cuestionario" className="mx-auto max-w-2xl">
            <div className="dark rounded-xl border border-border bg-background text-foreground overflow-hidden">
                <AnswerSky answers={test.answers} extended={test.extended} current={item}/>
                <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-2.5 text-sm text-muted-foreground tabular-nums">
                    <span>{MILESTONES[answered] ?? 'Cada respuesta enciende una estrella.'}</span>
                    <span className="shrink-0">{test.index + 1} de {total}</span>
                </div>
            </div>

            <p aria-live="polite" className="min-h-[7rem] grid place-items-center text-center text-balance text-2xl md:text-3xl font-semibold tracking-tight leading-snug py-6">
                {ITEMS[item].text}.
            </p>

            <div role="group" aria-label="Qué tan cierto es para ti" className="flex flex-col items-center gap-2">
                {ANSWERS.map((label, i) => (
                    <button
                        key={label}
                        type="button"
                        aria-pressed={current === i + 1}
                        onClick={() => answer((i + 1) as Answer)}
                        className={cn(
                            OPTION_WIDTHS[i],
                            'min-h-12 rounded-lg border px-3 text-base font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            current === i + 1
                                ? 'border-foreground bg-foreground text-background'
                                : 'border-border hover:border-foreground/40 active:bg-muted',
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
                <Button onClick={back} disabled={test.index === 0}>Anterior</Button>
                <span className="text-sm text-muted-foreground text-right">
                    Responde cómo eres casi siempre, no cómo te gustaría ser.
                </span>
            </div>
        </section>
    )
}

/* ---------- Apuesta antes del resultado ---------- */

function Guess({onGuess}: {onGuess: (trait: number) => void}) {
    return (
        <section className="mx-auto max-w-2xl motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
            <Eyebrow className="mb-3">Antes de ver tu personaje</Eyebrow>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight leading-tight mb-6">
                ¿Cuál crees que es tu rasgo más alto?
            </h2>
            <div className="grid gap-3">
                {TRAITS.map((trait, i) => (
                    <button
                        key={trait.name}
                        type="button"
                        onClick={() => onGuess(i)}
                        className="rounded-lg border border-border px-4 py-3 text-left transition-colors hover:border-foreground/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <span className="block font-medium">{trait.name}</span>
                        <span className="block text-sm text-muted-foreground">{trait.about}</span>
                    </button>
                ))}
            </div>
        </section>
    )
}

/* ---------- Resultado propio ---------- */

interface OwnResultProps {
    test: StoredTest
    update: (patch: Partial<StoredTest>) => void
    artEnabled: boolean
    onLeave: () => void
}

function OwnResult({test, update, artEnabled, onLeave}: OwnResultProps) {
    const [group, setGroup] = useState<Group>('all')
    const [friends, setFriends] = useState<string[]>(loadFriends)
    const [friendId, setFriendId] = useState<string | null>(friends[0] ?? null)
    const [confirming, setConfirming] = useState(false)

    const mode = ITEM_ORDER.every((item) => test.answers[item]) ? 'full' : 'short'
    // Se puntúa con las medias ya codificadas para que el enlace muestre exactamente lo mismo.
    const means = useMemo(
        () => decodeResult(encodeMeans(traitMeans(test.answers, mode), mode))!.profile.means,
        [test.answers, mode],
    )
    const profile = useMemo(() => profileFromMeans(means, mode), [means, mode])
    const match = useMemo(() => matchCharacter(profile.percentiles), [profile])
    const compared = useMemo(() => profileFromMeans(means, mode, group), [means, mode, group])
    const facets = useMemo(() => (mode === 'full' ? facetPercentiles(test.answers, group) : null), [test.answers, mode, group])
    const friend = friendId ? decodeResult(friendId) : null
    const friendName = friend?.name || 'esta persona'

    const highest = profile.percentiles.indexOf(Math.max(...profile.percentiles))
    // Dos puntos de percentil no distinguen un rasgo de otro: cuenta como acierto.
    const guessedRight = test.guess !== null && profile.percentiles[highest] - profile.percentiles[test.guess] <= 2
    const run = longestRun(test.answers, mode)
    const rushed = test.elapsed / Object.keys(test.answers).length < MIN_MS_PER_ITEM

    return (
        <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-700">
            {(rushed || run >= SUSPICIOUS_RUN) && (
                <p className="mb-6 rounded-lg border border-border bg-muted px-4 py-3 text-sm">
                    Toma este resultado con reserva:{' '}
                    {rushed
                        ? 'contestaste en menos de 2 segundos por pregunta en promedio.'
                        : `diste la misma respuesta ${run} veces seguidas, algo que casi nadie hace.`}
                </p>
            )}
            <CharacterCard match={match} mode={mode} eyebrow="Tu personaje" heading="h2"/>
            {test.guess !== null && (
                <p className="text-muted-foreground mb-6 max-w-[62ch]">
                    {guessedRight
                        ? `Apostaste por ${TRAITS[test.guess].name.toLowerCase()} y acertaste: es de lo más alto en ti.`
                        : `Apostaste por ${TRAITS[test.guess].name.toLowerCase()} (percentil ${Math.round(profile.percentiles[test.guess])}), pero tu rasgo más alto es ${TRAITS[highest].name.toLowerCase()}.`}
                </p>
            )}

            <ProfileView
                profile={profile}
                compared={compared}
                overlay={friend ? {percentiles: profileFromMeans(friend.profile.means, friend.profile.mode, group).percentiles, label: friendName} : undefined}
                groupPicker={
                    <label className="text-sm">
                        <span className="block text-muted-foreground mb-1">Comparar con</span>
                        <select
                            value={group}
                            onChange={(e) => setGroup(e.target.value as Group)}
                            className="min-h-11 rounded-lg border border-border bg-background px-3 text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {GROUPS.map(({id, label}) => <option key={id} value={id}>{label}</option>)}
                        </select>
                    </label>
                }
            />

            <StoryStudio
                profile={profile}
                match={match}
                name={test.name}
                onNameChange={(name) => update({name})}
                artEnabled={artEnabled}
                verified={test.verified}
                onVerifiedChange={(verified) => update({verified})}
            />

            <Section title="Compárate">
                {friend ? (
                    <>
                        <div className="flex flex-wrap gap-2 mb-6" role="radiogroup" aria-label="Persona con quien te comparas">
                            {friends.map((id) => (
                                <Button
                                    key={id}
                                    role="radio"
                                    aria-checked={id === friendId}
                                    variant={id === friendId ? 'solid' : 'outline'}
                                    onClick={() => setFriendId(id)}
                                >
                                    {decodeResult(id)?.name || 'Sin nombre'}
                                </Button>
                            ))}
                        </div>
                        <Comparison own={profile} other={friend.profile} name={friendName}/>
                        <button
                            type="button"
                            className="mt-4 min-h-11 text-sm text-muted-foreground underline underline-offset-3 hover:text-foreground"
                            onClick={() => {
                                const rest = forgetFriend(friendId!)
                                setFriends(rest)
                                setFriendId(rest[0] ?? null)
                            }}
                        >
                            Quitar a {friendName}
                        </button>
                    </>
                ) : (
                    <p className="text-muted-foreground max-w-[62ch]">
                        Comparte tu enlace. Cuando alguien te mande el suyo y lo abras aquí, su constelación aparecerá
                        sobre la tuya con qué tanto se parecen.
                    </p>
                )}
            </Section>

            {facets ? (
                <Section title="Tus 30 facetas">
                    <div className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
                        {TRAITS.map((trait, t) => (
                            <div key={trait.name}>
                                <h3 className="font-semibold mb-3">{trait.name}</h3>
                                <ul className="space-y-2.5">
                                    {facets.slice(t * 6, t * 6 + 6).map((p, i) => (
                                        <li key={FACETS[t * 6 + i]} className="grid grid-cols-[1fr_32%_2rem] items-center gap-3 text-sm">
                                            <span>{FACETS[t * 6 + i]}</span>
                                            <Bar value={p} highlight={p >= 70 || p <= 30}/>
                                            <span className="text-right tabular-nums text-muted-foreground">{Math.round(p)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <p className="mt-5 text-sm text-muted-foreground max-w-[62ch]">
                        Percentiles aproximados. Cada faceta tiene solo 4 preguntas: son pistas, no medidas finas.
                    </p>
                </Section>
            ) : (
                <Section title="Afina tu cielo con 60 estrellas más">
                    <p className="text-muted-foreground max-w-[62ch] mb-5">
                        Reduce el margen de error y abre tus 30 facetas, como ansiedad, asertividad u orden. Conserva lo
                        que ya contestaste.
                    </p>
                    <Button
                        variant="solid"
                        onClick={() => {
                            const next = ITEM_ORDER.findIndex((item) => !test.answers[item])
                            update({extended: true, finished: false, index: next})
                            onLeave()
                        }}
                    >
                        Seguir con las otras 60
                    </Button>
                </Section>
            )}

            <div className="mt-16 flex flex-wrap items-center gap-3 border-t border-border pt-6">
                <Link href={`${TEST_PATH}/ciencia`} className="text-sm underline underline-offset-3 mr-auto min-h-11 inline-flex items-center">
                    En qué se basa este test y qué no puede decirte
                </Link>
                <Button
                    onClick={() => {
                        if (!confirming) {
                            setConfirming(true)
                            return
                        }
                        update({...EMPTY_TEST, name: test.name, verified: test.verified})
                        onLeave()
                    }}
                >
                    {confirming ? 'Toca otra vez para borrar todo' : 'Borrar y repetir'}
                </Button>
            </div>
        </div>
    )
}
