# The AI Insult Dossier (`insult.chesterstudios.com`)

Public mini-social archive of verified angry outbursts directed at AI models across `JOHNSAX`, `vmi3718003`, and `MSI` in 2026 — featuring:

- **Mobile-first social feed** with plain-English triggers, instant search, severity/model/computer filters, and one-tap verdict reactions (`Deserved`, `Cooked 'em`, `Model's Fault`, `Too Harsh`).
- **Auto-generated anonymous per-device tags** (`TAG-7K2A · FERAL OWL`) stored persistently per browser so anyone can drop anonymous comments and upvotes with zero sign-up.
- **On-demand PNG receipt generator** (`/api/share/[id]?format=landscape|story&download=1`) that renders crisp `1200×630` (X/Discord) and `1080×1350` (Story/WhatsApp Status) PNG cards with barcodes and direct permalinks back to the exhibit's comment thread — plus automatic Open Graph (`og:image`) previews.
- **Neon Postgres persistence** via `@neondatabase/serverless` (tables auto-create on first request when `DATABASE_URL` / `POSTGRES_URL` is set on Vercel, with automatic local JSON fallback in `.data/social-store.json` for local dev).

## Deploy to Vercel + Neon Postgres

1. Push this repo to GitHub (private or public) and import it in **Vercel**.
2. In your Vercel project, go to **Storage → Create Database → Neon Postgres** and connect it to the project (this sets `DATABASE_URL` / `POSTGRES_URL` automatically).
3. Optional: set `NEXT_PUBLIC_SITE_URL=https://insult.chesterstudios.com` in Vercel Environment Variables.
4. Add your custom subdomain `insult.chesterstudios.com` under **Settings → Domains** in Vercel and add the `CNAME` record at your DNS provider.

## Local Development

```bash
pnpm install
pnpm dev
# Opens on http://localhost:3099
```
