# Document Organizer — Module 1: Foundation

This is the first build module from Phase 2. It contains the project
scaffold, the design token system, the local-storage layer (Dexie/IndexedDB
+ repository pattern), and the core UI primitives everything else will be
built on.

## What's in this module

```
document-organizer/
├── package.json                  Full dependency list (Next.js, Dexie, RHF, Zod, Framer Motion...)
├── tailwind.config.ts            Design tokens wired into Tailwind (colors, fonts, shadows)
├── app/
│   ├── globals.css                The token system as CSS variables + accessibility defaults
│   └── layout.tsx                 Root layout, loads Fraunces / Inter / IBM Plex Mono
├── lib/
│   ├── types/document.ts          Core domain types (DocumentRecord, Category, Location...)
│   ├── constants/categories.ts    Default categories from the spec
│   ├── validation/document.schema.ts   Zod schema shared by the document form
│   └── db/
│       ├── schema.ts               Dexie database, versioned schema, seeds default categories
│       ├── documents.repo.ts       All document reads/writes go through here
│       └── categories.repo.ts      All category reads/writes go through here
└── components/
    ├── ui/                         button, card, badge, input primitives
    └── organizer/
        ├── location-tag.tsx        Signature component — folder-tag location breadcrumb
        └── document-card.tsx       Composes the primitives + LocationTag into a document card
```

## Design direction

Palette and type are built around the *actual subject* — a system for
remembering where physical paper lives — rather than generic "premium SaaS"
defaults:

- **Ink** `#16241F` · **Paper** `#F4F2EC` · **Sage** `#3F6D57` ·
  **Manila** `#E4D3A8` · **Ochre** `#B8763A` · **Line** `#DDD6C4`
- **Fraunces** (display) + **Inter** (body) + **IBM Plex Mono** (location
  codes, dates — evokes card-catalog indexing)
- Signature element: `LocationTag`, a die-cut folder-tag chip with a
  punch-hole notch, used everywhere a location appears

## Architectural decisions worth knowing about

- **Repository pattern**: components never call Dexie directly — only
  `lib/db/*.repo.ts` does. This is what lets encrypted backup, cloud sync,
  or multi-home support get added later without touching UI code.
- **Booleans aren't indexed** in the `documents` table (IndexedDB indexes
  booleans inconsistently across browsers) — favorites are filtered
  in-memory instead.
- **All DB access is client-only**, guarded via `getDB()` throwing if
  called during SSR — marketing pages stay statically generated, the app
  shell stays 100% client-rendered against IndexedDB.

## Module 2 — App Shell + Dashboard (added)

```
document-organizer/
├── app/
│   ├── page.tsx                    Temporary root redirect -> /dashboard (until marketing home exists)
│   └── (app)/
│       ├── layout.tsx               Wraps every app route in AppShell
│       └── dashboard/page.tsx       Stats, recent documents, category breakdown, quick actions
├── hooks/
│   ├── useDocuments.ts              Live-updating document list via Dexie liveQuery
│   └── useCategories.ts             Live-updating category list + lookup map
├── lib/icon-map.ts                  Resolves a category's stored icon name to a Lucide component
└── components/
    ├── layout/
    │   ├── sidebar.tsx               Desktop + mobile-drawer nav (reused in both)
    │   ├── header.tsx                Derives page title from route, "Add document" CTA
    │   └── app-shell.tsx             Composes Sidebar + Header + mobile off-canvas drawer
    ├── ui/empty-state.tsx           Reusable empty state (used on Dashboard, will reuse on Organizer/Search)
    └── organizer/
        ├── stat-card.tsx
        ├── category-breakdown.tsx
        └── quick-actions.tsx
```

`npm install && npm run dev` now resolves `/` -> `/dashboard` and renders a full page:
empty state on first run, or stats + recent documents + category breakdown once
documents exist. Sidebar links to `/organizer`, `/search`, `/favorites`,
`/settings` are wired but those pages don't exist yet — that's next.

### Notes
- Header title is derived from the current route (see `TITLES` map in
  `header.tsx`) rather than passed down as a prop, so the `(app)` layout
  stays a one-liner and every future page automatically gets a title.
- `Sidebar` takes a `className` prop instead of baking in responsive
  visibility, so the same component works both in the fixed desktop rail
  and inside the mobile drawer.

## Module 3 — Document Form + Organizer List (added)

```
document-organizer/
├── app/(app)/organizer/
│   ├── page.tsx                    List view with category + favorites filtering (synced to URL params)
│   └── new/page.tsx                Add-document page
├── components/
│   ├── ui/
│   │   ├── label.tsx, textarea.tsx, select.tsx, checkbox.tsx   Remaining form primitives
│   └── organizer/
│       ├── document-form.tsx        React Hook Form + Zod, handles create AND edit (via optional `existing` prop)
│       ├── location-picker.tsx      The Room/Cabinet/Shelf/Drawer/Container/Folder field group
│       ├── tag-input.tsx            Controlled chip-style tag entry
│       ├── photo-uploader.tsx       Optional folder/container photo — copy explicitly discourages photographing the document itself
│       └── filter-panel.tsx         Category chips + favorites toggle for the Organizer list
```

