/**
 * WordPress REST API Client
 *
 * Capa de datos cacheada con Cache Components: cada fetcher vive en un scope `use cache`
 * con un perfil `cacheLife` (definido en next.config.mjs, equivalente a los antiguos
 * `revalidate`) y etiquetas `cacheTag` para invalidación bajo demanda.
 *
 * Los fetchers cacheados lanzan en caso de error para que el fallo NO quede en caché;
 * los wrappers públicos capturan y devuelven el mismo fallback de siempre ([] / 0 / null).
 */

import {cacheLife, cacheTag} from 'next/cache'
import type {WordPressPost, Post, PostPreview} from '@/types/wordpress'
import {stripHtml, formatDate, processWordPressContent, extractAndInjectHeadings, decodeEntities} from '@/lib/utils'

const WORDPRESS_API_URL = process.env.NEXT_PUBLIC_WORDPRESS_URL
    ? `${process.env.NEXT_PUBLIC_WORDPRESS_URL}/wp-json/wp/v2`
    : 'https://your-wordpress-site.com/wp-json/wp/v2'

/**
 * Etiquetas de caché. `revalidateTag(CACHE_TAGS.posts, 'max')` desde un Route Handler
 * (p. ej. un webhook de WordPress) refresca todo el contenido; `CACHE_TAGS.post(slug)` un post.
 */
export const CACHE_TAGS = {
    posts: 'wp-posts',
    post: (slug: string) => `wp-post:${slug}`,
} as const

async function fetchWordPress(path: string): Promise<Response> {
    const response = await fetch(`${WORDPRESS_API_URL}${path}`)

    if (!response.ok) {
        throw new Error(`WordPress API error: ${response.status}`)
    }

    return response
}

async function fetchTotalPosts(): Promise<number> {
    'use cache'
    cacheLife('posts')
    cacheTag(CACHE_TAGS.posts)

    const response = await fetchWordPress('/posts?per_page=1&status=publish')
    const total = response.headers.get('X-WP-Total')
    return total ? parseInt(total, 10) : 0
}

export async function getTotalPosts(): Promise<number> {
    try {
        return await fetchTotalPosts()
    } catch {
        return 0
    }
}

async function fetchPosts(page: number, perPage: number): Promise<Post[]> {
    'use cache'
    cacheLife('posts')
    cacheTag(CACHE_TAGS.posts)

    const response = await fetchWordPress(`/posts?_embed&page=${page}&per_page=${perPage}&status=publish`)
    const posts: WordPressPost[] = await response.json()
    return posts.map(transformPost)
}

export async function getPosts(page: number = 1, perPage: number = 10): Promise<Post[]> {
    try {
        return await fetchPosts(page, perPage)
    } catch {
        return []
    }
}

async function fetchPostBySlug(slug: string): Promise<Post | null> {
    'use cache'
    cacheLife('post')
    cacheTag(CACHE_TAGS.posts, CACHE_TAGS.post(slug))

    const response = await fetchWordPress(`/posts?slug=${slug}&_embed`)
    const posts: WordPressPost[] = await response.json()
    if (posts.length === 0) return null

    return transformPost(posts[0])
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
    try {
        return await fetchPostBySlug(slug)
    } catch (error) {
        console.error('Error fetching post by slug:', error)
        return null
    }
}

async function fetchAllPostSlugs(): Promise<{ slug: string }[]> {
    'use cache'
    cacheLife('slugs')
    cacheTag(CACHE_TAGS.posts)

    const response = await fetchWordPress('/posts?per_page=100&_fields=slug&status=publish')
    const posts: { slug: string }[] = await response.json()
    return posts
}

export async function getAllPostSlugs(): Promise<{ slug: string }[]> {
    try {
        return await fetchAllPostSlugs()
    } catch {
        return []
    }
}

