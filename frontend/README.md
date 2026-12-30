# ABC Website — Vite + React

Static site for the Ashoka Business Club. Deployed to Vercel (Root Directory =
`frontend`). The repo root holds this folder plus the `cms/` backend — see the
[root README](../README.md) for the full picture.

## Stack

- Vite + React + TypeScript
- Plain CSS: tokens and shared pieces in `src/index.css`, the rest beside each
  page or component. Design reference: `documentation/design-directions/README.md`
- react-router (SPA; the build also writes one HTML file per page, see below)
- `content/**` markdown bundled at build time (`src/lib/content.ts`)

## Commands

```bash
npm install
npm run dev       # http://localhost:8080
npm run build     # outputs dist/
npm run lint
```

## Photos

Photos in `public/uploads/abc-images/` need a copy 900px wide in its `900/` folder,
which phones load instead. The tests fail if one is missing. Events with no cover
in the CMS use the photo named in `content/events/`.

## Pages, link previews and search engines

`scripts/static-pages.ts` runs during the build. It writes an HTML file for every page
with its own title, description and picture, `404.html` for unknown addresses, and
`sitemap.xml`. Titles live in `src/lib/page-metadata.ts`: a new route needs an entry
there, or it is served as a 404. Events, articles and departments that exist only in the
CMS still open, but share the homepage's preview until they are added to `content/**`.

## CMS integration

- At runtime the site tries the CMS API configured by `VITE_CMS_URL`
  (see `.env.example`). If it's unreachable it falls back to the bundled
  `content/**` markdown — the backup data source.
- Sync scripts (they run the CMS in `../cms`):
  - `npm run cms:seed`   — import markdown → CMS
  - `npm run cms:export` — pull CMS → markdown
- When pushing to `main`, Vercel builds this folder. Pushes touching `cms/**`
  deploy the CMS to the VPS instead (see `../.github/workflows/`).