`/organizer/new` and `/organizer?category=...` (linked from the Dashboard's
category breakdown) are now both functional. Submitting the form routes to
`/organizer/[id]`, which doesn't exist yet — that 404 is expected until the
next module.

### Notes
- `DocumentForm` already accepts an `existing?: DocumentRecord` prop so the
  upcoming detail/edit page can reuse it directly instead of duplicating
  the form.
- `PhotoUploader` intentionally is not a path to uploading scans of the
  actual document — the label and helper copy both steer toward "photo of
  the folder," matching the product's privacy-first premise.
- `Select` is a styled native `<select>` rather than a Radix listbox, to
  keep the form fast and dependency-light; easy to swap later if richer
  option rendering is ever needed.

## Module 4 — Document Detail/Edit + Favorites (added)

```
document-organizer/
├── app/(app)/
│   ├── organizer/[id]/
│   │   ├── page.tsx                 View a document: full details, favorite toggle, edit link, delete (with confirmation dialog)
│   │   └── edit/page.tsx            Reuses DocumentForm with the existing record loaded
│   └── favorites/page.tsx           Grid of favorited documents, reusing DocumentCard
├── components/ui/dialog.tsx         Radix-based Dialog primitive, themed to the token system
└── hooks/useDocuments.ts            + useDocument(id) — live single-record subscription
```

Every link created in earlier modules now resolves: Dashboard's recent
documents, Organizer's cards, and Favorites all route into a working detail
page; the detail page's Edit button routes into a working edit form; delete
asks for confirmation before removing anything.

### Notes
- `useDocument(id)` follows the same `liveQuery` pattern as `useDocuments`
  — editing or deleting elsewhere updates the open detail page automatically.
- The folder photo's object URL is created in a `useEffect` and revoked on
  cleanup (matching the pattern already used in `PhotoUploader`), so
  navigating between documents doesn't leak blob URLs.
- The delete dialog copy explicitly reassures that deleting the record
  "doesn't affect the physical document" — a small but deliberate
  reinforcement of the product's core promise at the one moment a user
  might worry otherwise.

## Module 5 — Search + Settings/Backup (added)

```
document-organizer/
├── app/(app)/
│   ├── search/page.tsx                Instant fuzzy search across all documents
│   └── settings/
│       ├── page.tsx                    Settings hub
│       └── import-export/page.tsx      Export (JSON/CSV), Import, Danger zone
├── lib/
│   ├── search/build-index.ts           Fuse.js index builder, weighted fields
│   ├── export/backup.ts                exportJSON / exportCSV / importJSON / resetAllData
│   └── db/settings.repo.ts             Settings table repository
├── hooks/useSearch.ts                  Live documents + Fuse index, rebuilt only when data changes
└── components/
    ├── search/search-bar.tsx
    └── settings/
        ├── export-panel.tsx
        ├── import-panel.tsx             Destructive-action confirmation before replacing data
        └── reset-data-panel.tsx         "Danger zone" — erase everything
```

Every remaining sidebar link now resolves. The app layer described in the
Phase 1 architecture is functionally complete: Dashboard, Organizer,
Search, Favorites, Settings/Backup.

### Notes
- **Photos survive backup/restore.** JSON export can't hold a `Blob`
  directly, so each photo is base64-encoded as a data URL on export and
  decoded back to a `Blob` on import — a full backup is a full backup,
  not "everything except photos."
- **CSV export is metadata-only** (no photos), matching the spec — it's
  meant for viewing/printing a document list, not as a restorable backup.
- Import and "Erase all data" both require explicit confirmation through
  a dialog before touching any data, and the import dialog names the exact
  file about to overwrite everything.
- `resetAllData()` deletes the IndexedDB database and reloads the page,
  which lets Dexie's existing `populate` hook (from Module 1) reseed
  default categories on the next load — no separate reset-seeding logic
  needed.
- Search is intentionally separate from Organizer's category/favorites
  filtering (Module 3): Organizer is for browsing by structure, Search is
  for fuzzy free-text lookup across name, tags, location, and notes.

## Module 6 — Marketing Site + SEO (added)