async function fetchPostsMeta(): Promise<PostPreview[]> {
    'use cache'
    cacheLife('posts')
    cacheTag(CACHE_TAGS.posts)

    const response = await fetchWordPress(
        '/posts?per_page=100&_fields=id,slug,title,date,modified&orderby=date&order=desc&status=publish'
    )
    const posts: Array<{
        id: number
        slug: string
        title: { rendered: string }
        date: string
        modified?: string
    }> = await response.json()

    return posts.map(p => ({
        id: p.id,
        slug: p.slug,
        title: decodeEntities(stripHtml(p.title.rendered)),
        dateISO: p.date,
        modifiedISO: p.modified,
    }))
}

/**
 * Lista mínima de posts ordenada por fecha (desc) — para neighbors, sitemap y agrupación.
 */
export async function getPostsMeta(): Promise<PostPreview[]> {
    try {
        return await fetchPostsMeta()
    } catch {
        return []
    }
}

/**
 * Devuelve los posts vecinos (anterior/siguiente cronológicamente).
 * "next" = más antiguo (siguiente al leer hacia atrás); "prev" = más reciente.
 * Renombrado de cara al usuario: previous = más reciente, next = más antiguo.
 * Convención de blog: navegando de un post al "siguiente" se va al más antiguo.
 */
export async function getAdjacentPosts(slug: string): Promise<{
    previous: PostPreview | null
    next: PostPreview | null
}> {
    const all = await getPostsMeta()
    const index = all.findIndex(p => p.slug === slug)
    if (index === -1) return {previous: null, next: null}

    return {
        previous: index > 0 ? all[index - 1] : null,
        next: index < all.length - 1 ? all[index + 1] : null,
    }
}

function transformPost(post: WordPressPost): Post {
    const author = post._embedded?.author?.[0]
    const featuredMedia = post._embedded?.['wp:featuredmedia']?.[0]
    const terms = post._embedded?.['wp:term']

    const aioseoData = (post as WordPressPost & { aioseo?: Record<string, unknown> }).aioseo || {}
    const aioseo = aioseoData as Record<string, unknown>

    const getString = (key: string, fallback: string = ''): string => {
        const value = aioseo[key]
        return typeof value === 'string' ? value : fallback
    }

    const ogImage = getString('og_image_url') || featuredMedia?.source_url
    const twitterImage = getString('twitter_image_url') || ogImage

    const processedContent = processWordPressContent(post.content.rendered)
    const {content: contentWithIds, headings} = extractAndInjectHeadings(processedContent)
    const plainTextContent = decodeEntities(stripHtml(contentWithIds))
    const title = decodeEntities(stripHtml(post.title.rendered))
    const excerpt = decodeEntities(stripHtml(post.excerpt.rendered))

    return {
        id: post.id,
        title,
        slug: post.slug,
        excerpt,
        content: contentWithIds,
        plainTextContent,
        date: formatDate(post.date),
        dateISO: post.date,
        modifiedISO: post.modified,
        headings,
        author: {
            name: decodeEntities(author?.name || 'Anonymous'),
            avatar: author?.avatar_urls?.['96'] || author?.avatar_urls?.['48'] || '/placeholder-avatar.jpg'
        },
        featuredImage: featuredMedia
            ? {
                url: featuredMedia.source_url,
                alt: featuredMedia.alt_text || title,
                width: featuredMedia.media_details?.width || 1200,
                height: featuredMedia.media_details?.height || 630
            }
            : undefined,
        categories: terms?.[0]?.map((term) => decodeEntities(term.name)) || [],
        tags: terms?.[1]?.map((term) => decodeEntities(term.name)) || [],
        seo: {
            title: getString('title') || title,
            description: getString('description') || excerpt,
            ogTitle: getString('og_title') || getString('title') || title,
            ogDescription: getString('og_description') || getString('description') || excerpt,
            ogImage,
            twitterTitle: getString('twitter_title') || getString('title') || title,
            twitterDescription: getString('twitter_description') || getString('description') || excerpt,
            twitterImage,
        }
    }
}
