import {HomeShell, POSTS_PER_PAGE} from "@/components/home-shell"
import {PostsList} from "@/components/posts-list"

/**
 * Índice, página 1. No lee URL data (la paginación vive en `/page/[page]`), así que la página
 * entera —listado incluido— se prerenderiza y entra en el App Shell: sin skeleton en cargas
 * directas y navegación instantánea desde cualquier enlace a `/`.
 */
export default function Home() {
    return (
        <HomeShell>
            <PostsList currentPage={1} postsPerPage={POSTS_PER_PAGE}/>
        </HomeShell>
    )
}
