import { MetadataRoute } from 'next'
import { getPostsMeta } from '@/lib/wordpress'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://agrcodes.com'

  // Datos cacheados (`use cache`): el sitemap se prerenderiza y se revalida con ellos.
  // Se usan las fechas reales de WordPress en lugar de `new Date()` (hora actual), que
  // no puede leerse durante el prerender.
  const posts = await getPostsMeta()

  const postUrls = posts.map((post) => ({
    url: `${baseUrl}/posts/${post.slug}`,
    lastModified: new Date(post.modifiedISO ?? post.dateISO),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const latest = postUrls.reduce<Date | undefined>(
    (max, {lastModified}) => (!max || lastModified > max ? lastModified : max),
    undefined,
  )

  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      ...(latest ? {lastModified: latest} : {}),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {url: `${baseUrl}/tests/personality`, changeFrequency: 'monthly' as const, priority: 0.7},
    {url: `${baseUrl}/tests/personality/ciencia`, changeFrequency: 'yearly' as const, priority: 0.4},
  ]

  return [...staticUrls, ...postUrls]
}
