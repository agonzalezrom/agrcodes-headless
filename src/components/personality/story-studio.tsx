'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import {useGoogleReCaptcha} from 'react-google-recaptcha-v3'
import {Button, Section} from './ui'
import {ART_RECAPTCHA_ACTION, ART_SCENES, traitLevels, type ArtScene} from '@/lib/personality/copy'
import {drawFlyer, FLYER_HEIGHT, FLYER_STYLES, FLYER_WIDTH, type FlyerData, type FlyerStyle} from '@/lib/personality/flyer'
import {cleanName, NAME_MAX_LENGTH, resultId, TEST_PATH} from '@/lib/personality/share'
import type {Profile} from '@/lib/personality/score'
import {cn} from '@/lib/utils'

const SITE = (process.env.NEXT_PUBLIC_BASE_URL || 'https://agrcodes.com').replace(/^https?:\/\//, '').replace(/\/$/, '')
const THUMB_SCALE = 0.2
const ART_STYLE = {id: 'ia', name: 'Con IA', about: 'Una caricatura hecha por IA según tu perfil. Elige la escena.'} as const

interface StoryStudioProps {
    profile: Profile
    phrase: string
    name: string
    onNameChange: (name: string) => void
    /** La ilustración con IA solo aparece si el sitio tiene configurados OpenRouter y reCAPTCHA. */
    artEnabled: boolean
}

export function StoryStudio({profile, phrase, name, onNameChange, artEnabled}: StoryStudioProps) {
    const [style, setStyle] = useState<FlyerStyle>('constelacion')
    const [status, setStatus] = useState('')
    const [scene, setScene] = useState<ArtScene>('luna')
    const [art, setArt] = useState<Partial<Record<ArtScene, ImageBitmap>>>({})
    const [artStatus, setArtStatus] = useState<'idle' | 'loading' | 'error'>('idle')
    const {executeRecaptcha} = useGoogleReCaptcha()
    const styles = artEnabled ? [...FLYER_STYLES, ART_STYLE] : FLYER_STYLES
    const current = styles.find((s) => s.id === style)!
    const needsArt = style === 'ia' && !art[scene]
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const thumbRefs = useRef<Partial<Record<FlyerStyle, HTMLCanvasElement | null>>>({})
    // El archivo se prepara antes del toque: iOS solo deja abrir la hoja de compartir si
    // `navigator.share` corre de inmediato dentro del gesto.
    const fileRef = useRef<File | null>(null)

    const cleaned = cleanName(name).trim()
    const path = `${TEST_PATH}/r/${resultId(profile.means, profile.mode, cleaned)}`
    const data = useMemo<Omit<FlyerData, 'fonts'>>(
        () => ({profile, name: cleaned, phrase, url: `${SITE}${TEST_PATH}`, art: art[scene]}),
        [profile, cleaned, phrase, art, scene],
    )

    useEffect(() => {
        let cancelled = false
        fileRef.current = null

        const render = async () => {
            const root = getComputedStyle(document.documentElement)
            const fonts = {
                sans: root.getPropertyValue('--font-geist-sans') || 'sans-serif',
                mono: root.getPropertyValue('--font-geist-mono') || 'monospace',
            }
            await Promise.all([
                document.fonts.load(`800 40px ${fonts.sans}`),
                document.fonts.load(`600 40px ${fonts.mono}`),
            ]).catch(() => undefined)
            const canvas = canvasRef.current
            const context = canvas?.getContext('2d')
            if (cancelled || !canvas || !context) return

            drawFlyer(context, style, {...data, fonts})
            ;[...FLYER_STYLES, ART_STYLE].forEach(({id}) => {
                const thumb = thumbRefs.current[id]?.getContext('2d')
                if (!thumb) return
                thumb.setTransform(THUMB_SCALE, 0, 0, THUMB_SCALE, 0, 0)
                drawFlyer(thumb, id, {...data, fonts})
            })
            canvas.toBlob((blob) => {
                if (blob && !cancelled) fileRef.current = new File([blob], `agrcodes-${style}.png`, {type: 'image/png'})
            }, 'image/png')
        }

        const timer = setTimeout(() => void render(), 120)
        return () => {
            cancelled = true
            clearTimeout(timer)
        }
    }, [style, data])

    const createArt = async () => {
        setArtStatus('loading')
        try {
            if (!executeRecaptcha) throw new Error('reCAPTCHA no disponible')
            const token = await executeRecaptcha(ART_RECAPTCHA_ACTION)
            const response = await fetch(`/api/tests/personality/art/${scene}/${traitLevels(profile.percentiles)}`, {
                headers: {'X-Recaptcha-Token': token},
            })
            if (!response.ok) throw new Error(String(response.status))
            const bitmap = await createImageBitmap(await response.blob())
            setArt((all) => ({...all, [scene]: bitmap}))
            setArtStatus('idle')
        } catch {
            setArtStatus('error')
        }
    }

    const link = () => `${window.location.origin}${path}`

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(link())
            return true
        } catch {
            return false
        }
    }

    const download = () => {
        const file = fileRef.current
        if (!file) return
        const url = URL.createObjectURL(file)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = file.name
        anchor.click()
        setTimeout(() => URL.revokeObjectURL(url), 10_000)
    }

    const shareToInstagram = async () => {
        const file = fileRef.current
        if (!file) return
        const copied = copyLink()
        // Instagram no ofrece un enlace web para publicar historias: en el teléfono se llega con la
        // hoja de compartir del sistema, y en escritorio se descarga la imagen.
        if (navigator.canShare?.({files: [file]})) {
            try {
                await navigator.share({files: [file]})
            } catch (error) {
                if (error instanceof DOMException && error.name === 'AbortError') return
                download()
            }
        } else {
            download()
        }
        setStatus(
            (await copied)
                ? 'Tu enlace ya está copiado: en la historia agrega el sticker «Enlace» y pégalo.'
                : 'En la historia agrega el sticker «Enlace» y pega el enlace de abajo.',
        )
    }

    return (
        <Section title="Llévatelo a tu historia">
            <div className="grid gap-8 md:grid-cols-[minmax(0,300px)_1fr] md:items-start">
                <canvas
                    ref={canvasRef}
                    width={FLYER_WIDTH}
                    height={FLYER_HEIGHT}
                    role="img"
                    aria-label={`Vista previa del flyer ${current.name}`}
                    className="dark w-full max-w-[300px] mx-auto h-auto rounded-xl border border-border bg-background"
                />
                <div className="space-y-6">
                    <div role="radiogroup" aria-label="Diseño del flyer" className={cn('grid gap-2 sm:gap-3', artEnabled ? 'grid-cols-4' : 'grid-cols-3')}>
                        {styles.map(({id, name: label}) => (
                            <button
                                key={id}
                                type="button"
                                role="radio"
                                aria-checked={id === style}
                                onClick={() => setStyle(id)}
                                className={cn(
                                    'rounded-lg border p-1 pb-1.5 sm:p-2 text-[11px] sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                    id === style ? 'border-foreground text-foreground' : 'border-border text-muted-foreground hover:text-foreground',
                                )}
                            >
                                <canvas
                                    ref={(element) => {
                                        thumbRefs.current[id] = element
                                    }}
                                    width={FLYER_WIDTH * THUMB_SCALE}
                                    height={FLYER_HEIGHT * THUMB_SCALE}
                                    aria-hidden="true"
                                    className="w-full h-auto rounded-md mb-1.5"
                                />
                                {label}
                            </button>
                        ))}
                    </div>
                    <p className="text-sm text-muted-foreground">{current.about}</p>
                    {style === 'ia' && (
                        <div className="space-y-4 rounded-xl border border-border p-4">
                            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Escena">
                                {ART_SCENES.map(({id, name: label}) => (
                                    <Button
                                        key={id}
                                        role="radio"
                                        aria-checked={id === scene}
                                        variant={id === scene ? 'solid' : 'outline'}
                                        disabled={artStatus === 'loading'}
                                        onClick={() => setScene(id)}
                                    >
                                        {label}
                                    </Button>
                                ))}
                            </div>
                            {needsArt && (
                                <Button variant="solid" className="w-full" disabled={artStatus === 'loading'} onClick={() => void createArt()}>
                                    {artStatus === 'loading' ? 'Dibujando tu universo…' : 'Crear mi caricatura'}
                                </Button>
                            )}
                            <p className="text-sm text-muted-foreground" aria-live="polite">
                                {artStatus === 'loading' && 'Suele tardar entre 30 segundos y un minuto. Puedes seguir leyendo tu resultado.'}
                                {artStatus === 'error' && 'No se pudo dibujar. Intenta de nuevo o usa otro diseño.'}
                                {artStatus === 'idle' && 'La IA recibe si cada rasgo es bajo, medio o alto, y la escena. Nunca tu nombre ni tus respuestas.'}
                            </p>
                        </div>
                    )}
                    <label className="block text-sm">
                        <span className="block mb-1.5">Tu nombre en el flyer y en el enlace (opcional)</span>
                        <input
                            type="text"
                            value={name}
                            maxLength={NAME_MAX_LENGTH}
                            autoComplete="given-name"
                            onChange={(e) => onNameChange(cleanName(e.target.value))}
                            className="w-full min-h-11 rounded-lg border border-border bg-background px-3 text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </label>
                    <div className="flex flex-wrap gap-3">
                        <Button variant="solid" disabled={needsArt} onClick={() => void shareToInstagram()}>Compartir en Instagram</Button>
                        <Button disabled={needsArt} onClick={download}>Descargar</Button>
                        <Button
                            onClick={async () => setStatus((await copyLink()) ? 'Enlace copiado.' : 'No se pudo copiar; usa el enlace de abajo.')}
                        >
                            Copiar enlace
                        </Button>
                        <Button
                            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Este es mi cielo. ¿Qué tanto se parece al tuyo? ${link()}`)}`, '_blank', 'noopener')}
                        >
                            WhatsApp
                        </Button>
                    </div>
                    <p className="text-sm" aria-live="polite">{status}</p>
                    <p className="text-sm text-muted-foreground">
                        Quien abra tu enlace verá tus cinco percentiles{cleaned ? ` y el nombre ${cleaned}` : ''}, y podrá
                        compararse contigo. El resultado va dentro del enlace; no se guarda en ningún servidor.{' '}
                        <a href={path} className="underline underline-offset-3 text-foreground">Ver cómo se ve</a>
                    </p>
                </div>
            </div>
        </Section>
    )
}
