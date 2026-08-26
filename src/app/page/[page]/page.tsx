import {Suspense} from "react"
import type {Metadata} from "next"
import {notFound} from "next/navigation"

import {HomeShell, POSTS_PER_PAGE} from "@/components/home-shell"
import {PostsList} from "@/components/posts-list"
import {PostsListSkeleton} from "@/components/posts-list-skeleton"
import {getTotalPosts} from "@/lib/wordpress"

interface PageProps {
    params: Promise<{ page: string }>
}

/**
 * Páginas 2..N del índice. Con Cache Components `generateStaticParams` no puede devolver `[]`,
 * así que siempre se prerenderiza al menos `/page/2` (404 si aún no hay tantos posts).
 */
export async function generateStaticParams() {
    const totalPages = Math.max(2, Math.ceil((await getTotalPosts()) / POSTS_PER_PAGE))
    return Array.from({length: totalPages - 1}, (_, i) => ({page: String(i + 2)}))
}

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
    const {page} = await params
    return {
        title: `Página ${page}`,
        alternates: {canonical: `/page/${page}`},
    }
}

export default function PaginatedHome({params}: PageProps) {
    return (
        <HomeShell>
            {/* `params` (URL data) se resuelve dentro del boundary: el shell se comparte entre páginas
                y el listado llega con el prefetch por enlace (`prefetch={true}` en la paginación). */}
            <Suspense fallback={<PostsListSkeleton/>}>
                <PaginatedPosts params={params}/>
            </Suspense>
        </HomeShell>
    )
}

async function PaginatedPosts({params}: PageProps) {
    const {page} = await params
    const currentPage = Number(page)

    // `/page/1` redirige a `/` en next.config.mjs; aquí solo llegan páginas ≥ 2.
    if (!Number.isInteger(currentPage) || currentPage < 2) notFound()

    const totalPages = Math.ceil((await getTotalPosts()) / POSTS_PER_PAGE)
    if (currentPage > totalPages) notFound()

    return <PostsList currentPage={currentPage} postsPerPage={POSTS_PER_PAGE}/>
}
