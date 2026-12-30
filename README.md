# Blueberry School website

Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui, exported as a static site and published on GitHub Pages.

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

## Photo slider

The "Life at Blueberry" slider shows `public/images/slider/slide-1.jpg` to `slide-4.jpg`.
To use real photos, replace those four files with the same names (16:9 landscape, about 1600 x 900). Captions are in `src/components/site/slider.tsx`.

## Dashboard (`admin/`)

The live site has a dashboard at `/admin`. It is a small separate Node service; the public pages stay static.

- Editable text and photo lists are in `src/content/site-content.json`. The dashboard saves edits in PostgreSQL, and **Publish** writes that file on the server, rebuilds the pages and copies them live.
- Roles: the **owner** can do everything. **Developers** can edit; publishing and every database action (URL and password, new database, tables, password change) wait for the owner's approval.
- Logins, approval requests and the `.env` file with `DATABASE_URL` are in the service's private state folder on the server, never in this repository.
- `node cli.mjs owner-link` (on the server) prints a one-time link to set or reset the owner's login.
- **Roles** (`admin/roles.mjs`): owner, headmaster, website developer, teacher, staff, driver and parent. The server checks every page and action against the role, so each person sees only their own part. The owner and headmaster add people on **People** (full name, phone, and licence date for drivers), by email for Google or Facebook sign-in or by a one-time link. Changing someone's role signs them out.
- **Vehicles** (`admin/vehicles.mjs`, table `vehicles`): registration number, kind, seats, driver, route, insurance and FC dates, with tags when a date has passed or ends within 30 days. Drivers see the vehicles given to them on their home page. On an existing database, press **Create tables** once more to add the table.
- **Sign in with Google or Facebook** (`admin/social.mjs`): the owner turns each on in **Sign-in settings** with its keys. Google: an OAuth *Web application* client with redirect URI `https://blueberryschool.in/admin/google/callback`. Facebook: a Meta app with Facebook Login, the `email` permission and redirect URI `https://blueberryschool.in/admin/facebook/callback`, switched to Live. Keys are saved in the database's `app_settings` table; secrets are encrypted with `secret.key` in the private state folder and never shown again. Only accounts linked to a login can get in: people connect theirs from **My account**, or the owner adds a developer by email address on **People**, and the first Google or Facebook sign-in with that confirmed address links it. On an existing database, press **Create tables** once more to add the settings table.
- The sign-in, first-time setup and error pages share their own look, a chalkboard drawn in SVG beside a sticker-style card, so they stand apart from the photo-led website (`authPage` in `admin/views.mjs`); all styles and scripts stay in `admin/public/` because the dashboard's Content-Security-Policy allows no inline code. Animations are turned off for people who ask their device for reduced motion.
- The public footer has a **Staff login** link to `/admin/login` on the school's own server build only (not on GitHub Pages).
- What can be edited, and the limits, are defined in `admin/schema.mjs`. A new field needs a default in `site-content.json` too.

The GitHub Pages copy always shows the content in this repository, not dashboard edits.
