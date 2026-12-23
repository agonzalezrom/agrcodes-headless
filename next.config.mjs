/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cache Components (PPR + "use cache") y Partial Prefetching (Next 16.3).
  // Las view transitions ya no necesitan flag: en 16.3 funcionan por defecto en el App Router
  // (`experimental.viewTransition` pasó a ser una clave inválida).
  cacheComponents: true,
  partialPrefetching: true,
  // Perfiles de caché que replican los intervalos ISR anteriores (`export const revalidate`).
  // `stale` ≥ 300s para que el contenido cacheado entre en el App Shell que se prefetchea;
  // sin `expire` explícito hereda el del perfil `default` (nunca), es decir, stale-while-revalidate
  // indefinido como en ISR.
  cacheLife: {
    posts: {stale: 300, revalidate: 300},
    post: {stale: 300, revalidate: 60},
    slugs: {stale: 300, revalidate: 3600},
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  // La paginación vive en `/page/[page]` para que `/` (página 1) sea 100 % estática.
  // Las URLs antiguas `/?page=N` redirigen (Next reenvía la query; ninguna ruta la lee) y
  // `/page/1` es siempre `/`.
  async redirects() {
    return [
      {source: '/page/1', destination: '/', permanent: true},
      {
        source: '/',
        has: [{type: 'query', key: 'page', value: '(?<page>\\d+)'}],
        destination: '/page/:page',
        permanent: true,
      },
    ]
  },
  images: {
    unoptimized: false,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'agrcodes.poplycloud.com',
      },
      // WordPress anterior: se puede quitar cuando producción ya lea del dominio nuevo.
      {
        protocol: 'https',
        hostname: 'poply.org',
      },
      {
        protocol: 'https',
        hostname: 'www.gravatar.com',
      },
      {
        protocol: 'https',
        hostname: '*.gravatar.com',
      },
    ],
  },
}

export default nextConfig
