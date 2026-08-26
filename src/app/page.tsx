import {Suspense, ViewTransition} from "react"
import {ThemeToggle} from "@/components/theme-toggle"
import {CommandPalette, type SearchablePost} from "@/components/command-palette"
import {PostsList} from "@/components/posts-list"
import {PostsListSkeleton} from "@/components/posts-list-skeleton"
import {SiteFooter} from "@/components/site-footer"
import {getPosts} from "@/lib/wordpress"

interface HomeProps {
    searchParams: Promise<{ page?: string }>
}

const POSTS_PER_PAGE = 12

export default async function Home({searchParams}: HomeProps) {
    // Datos cacheados (`use cache`): forman parte del shell estático que se prefetchea desde
    // cualquier página. Solo se serializan los campos que la paleta usa: `content` (HTML completo)
    // multiplicaba el tamaño del payload RSC del shell.
    const allPosts = await getPosts(1, 100)
    const searchablePosts: SearchablePost[] = allPosts.map(({id, slug, title, excerpt, date, plainTextContent}) => ({
        id, slug, title, excerpt, date, plainTextContent,
    }))

    return (
        <div className="min-h-screen flex flex-col">
            <ViewTransition name="persistent-nav" share="persistent-nav" default="none">
                <header className="sticky top-0 z-30 backdrop-blur-md bg-background/70 border-b border-border/60">
                    <div className="mx-auto max-w-5xl px-6 py-3 flex items-center justify-between gap-4">
                        <a href="/" className="font-mono text-sm tracking-tight text-foreground">
                            agrcodes
                        </a>
                        <div className="flex items-center gap-2">
                            <div className="w-full max-w-xs">
                                <CommandPalette posts={searchablePosts}/>
                            </div>
                            <ThemeToggle/>
                        </div>
                    </div>
                </header>
            </ViewTransition>

            <main className="flex-1">
                <section className="mx-auto max-w-5xl px-6 pt-14 md:pt-20 pb-8">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground mb-3">
                        Alejandro González Romero
                    </p>
                    <h1 className="text-3xl md:text-5xl font-semibold tracking-tight leading-[1.1] mb-4 max-w-2xl">
                        Reflexiones, software y ciencia ficción
                        <span className="text-muted-foreground"> en un mismo universo.</span>
                    </h1>
                    <p className="text-base text-muted-foreground max-w-xl">
                        Notas que escribo cuando algo me obsesiona lo suficiente.
                    </p>
                </section>

                <section className="mx-auto max-w-5xl px-6 pb-16">
                    {/* `searchParams` (URL data) se resuelve dentro del boundary: el resto de la página
                        queda en el App Shell y el listado se prefetchea por enlace (`prefetch={true}`). */}
                    <Suspense fallback={<PostsListSkeleton/>}>
                        <PostsList searchParams={searchParams} postsPerPage={POSTS_PER_PAGE}/>
                    </Suspense>
                </section>
            </main>

            <SiteFooter/>
        </div>
    )
}
