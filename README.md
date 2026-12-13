# RetroSpace

A tribute to the 2006 social web: a profile you decorate yourself, a Top 8, comments, mail, bulletins, blogs, groups and events. Built with React 19, Vite and Convex.

**Live site:** https://freeretrospace.freebuff.site

## What this repository is

This is the copy of RetroSpace that runs on its own backend. It looks and works like the first site, but:

- it has its own Convex deployment and database;
- it holds no accounts, posts or messages from the first site;
- it signs people up with a username and a password; an email address is optional.

Nothing here touches the first deployment or its data.

## Folders

| Path | What it holds |
| --- | --- |
| `retrospace-modern/` | the app: React front end plus the Convex backend |
| `deploy/` | the Freebuff Sites manifest and the static Worker |
| `mirror/` | an early static copy of the site, kept for reference |
| `shots/` | screenshots |

## Stack

- React 19 with React Router 7
- Vite 7 and TypeScript
- Tailwind CSS 4 and shadcn/ui
- Convex for the database, files and realtime
- Convex Auth for sign-in
- Freebuff Sites (Cloudflare Workers plus static assets) for hosting

## Run it locally

Use bun as the package manager.

```bash
cd retrospace-modern
bun install
npx convex dev      # creates a dev deployment; keep it running
bun dev             # http://localhost:5173
```

The client reads `VITE_CONVEX_URL`. `npx convex dev` writes it to `.env.local`.

## Build

```bash
cd retrospace-modern
bun run build
```

The output is `retrospace-modern/dist`.

## Sign-in

- Username and password: `src/pages/Signup.tsx`, `src/pages/Login.tsx`, provider list in `src/convex/auth.ts`. The sign-up form asks for a username and a password. The email box is optional. The provider stores the username as a local-only address (`<username>@username.retrospace.local`), so nothing is sent anywhere; a typed address is kept as `contactEmail` for the site owner.
- The emailed one-time code provider (`src/convex/auth/emailOtp.ts`) is still registered, but it needs `VLY_INTEGRATION_KEY` on the Convex deployment. Without that key it cannot send codes.
- The Convex deployment needs `JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL` and `VLY_CONVEX_AUTH_ISSUER`.

## Optional keys

These turn on extras. The site works without them.

| Key | What it turns on |
| --- | --- |
| `VLY_INTEGRATION_KEY` | the AI layout designer and other VLY integrations |
| `GOOGLE_CSE_API_KEY`, `GOOGLE_CSE_ID` | image search |

## Deploy

Build against this copy's own backend, then publish `dist` with the manifest in `deploy/`:

```bash
cd retrospace-modern
VITE_CONVEX_ISOLATED_BACKEND=1 \
VITE_CONVEX_URL=https://<deployment>.convex.cloud \
VITE_CONVEX_SITE_URL=https://<deployment>.convex.site \
bun run build
```

A push to GitHub does not publish the site. Pull the changes, rebuild, then publish.

## Notes

- `src/lib/convexBackend.ts` points at this copy's database. Do not deploy this code over the first site, or it will read the wrong database.
- No keys or secrets are stored in this repository.
