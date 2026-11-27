# BECO website: Birhan Entrepreneurial Charity Organization
ብርሃን የሥራ ፈጣሪዎች በጎ አድራጎት ድርጅት, Debre Berhan, Ethiopia

MERN monorepo: `client/` (React + Vite + TypeScript + Tailwind) and `server/` (Express + MongoDB).

## Run locally
1. `cd server && cp .env.example .env` (fill MONGODB_URI, JWT_SECRET of 32+ characters, seed admin), then `npm i && npm run seed && npm run dev`
2. `cd client && cp .env.example .env && npm i && npm run dev`

## Status (phase 6)
Done: phases 1-5, plus faster first load (admin and chart code load only when needed), individual startup pages,
404 page and a crash-safe error screen, Open Graph and organization data for search and sharing, and a sitemap that
also lists program, news, and startup pages when `VITE_API_URL` is reachable at build time.
Homepage layout (phase 9), modelled on innovation-hub sites: white header with an outlined pill button, a short photo banner with a
two-colour headline, an intro paragraph, rounded colour cards for the five program categories (editable in Admin > Programs),
a navy "community in pictures" gallery band, centred partner logos, and a dark footer with a newsletter row, social icons and columns.
Sample illustrations in `client/public/sample/` stand in until real photos are added: the banner uses Admin > Website settings >
Homepage photo 1 to 3, and the gallery uses photos from past events (Admin > Events > gallery).
Phase 10: the banner slides on its own every 5.5 s (no buttons, never paused), the "Who we are" section has vision and mission cards plus an icon grid of values, and "Our focus areas" are icon cards with short descriptions from the bylaws.
Phase 11 (admin refactor): grouped sidebar with icons and live counts, mobile menu, always-visible user box with View site and Sign out, dashboard with attention cards, quick actions, setup checklist and recent activity, restyled editors with status pills and empty states, sign-in with show/hide password. Reach the admin from the public site via the footer 'Staff login' link (or /admin); signed-in staff also see a Dashboard button in the header.
Phase 12: Applications page (counts per tab, search, oldest-first review queue, Article 8 checks, decision dialogs, ready-made Email/Text/Call messages in English and Amharic, CSV export, reconsider rejected). Users page (search and filters, role guide, last sign-in, add user and reset password with generated passwords, last-super-admin protection). My account page (change own password; other sessions are signed out). Disabled users and old sessions are now rejected everywhere, including public draft access.
Next: native-speaker pass on the Amharic copy, English and Amharic staff guide, real photography and verified content.

## Content checklist (nothing is invented)
Source: BECO bylaws PDF. Still needed from the organization: real photographs, verified statistics, confirmed partners,
approved founder names, contact details, office location, fee amounts, Amharic copy review by a native speaker.
The hero photo slot in `client/src/pages/Home.tsx` is a marked placeholder.

## Deploy
See **DEPLOY.md** for the full step-by-step guide (MongoDB Atlas, Render for the API via `render.yaml`, Vercel for the website via `client/vercel.json`).