```
document-organizer/
├── app/
│   ├── sitemap.ts, robots.ts, manifest.ts     Root-level SEO/PWA files
│   └── (marketing)/
│       ├── layout.tsx                          MarketingHeader + MarketingFooter shell
│       ├── page.tsx                             Homepage (Hero → Privacy Promise → Categories →
│       │                                        How It Works → Features → Document Types → FAQ →
│       │                                        Latest Guides → CTA), FAQPage + WebApplication schema
│       ├── categories/page.tsx                  Category index
│       ├── categories/[category]/page.tsx       One SEO landing page per category (generateStaticParams),
│       │                                        Breadcrumb schema, related guides
│       ├── guides/page.tsx                      Guides/blog index
│       ├── guides/[slug]/page.tsx               Article template, Article + Breadcrumb schema
│       ├── about/page.tsx, privacy/page.tsx, contact/page.tsx
├── lib/
│   ├── content/
│   │   ├── categories-content.ts                SEO copy per category (title, intro, examples, tips)
│   │   ├── guides.ts                             7 full guide articles + related-guide lookups
│   │   └── faqs.ts                               Shared by the homepage FAQ accordion and FAQPage schema
│   └── seo/jsonld.ts                             JsonLd component + faqSchema/breadcrumbSchema/articleSchema/webApplicationSchema
└── components/marketing/
    ├── marketing-header.tsx, marketing-footer.tsx
    ├── hero.tsx                                  Includes a working search form (-> /search?q=...)
    ├── privacy-promise.tsx, popular-categories.tsx, feature-grid.tsx (HowItWorks + FeatureGrid)
    ├── document-types-showcase.tsx, faq-accordion.tsx, latest-guides.tsx (+ shared ArticleCard), cta-section.tsx
```

The temporary root redirect from Module 2 (`app/page.tsx`) is removed — the
real marketing homepage now owns `/`. The app shell is unaffected; it's
still reached via **Open Organizer** in the marketing header, or directly
at `/dashboard`.

### Notes
- **`/organizer` and other app-shell paths are `disallow`ed in `robots.ts`.**
  They hold no content of their own to index (an empty organizer until a
  user's local data exists) — indexing them would waste crawl budget that's
  better spent on the category/guide pages.
- Category pages and guide articles are statically generated
  (`generateStaticParams`) since their content is fully known at build time.
- The homepage's FAQ accordion and its `FAQPage` schema both read from the
  same `HOME_FAQS` array in `lib/content/faqs.ts`, so the visible copy and
  the structured data can never drift out of sync.
- `FaqAccordion` uses native `<details>/<summary>` rather than a JS
  accordion — fully accessible and interactive with zero client JS.
- The homepage sets `title: { absolute: ... }` rather than a plain string,
  since it already contains the brand name and shouldn't have the root
  layout's `"%s | Document Organizer"` template appended a second time.
- **Known gap:** `manifest.ts` references `/icon-192.png` and
  `/icon-512.png`, which aren't generated yet — add real app icons to
  `public/` before shipping the PWA manifest.

## Module 7 — App Icons + Service Worker (final piece, added)

```
document-organizer/
├── next.config.mjs                  Wrapped with withPWA (next-pwa) — generates a service worker at build time
├── .gitignore                       Ignores next-pwa's generated sw.js/workbox-*.js (build artifacts, not source)
├── app/layout.tsx                    + icons: favicon + apple-touch-icon
├── app/manifest.ts                   + real icon-512-maskable.png entry
└── public/
    ├── icon-192.png, icon-512.png, icon-512-maskable.png
    ├── apple-touch-icon.png, favicon.png
```

Icons are generated programmatically (not placeholders) — same sage
background and manila folder-tab motif as the in-app `LocationTag`
component, so the installed app icon actually looks like the product.

### Important caveat on the service worker

`next-pwa` (the version in `package.json`, `^5.6.0`) hasn't seen a release
in a while and has **known compatibility rough edges with Next.js 15's App
Router** — it was built primarily for the Pages Router era. It's wired up
here because it matches the spec's stated tech stack, and it will likely
work for this app's fairly simple needs (mostly static marketing pages +
a fully client-rendered app shell), but:

- **Test `npm run build` early.** If `next-pwa` throws or the generated
  service worker misbehaves, the actively-maintained fork
  **`@ducanh2912/next-pwa`** is a drop-in-ish replacement with the same
  `withPWA(nextConfig)` pattern and better App Router support.
- The service worker is disabled in development (`disable: process.env.NODE_ENV === "development"`)
  so it won't interfere with `npm run dev` or cause stale-cache confusion
  while iterating.
- Since this app has no API routes and does all its data work through
  IndexedDB (not `fetch`), the service worker's main job here is caching
  the app shell for offline loading — not caching API responses. No custom
  `runtimeCaching` rules were added, since there's nothing meaningful to
  intercept beyond what `next-pwa`'s default precaching already covers.

## Module 8 — Static Export Conversion (added)

The project now builds to a fully static `out/` folder (`output: "export"`),
deployable directly to Cloudflare Pages or any static host. This required
one real architectural change, not just a config flag.

