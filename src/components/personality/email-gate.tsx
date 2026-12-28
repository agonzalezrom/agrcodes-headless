'use client'

import {useState} from 'react'
import {useGoogleReCaptcha} from 'react-google-recaptcha-v3'
import {Button} from './ui'
import {EMAIL_RECAPTCHA_ACTION} from '@/lib/personality/copy'
import {cleanName, NAME_MAX_LENGTH} from '@/lib/personality/share'

const HAS_NEWSLETTER = Boolean(process.env.NEXT_PUBLIC_NEWSLETTER_CLIENT_KEY)

const inputClass =
    'w-full min-h-11 rounded-lg border border-border bg-background px-3 text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

interface EmailGateProps {
    name: string
    onNameChange: (name: string) => void
    onVerified: () => void
}

/** Nombre y correo verificado con un código de seis dígitos, antes de crear la ilustración con IA. */
export function EmailGate({name, onNameChange, onVerified}: EmailGateProps) {
    const [email, setEmail] = useState('')
    const [code, setCode] = useState('')
    const [newsletter, setNewsletter] = useState(false)
    const [step, setStep] = useState<'email' | 'code'>('email')
    const [busy, setBusy] = useState(false)
    const [message, setMessage] = useState('')
    const {executeRecaptcha} = useGoogleReCaptcha()

    const post = async (path: 'send' | 'verify', body: Record<string, unknown>) => {
        if (!executeRecaptcha) throw new Error('reCAPTCHA no disponible')
        const token = await executeRecaptcha(EMAIL_RECAPTCHA_ACTION)
        return fetch(`/api/tests/personality/email/${path}`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({...body, token}),
        })
    }

    const send = async () => {
        setBusy(true)
        setMessage('')
        try {
            const response = await post('send', {email})
            if (response.status === 400) {
                setMessage('Revisa el correo: parece incompleto.')
                return
            }
            if (!response.ok) throw new Error(String(response.status))
            setCode('')
            setStep('code')
        } catch {
            setMessage('No se pudo enviar el código. Intenta de nuevo en un momento.')
        } finally {
            setBusy(false)
        }
    }

    const verify = async () => {
        setBusy(true)
        setMessage('')
        try {
            const response = await post('verify', {email, code, newsletter})
            if (response.status === 401) {
                setMessage('Ese código no coincide o ya venció.')
                return
            }
            if (!response.ok) throw new Error(String(response.status))
            onVerified()
        } catch {
            setMessage('No se pudo verificar. Intenta de nuevo en un momento.')
        } finally {
            setBusy(false)
        }
    }

    if (step === 'code') {
        return (
            <form
                className="space-y-4"
                onSubmit={(e) => {
                    e.preventDefault()
                    void verify()
                }}
            >
                <label className="block text-sm">
                    <span className="block mb-1.5">Escribe el código que mandamos a <strong className="break-all">{email.trim()}</strong></span>
                    <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        autoFocus
                        maxLength={6}
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                        className={`${inputClass} text-center text-2xl font-semibold tracking-[0.4em] tabular-nums min-h-14`}
                    />
                </label>
                <Button type="submit" variant="solid" className="w-full" disabled={busy || code.length !== 6}>
                    {busy ? 'Verificando…' : 'Verificar'}
                </Button>
                <p className="text-sm" aria-live="polite">{message}</p>
                <div className="flex flex-wrap gap-x-5 text-sm text-muted-foreground">
                    <button type="button" disabled={busy} onClick={() => void send()} className="min-h-11 underline underline-offset-3 hover:text-foreground">
                        Mandar otro código
                    </button>
                    <button type="button" disabled={busy} onClick={() => setStep('email')} className="min-h-11 underline underline-offset-3 hover:text-foreground">
                        Cambiar correo
                    </button>
                </div>
            </form>
        )
    }

    return (
        <form
            className="space-y-4"
            onSubmit={(e) => {
                e.preventDefault()
                void send()
            }}
        >
            <label className="block text-sm">
                <span className="block mb-1.5">Tu nombre, como quieres verlo en el flyer</span>
                <input
                    type="text"
                    required
                    value={name}
                    maxLength={NAME_MAX_LENGTH}
                    autoComplete="given-name"
                    onChange={(e) => onNameChange(cleanName(e.target.value))}
                    className={inputClass}
                />
            </label>
            <label className="block text-sm">
                <span className="block mb-1.5">Tu correo</span>
                <input
                    type="email"
                    required
                    value={email}
                    maxLength={254}
                    autoComplete="email"
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                />
            </label>
            {HAS_NEWSLETTER && (
                <label className="flex items-start gap-3 text-sm min-h-11 py-2">
                    <input
                        type="checkbox"
                        checked={newsletter}
                        onChange={(e) => setNewsletter(e.target.checked)}
                        className="mt-0.5 size-5 shrink-0 accent-foreground"
                    />
                    <span>También quiero recibir los posts nuevos de agrcodes.</span>
                </label>
            )}
            <Button type="submit" variant="solid" className="w-full" disabled={busy || !name.trim() || !email.trim()}>
                {busy ? 'Enviando…' : 'Mandarme el código'}
            </Button>
            <p className="text-sm" aria-live="polite">{message}</p>
            <p className="text-sm text-muted-foreground">
                Usamos tu correo solo para mandarte el código y no lo guardamos
                {HAS_NEWSLETTER ? ', a menos que marques la casilla' : ''}. No aparece en el flyer ni en el enlace.
            </p>
        </form>
    )
}
