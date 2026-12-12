# Sanjay Shah & Associates / Test Fab India website

Next.js 16 (App Router, TypeScript, Tailwind CSS 4). Every product page is prerendered.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Where things live

- `content/products/*.json`: **the single product source**, one file per product, edited at `/keystatic`. `scripts/build-data.ts` validates them before every dev/build run. See `docs/EDITING.md`.
- `content/articles/`: Knowledge articles. `content/certificates.json`: certificates (section hidden while empty).
- `src/lib/server/`: enquiry handling (database, email, spam checks, CRM webhook).
- `src/components/story/`: homepage story text (`scenes.ts`) and still frames (`SceneArt.tsx`).
- `docs/STORYBOARD.md`: the eight-scene storyboard and design direction.
- `docs/CONFIRM_WITH_OWNER.md`: every unverified fact. Regenerate with `npm run confirm`.
- `docs/EDITING.md`: editing guide and every environment variable.

## Status

- Phase 1 (direction): approved.
- Phase 2: catalogue, enquiry system and all pages are built. All 12 end-to-end form tests pass, with each enquiry checked in both the database and the captured email.
- Phase 3 (3D story) and phase 4 (device testing) are next.