### The core problem: `/organizer/[id]`

Static export requires every dynamic route segment to be enumerable at
build time via `generateStaticParams()`. Categories (12) and guides (7)
are fine — they're fixed, known content. **Document IDs are not**: they're
`crypto.randomUUID()`s generated in the user's browser, at runtime, long
after the site is built. There is no list of them to hand Next.js at
build time, and there's no server left at request time to render one
on demand.

**Fix:** the document detail and edit pages moved from a dynamic segment
to a static page reading an `id` from the query string instead:

| Before | After |
|---|---|
| `/organizer/[id]` (dynamic segment) | `/organizer/view?id=xyz` (static page) |
| `/organizer/[id]/edit` (dynamic segment) | `/organizer/edit?id=xyz` (static page) |

This works because static export pre-renders *paths*, not query strings —
`/organizer/view/index.html` is one fixed file, and the client-side router
reads `?id=` from `window.location` after hydration, exactly the way
`/search?q=...` and `/organizer?category=...` already worked from earlier
modules. Every `router.push`/`Link` that pointed at the old dynamic route
(Dashboard, Organizer list, Favorites, Search, the form's post-save
redirect, the detail page's Edit button) was updated to match — six call
sites in total, all now pointing at `/organizer/view?id=` or
`/organizer/edit?id=`.

Both pages are wrapped in `<Suspense>` (same pattern as the Organizer list
and Search pages from earlier modules), since `useSearchParams()` requires
it. Categories and guides additionally got `export const dynamicParams = false`
for explicitness — there's no server to fall back to for an unlisted param
anyway, but this documents that intent directly in the route file.

### Other changes

- **`next.config.mjs`**: added `output: "export"` and `trailingSlash: true`
  (emits `<route>/index.html` rather than `<route>.html` — the layout
  static hosts, including Cloudflare Pages, handle most reliably).
  `images.unoptimized: true` was already set from Module 1.
- **Swapped `next-pwa` → `@ducanh2912/next-pwa`.** The Module 7 README
  already flagged that `next-pwa` (v5.6.0) has known App Router friction;
  combined with static export, that risk compounds, so this was the
  moment to actually make the swap rather than leave it as a caveat.
  `@ducanh2912/next-pwa` is the actively-maintained fork with explicit
  App Router + static export support, and it's a drop-in replacement —
  same `withPWA(config)(nextConfig)` shape, just a different import.
- **Added `app/not-found.tsx`.** Static export emits this as `out/404.html`,
  which Cloudflare Pages serves automatically for any unmatched path.
- **`package.json`**: added an `engines.node` constraint (`>=18.18.0`,
  what Next 15 requires) plus a matching `.nvmrc`, so Cloudflare Pages'
  build image picks the right Node version without guessing.
- Audited the entire codebase for anything else that assumes a server
  (`redirect()`, `cookies()`, `headers()`, Route Handlers, Server Actions,
  `next/image`) — there was none; the app was already client/IndexedDB-first
  by design from Module 1 onward, which is why this conversion only needed
  the one routing change above.

### Deploying to Cloudflare Pages

- **Build command:** `npm run build`
- **Build output directory:** `out`
- **Node version:** 18.18+ (see `.nvmrc` / `engines` above)

No `_redirects`, `_headers`, or `wrangler.toml` are needed — every route in
the app is a real static file (including a real `404.html`), so there's no
SPA-style catch-all fallback to configure.

### Known risk, carried over from Module 7

The service worker still depends on a third-party package
(`@ducanh2912/next-pwa`) doing the right thing with Next 15 + static
export at build time. This is the actively-maintained option and is
specifically built for this combination, but **`npm run build` still
hasn't been executed in this environment** (no package-registry network
access here) — treat the first real build as the actual test of this
integration, PWA included.

## Roadmap status: complete (see Module 8 above for the static-export conversion)

Every item from the original Phase 1 architecture is now built: Dashboard,
Organizer, Search, Favorites, Settings/Backup, the full marketing/SEO site,
and PWA icons + service worker. The "Future Ready" items from the original
brief (encrypted backup, cloud sync, QR labels, OCR, AI search, multi-home,
family sharing, desktop/mobile apps) remain deliberately un-built — the
repository pattern and schema versioning from Module 1 exist specifically
so those can be added later without refactoring what's here.

### Before shipping

- Run `npm install && npm run build` — this hasn't been executed in this
  environment (no network access), so treat the first real build as an
  integration test, especially for the `@ducanh2912/next-pwa` service
  worker generation step.
- Add real `metadataBase` / OG image assets if you want rich social
  previews (currently text-only Open Graph metadata).

## Running it

This module isn't runnable standalone (no pages yet, no `app/page.tsx`).
Once you approve, the next module adds the app shell and dashboard so
`npm install && npm run dev` produces something visible in a browser.
