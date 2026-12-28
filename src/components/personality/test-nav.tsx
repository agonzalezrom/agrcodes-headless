import {ViewTransition} from 'react'
import Link from 'next/link'
import {ThemeToggle} from '@/components/theme-toggle'

interface TestNavProps {
    href: string
    label: string
}

/** Misma barra que los posts: comparte `persistent-nav` para que no parpadee al navegar. */
export function TestNav({href, label}: TestNavProps) {
    return (
        <ViewTransition name="persistent-nav" share="persistent-nav" default="none">
            <nav
                className="sticky top-0 z-30 backdrop-blur-md bg-background/70 border-b border-border/60"
                aria-label="Navegación principal"
            >
                <div className="mx-auto max-w-[1080px] px-6 py-3 flex items-center justify-between">
                    <Link
                        href={href}
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <span aria-hidden="true">←</span>
                        <span>{label}</span>
                    </Link>
                    <ThemeToggle/>
                </div>
            </nav>
        </ViewTransition>
    )
}
