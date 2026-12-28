<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# agrcodes — agent guide

A minimalist headless blog: WordPress as the CMS, Next.js 16.3 + React 19 on the front. The [README](README.md) covers features, setup and the design system; this file covers what an agent needs to change the code without breaking what already works.

---

## Ground rules

- **View transitions are finished work** — the `title-${slug}` / `meta-${slug}` `morph-glide` morphs, the `persistent-nav` share, the `nav-post` transition type and the CSS recipes in `globals.css` took real effort. Do not change `<ViewTransition>` props, their position in the JSX tree, or the `::view-transition-*` rules unless the task is explicitly about animation. Never add a layout-level `<ViewTransition>`.
- **A morph only plays when the destination renders in the same commit as the navigation** — that is why every link to a param-dependent page that takes part in a shared-element morph (post cards, prev/next, palette results, `/page/N` pagination) carries `prefetch={true}`. Keep it when touching those links; without it the navigation commits on the Suspense fallback and the pair never forms. Links to `/` need nothing: the index is fully static, so its App Shell already contains the list.
- **`/` must stay free of URL data** — no `searchParams`, no `params`, nothing request-bound. The moment it reads any of them the list becomes a streamed hole and direct loads show the skeleton until WordPress answers. Pagination lives at `/page/[page]` for exactly this reason.
- **Cache Components is on** (`cacheComponents` + `partialPrefetching` in `next.config.mjs`) — the rules that follow from it:
  - Route segment configs (`revalidate`, `dynamic`, `fetchCache`, `dynamicParams`) are not allowed. Cache lifetimes live in the `cacheLife` profiles of `next.config.mjs` (`posts` 5 min, `post` 1 min, `slugs` 1 h).
  - Data access goes through `src/lib/wordpress.ts`: every fetcher is a `use cache` function with an explicit `cacheLife(...)` and `cacheTag(...)`. Cached functions throw on failure so errors are never cached; the exported wrappers catch and return the old fallbacks (`[]`, `0`, `null`).
  - URL data (`params`, `searchParams`) is awaited **inside** a `<Suspense>` boundary, never at the top of a page — see `PostContent` in `src/app/posts/[slug]/page.tsx` and `PaginatedPosts` in `src/app/page/[page]/page.tsx`. That keeps every route's App Shell URL-independent.
  - No `new Date()`, `Date.now()`, `Math.random()` in server code that prerenders. Read the time inside a `use cache` scope, behind `await connection()` (see `src/app/feed.xml/route.ts`), or in a Client Component.
  - `generateStaticParams` must return at least one param; an unreachable WordPress at build time fails the build.
- **`experimental.viewTransition` is an invalid key in 16.3** — view transitions work in the App Router with no configuration. Do not re-add it.
- **Check the bundled docs first** — `node_modules/next/dist/docs/` matches the installed version. Start with `01-app/01-getting-started/08-caching.md`, `01-app/02-guides/view-transitions.md` and `01-app/02-guides/adopting-partial-prefetching.md`.

---

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server (Turbopack). Load every route you touched and read the overlay: instant-navigation insights only show up there and in the dev log |
| `pnpm build` | Production build. Also validates prerendering — the fastest way to catch a Cache Components violation |
| `pnpm start` | Serve the production build (prefetching is disabled in dev, so test navigations here) |
| `pnpm typecheck` | `tsc --noEmit` — must stay clean |
| `pnpm lint` | ESLint + typecheck. ESLint currently fails to start because `typescript-eslint` does not support TypeScript 7 yet; rely on `typecheck` until it does |

`.env.local` needs `NEXT_PUBLIC_WORDPRESS_URL` for the build to prerender real posts; see `.env.local.example`.

---

## Conventions

- **TypeScript, no semicolons.** Match the indentation of the file you are in (4 spaces in `app/` pages and `components/`, 2 spaces in route handlers and `lib/utils.ts`).
- **Server Components by default.** Add `'use client'` only for hooks, browser APIs or DOM enhancements (`code-block.tsx`, `post-math.tsx`, `reading-progress.tsx`). Client components that must run after the post content is mounted live inside the same Suspense boundary as the content.
- **Language** — code identifiers in English; comments, commit-facing docs and UI copy in Spanish (es-MX). Dates format with `es-MX`.
- **Styling** — Tailwind v4 utilities plus the CSS variables in `src/app/globals.css`. No inline colors; mono metadata uses Geist Mono, uppercase, wide tracking.
- **Props to Client Components are payload** — the `/` App Shell is prefetched from every page. Pass the minimum (`SearchablePost` for the command palette, never the full `Post` with its HTML `content`).
- **Dependencies** — add nothing without a reason that the README could explain in one line. `.npmrc` sandboxes installs.

---

## Where things live

```
src/app/page.tsx                 # Home: HomeShell + page 1 of PostsList, fully static (no URL data)
src/app/page/[page]/page.tsx     # Index pages 2..N: params behind Suspense; /page/1 redirects to /
src/components/home-shell.tsx    # Index header (palette + theme), hero, footer; POSTS_PER_PAGE
src/app/posts/[slug]/page.tsx    # Post: nav in the shell, PostContent behind Suspense + PostSkeleton
src/app/tests/personality/       # Test, shared results (params behind Suspense) and /ciencia
src/lib/personality/             # Items, norms, scoring, share links, flyers. Never reorder ITEMS: saved tests index into it
src/app/feed.xml/route.ts        # RSS, request-time via connection()
src/app/sitemap.ts               # Prerendered from getPostsMeta() (real WordPress dates)
src/components/posts-list.tsx    # Grid by year, PostCard with the morph-participating <Link prefetch>
src/components/command-palette.tsx  # ⌘K search; results are <Link prefetch> so ↵ and click are instant
src/lib/wordpress.ts             # use cache fetchers + CACHE_TAGS + getAdjacentPosts
src/lib/utils.ts                 # slugify, decodeEntities, extractAndInjectHeadings, processWordPressContent
src/app/globals.css              # Tokens, prose, code blocks, every view-transition recipe
```

---

## Verifying a change

- **Any change** — `pnpm typecheck` and `pnpm build`, then load the affected routes in `pnpm dev` and confirm the overlay shows no new insight or error.
- **Routing, caching or prefetching changes** — build, `pnpm start`, and compare navigations before and after. The reliable way is a browser probe that wraps `document.startViewTransition` and records `transition.types`, the elements carrying an inline `view-transition-name` / `view-transition-class`, and `document.getAnimations()` for `::view-transition-*` pseudo-elements at `ready`. Index → post must list `title-<slug>` and `meta-<slug>` with `morph-glide` and the root `vt-opacity` keyframe; post → index must not land on `[data-slot="skeleton"]`.
- **Data changes** — the WordPress REST API is public; `curl "$NEXT_PUBLIC_WORDPRESS_URL/wp-json/wp/v2/posts?per_page=1"` shows the shape and `X-WP-Total`.

---

## Git

- Conventional prefixes in English: `feat:`, `fix:`, `docs:`, `chore:`. Subject in the imperative, body explains the why.
- Branch from `main`, open a PR against `main`. Keep unrelated work-in-progress (e.g. course pages) out of feature PRs.
