# Blueberry School website

Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Motion, exported as a static site and published on GitHub Pages.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Publish

Every push to `main` builds the site and publishes it with the workflow in `.github/workflows/deploy-pages.yml`.
The site appears at https://sureshbjra.github.io/blueberry-school/

One-time setup: in the repository on GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.

## Notes

- Images and files go in `public/`. In code, wrap their paths with `asset()` from `src/lib/utils.ts` so they work under `/blueberry-school/`.
- `next/link` adds the base path by itself.
