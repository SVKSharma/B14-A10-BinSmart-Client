# Bin Smart — Client

Next.js 16 (App Router, React 19, Tailwind CSS 4, Base UI/shadcn) frontend for **Bin Smart**, the Smart Waste Collection & Recycling platform. It pairs with the `bin-smart-server` Express API.

## Architecture

- The browser talks to the Next.js origin only. `next.config.ts` rewrites `/api/:path*` to the Express server at `API_URL`, so Better Auth session cookies and Google OAuth callbacks stay first-party.
- Express is the single security boundary: it enforces authentication, roles, ownership and payment rules on every request. Client guards only route people to the right screen; they never replace server checks.
- Public pages will be server-rendered from public API endpoints at request time. Private pages (dashboards, profile, requests) are client-rendered after authentication.
- Better Auth runs on Express at `/api/auth/*`. The client uses `better-auth/react` with a relative `basePath` (`/api/auth`) and `inferAdditionalFields` for `phone`, `role` and `mustChangePassword`.
- Identity comes exclusively from `GET /api/me` (the server re-reads DB role, disabled status, `mustChangePassword` and onboarding flags on each request). `AuthProvider` exposes `status`, `user`, `refresh`, `retry`, `signOut` and `setUser`, and reacts to `binsmart:session-invalid` events broadcast by `apiFetch` on 401 or disabled-account 403.
- `AuthGate` drives redirects with one precedence: forced password change → customer phone onboarding → unauthenticated → wrong role → safe `next`. `getSafeNextPath` only accepts same-origin absolute paths and rejects external/protocol-relative URLs, backslash tricks, encoded separators/control characters, `/api/*` and auth-only routes.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

The Express server must be running on the origin in `API_URL` (default `http://localhost:4000`).

### Environment

Copy `.env.example` to `.env.local` and adjust values. `.env.local` is gitignored; never commit it and never put server secrets in `NEXT_PUBLIC_*` variables.

| Variable | Purpose |
|---|---|
| `API_URL` | Server-only Express origin used by the `/api/*` rewrite (e.g. `http://localhost:4000`). Required at build and runtime. |
| `NEXT_PUBLIC_APP_URL` | Public app origin used for metadata (e.g. `http://localhost:3000`). |

Google OAuth is configured on the Express server; its authorized redirect URI uses the app origin: `<app-origin>/api/auth/callback/google`. The callback lands on `/auth/continue`, which resolves `/api/me` before choosing a destination.

## Auth routes

| Route | Access | Purpose |
|---|---|---|
| `/login` | Guest only | Email/password + Google sign-in, OAuth error messages, safe `next` preservation. |
| `/register` | Guest only | Customer sign-up (name, email, phone, password) + Google signup; auto signs in. No role selector. |
| `/complete-profile` | Customer needing phone onboarding | Google users add a mobile number before customer features unlock. |
| `/change-password` | Signed in (forced flow for temporary passwords) | Wraps `POST /api/me/change-password`; rotates the session cookie and clears `mustChangePassword`. |
| `/auth/continue` | OAuth landing | Resolves `/api/me` then routes to password change, phone onboarding or the role landing. |
| `/dashboard` | Customer | Guarded placeholder landing (replaced by the full dashboard shell later). |
| `/operator/dashboard` | Operator | Guarded placeholder landing. |
| `/admin/dashboard` | Admin | Guarded placeholder landing. |
| `/unauthorized` | Public | 401 state with sign-in action. |
| `/access-denied` | Public | 403 state with a button to the signed-in user's own dashboard. |
| `not-found` / `error` / `global-error` | — | Custom 404 and 500 boundaries. |

Admin accounts are promoted manually in Atlas (`role: "admin"`). Operator accounts are created by an Admin in a later section with a temporary password and forced first-login change.

## Image uploads

Shared upload pieces for every role:

- `src/lib/image-compression.ts`: validates the browser file type (JPG/PNG/WebP), decodes the image, scales it to at most 2560 px on the longest side and re-encodes to WebP when the file is larger than 3.5 MB, so most phone photos upload under the server's 4 MB limit. Files over 25 MB are rejected before decode.
- `src/lib/uploads.ts`: `uploadImage(file, { purpose, onProgress, onPrepared, signal })` runs preparation then `POST /api/uploads` via XMLHttpRequest (real progress), validates the response DTO, normalizes errors to `ApiError`, and broadcasts the session-invalid event on 401 / disabled-account 403. `sendPreparedImage` uses the same pipeline for a pre-prepared blob.
- `src/components/uploads/image-uploader.tsx`: reusable controlled `ImageUploader` (preview, drag-and-drop, progress bar, optimise note, retry, replace, remove, avatar or card layout, accessible label/error/status wiring). Uses `next/image` with `i.ibb.co` allowed through `images.remotePatterns` in `next.config.ts`, and object URLs (`blob:`) for local previews.
- The guarded dashboard placeholders (`/dashboard`, `/operator/dashboard`, `/admin/dashboard`) include a temporary `UploadPreviewCard` proving the full browser → Express → ImgBB path with the `profile` purpose. Saving the image onto the profile is Section 7; category/operator/waste/collection-proof uploads reuse the same `ImageUploader` with their own purpose in their feature sections.

## Scripts

```bash
npm run dev        # development server
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # production build
npm run start      # production server
```

## Design system

“Circular City Field Notes”: warm paper canvas `#F6F2E8`, ink `#10231B`, forest `#155E43`, lime signal `#C9F26B`, clay `#E56B4A`, data blue `#5673F5`; dark canvas `#07130F`; Bricolage Grotesque display, Instrument Sans body, Geist Mono metrics. Tokens live in `src/app/globals.css`; Base UI/shadcn primitives live in `src/components/ui`; motion respects `prefers-reduced-motion`; theme is persisted via `next-themes`.
