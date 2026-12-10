# The Field Log

A taste-led outdoor select shop. Instead of product grids, you browse by **situation**. *Activity Threads* are story-style sequences that document a real trip, and products appear only as annotations inside them.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. The layout is mobile-first, with a 430px max width.

**Live:** https://the-field-puce.vercel.app (deployed on Vercel from `main`).

## Content: Supabase or bundled data

All content is read through `lib/data/source.ts`:

- If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set, the app reads published threads and their products from Supabase. Pages refresh every 60 seconds.
- Otherwise it uses the placeholder data bundled in `lib/data/`.

To set up the database:

1. Run `supabase/migrations/20261210000000_field_log_schema.sql`. It creates the tables, row-level security (the public can read published content only), and a trigger that blocks publishing a thread with the wrong number of products.
2. Run `supabase/seed.sql`. It loads the placeholder content and is safe to re-run. Regenerate it from `lib/data` with `npm run db:seed-sql`.
3. Copy `.env.example` to `.env.local`, fill in both values, and add the same two variables to the Vercel project.

Threads that break a curation rule are hidden and logged, so they never crash the page.

## Structure

| Path | What it is |
| --- | --- |
| `app/page.tsx` | Entry view: context prompts and the thread feed |
| `app/thread/[slug]/page.tsx` | Full-screen story for one thread (statically generated) |
| `components/StoryViewer.tsx` | Tap to advance, progress bar, trip-phase timeline, product annotations, curator-note end card |
| `components/PeekSheet.tsx` | Product half-sheet: Context → Behaviour → Pairing → Specs (collapsed) → Price |
| `components/AtmosphericNav.tsx` | Conditions filter: temperature, terrain, pace, movement |
| `components/Sheet.tsx` | Shared half-sheet with spring physics and swipe-to-dismiss (framer-motion) |
| `components/ChipGroup.tsx` | Reusable toggle chips |
| `components/ThreadCard.tsx` | Feed card with movement badge, "Minimal kit" badge and item count |
| `lib/types.ts` | Domain types, shaped like the planned CMS schema |
| `lib/data/source.ts` | Content loader: Supabase if configured, bundled data otherwise |
| `lib/data/threads.ts` / `products.ts` | Bundled placeholder content (also the seed source) |
| `lib/curation.ts` | Curation rules: product caps, curator note, valid product references |
| `supabase/` | Schema migration and generated seed |
| `lib/filters.ts` | Filter axes, context prompts, filter logic |
| `lib/design.ts` | Tonal registers: accent colour and caption style |

## Rules enforced in code

- Each standard thread has 3–7 products and each minimal thread has 1–2. Every thread needs a curator note. Every annotation must point to a real product. `validateThread` throws at build time if a rule is broken.
- Products are reachable only through a story. There are no standalone product pages.
- There are no likes, counts or ratings anywhere.
- Nothing has border-radius except half-sheets, which have 14px top corners.

## Design system

- **Type:** Cormorant Garamond (display), DM Sans 300/400 (body), JetBrains Mono (labels and metadata), all self-hosted with `@fontsource`.
- **Palette:** `#f6f4f0` paper, `#1a1917` ink, and `#8a8580`, `#b0aaa2` and `#6a6560` as secondary tones.
- **Tones:** Still `#8a8a7a` (italic captions), Focused `#5a7a8a` (upright captions), Kinetic `#8a6a5a` (italic captions).

## Product principles

1. Situation before product
2. People before objects
3. Behaviour before popularity
4. Curation over abundance
5. Time over trend

## Roadmap

- Connect a Supabase project (the schema and seed are ready, see above).
- Real photography in place of the gradient "atmosphere" placeholders.
- Cart and checkout, still reached only from story context.

> All people, places, makers and products in `lib/data` are placeholder content.

## Imagery

Every frame shows a generated "plate" from `public/plates/<slug>-<n>.jpg`. These are code-drawn
landscapes tinted to each frame's `atmosphere` colours, standing in until real photography exists.
Regenerate them with `python3 scripts/render-plates.py` (needs numpy and Pillow; output is deterministic).
To use a real photo, set `image` on the frame (or `image_url` in Supabase). The gradient stays as the
loading placeholder.
