# Sanjay Shah & Associates / Test Fab India website

Next.js 16 (App Router, TypeScript, Tailwind CSS 4). Every product page is prerendered.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Where things live

- `src/data/`: **the single product source.** `fabrics.ts` (SSA codes), `stains.ts` (TFI-1 to TFI-105 plus in-house stains), `standards-plates.ts`. Add a row and a product page, catalogue entry and sitemap entry appear on the next build.
- `src/components/story/`: homepage story text (`scenes.ts`) and still frames (`SceneArt.tsx`).
- `docs/STORYBOARD.md`: the eight-scene storyboard and design direction.
- `docs/CONFIRM_WITH_OWNER.md`: every unverified fact. Regenerate with `npx tsx scripts/confirm-list.ts`.

## Status

Phase 1 (direction): opening screen, product detail pages for all codes, Stain Library, storyboard. Awaiting approval before phase 2 (catalogue filters, enquiry system, all pages).
