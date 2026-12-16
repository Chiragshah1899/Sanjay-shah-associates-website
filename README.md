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
- `src/components/story/`: shared 3D materials, camera and atmosphere (`three/`) and the 3D on/off preference (`capability.ts`).
- `src/components/world/`: the 3D movie behind every page; chapters are marked with `chapter()` or `<PageStory />`. Scenes live in `src/components/pagestory/scenes.tsx`. See `docs/STORYBOARD.md` and `.claude/skills/page-scroll-world/`.
- `src/components/film/`: scroll films, pinned 3D product reels on long pages; casts in `reels.tsx`.
- `src/components/backdrop/`: the faint 3D field behind every page that moves with scroll.
- `docs/STORYBOARD.md`: the eight-scene storyboard and design direction.
- `docs/CONFIRM_WITH_OWNER.md`: every unverified fact. Regenerate with `npm run confirm`.
- `docs/EDITING.md`: editing guide and every environment variable.

## Status

All four phases are done: direction, catalogue and pages, the 3D story, and device testing.
- **Live:** https://sanjay-shah-associates-website.vercel.app (deploys on every push).
- **Forms:** need `DATABASE_URL` and `RESEND_API_KEY` (or `SMTP_*`) set in Vercel. See `docs/EDITING.md`.
- **Testing:** 12/12 end-to-end form tests pass. 22 pages at 6 screen sizes show no overflow or script errors. axe reports no violations in any light mode.
- **Before launch:** answer `docs/CONFIRM_WITH_OWNER.md`, then set `NEXT_PUBLIC_SHOW_CONFIRM=0`.
