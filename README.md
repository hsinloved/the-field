# The Field Log

A taste-led outdoor select shop. Instead of product grids, you browse by **situation**. *Activity Threads* are story-style sequences that document a real trip, and products appear only as annotations inside them.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. The layout is mobile-first, with a 430px max width.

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
| `lib/data/threads.ts` / `products.ts` | Hardcoded placeholder content, plus curation-rule validation |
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

- **Sprint 2:** replace `lib/data/*` with a CMS (Sanity or Supabase) using the same types.
- Real photography in place of the gradient "atmosphere" placeholders.
- Cart and checkout, still reached only from story context.

> All people, places, makers and products in `lib/data` are placeholder content.
