import {cn} from '@/lib/utils'

type ButtonProps = React.ComponentProps<'button'> & {variant?: 'solid' | 'outline'}

export function Button({variant = 'outline', className, ...props}: ButtonProps) {
    return (
        <button
            type="button"
            className={cn(
                'inline-flex items-center justify-center gap-2 min-h-11 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 disabled:pointer-events-none',
                variant === 'solid'
                    ? 'border-foreground bg-foreground text-background hover:opacity-85'
                    : 'border-border text-foreground hover:border-foreground/30',
                className,
            )}
            {...props}
        />
    )
}

export function Eyebrow({className, ...props}: React.ComponentProps<'p'>) {
    return (
        <p
            className={cn('font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground', className)}
            {...props}
        />
    )
}

/** Sección del resultado con el mismo encabezado con línea que los años del índice. */
export function Section({title, children, className}: {title: string; children: React.ReactNode; className?: string}) {
    return (
        <section className={cn('mt-16', className)}>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight leading-tight mb-5">{title}</h2>
            {children}
        </section>
    )
}

/** `track` dibuja el 100 %; se quita cuando la barra solo compara valores entre sí. */
export function Bar({value, highlight, track = true}: {value: number; highlight?: boolean; track?: boolean}) {
    return (
        <span className={cn('block h-2 rounded-full overflow-hidden', track && 'bg-muted')}>
            <span
                className={cn('block h-full rounded-full', highlight ? 'bg-foreground' : 'bg-foreground/35')}
                style={{width: `${value}%`}}
            />
        </span>
    )
}
