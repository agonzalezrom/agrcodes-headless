import {Skeleton} from '@/components/skeleton'

const LINE_WIDTHS = ['w-full', 'w-11/12', 'w-full', 'w-4/5', 'w-full', 'w-10/12', 'w-full', 'w-3/5']

/**
 * Fallback del post mientras llega el contenido (solo visible cuando el destino no estaba
 * prefetcheado, p. ej. la primera visita a un post publicado después del último deploy).
 * Replica la columna de lectura para que el shell no salte al resolverse.
 */
export function PostSkeleton() {
    return (
        <div className="mx-auto max-w-[680px]" aria-hidden="true">
            <div className="mb-12 md:mb-16">
                <Skeleton className="h-3 w-24 mb-5"/>
                <Skeleton className="h-9 md:h-11 w-11/12 mb-3"/>
                <Skeleton className="h-9 md:h-11 w-2/3 mb-6"/>
                <Skeleton className="h-3 w-56"/>
            </div>
            <div className="space-y-3">
                {LINE_WIDTHS.map((width, i) => (
                    <Skeleton key={i} className={`h-4 ${width}`}/>
                ))}
            </div>
        </div>
    )
}
