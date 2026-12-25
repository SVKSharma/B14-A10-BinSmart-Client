# Bin Smart — Client

Next.js 16 (App Router, React 19, Tailwind CSS 4, Base UI/shadcn) frontend for **Bin Smart**, the Smart Waste Collection & Recycling platform. It pairs with the `bin-smart-server` Express API.

## Architecture

- The browser talks to the Next.js origin only. `next.config.ts` rewrites `/api/:path*` to the Express server at `API_URL`, so Better Auth session cookies and Google OAuth callbacks stay first-party.
- Express is the single security boundary: it enforces authentication, roles, ownership and payment rules on every request. Client guards only route people to the right screen; they never replace server checks.
- Public pages are server-rendered at request time from public Express endpoints (`GET /api/public/categories` and `GET /api/public/areas`) using the server-only `API_URL`. Dynamic catalog sections stream inside Suspense boundaries against a prerendered shell, so active data is never cached into static markup. Private pages (dashboards, profile, requests) are client-rendered after authentication.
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
| `/dashboard` | Customer | Customer workspace overview inside the role shell. |
| `/operator/dashboard` | Operator | Operator workspace overview inside the role shell. |
| `/admin/dashboard` | Admin | Admin workspace overview inside the role shell. |
| `/dashboard/profile` | Customer | Self-profile editor inside the customer shell. |
| `/operator/profile` | Operator | Self-profile editor inside the operator shell. |
| `/admin/profile` | Admin | Self-profile editor inside the admin shell. |
| `/notifications` | Any signed-in role | Shared notification inbox inside the role-matched shell (Section 8). |
| `/unauthorized` | Public | 401 state with sign-in action. |
| `/access-denied` | Public | 403 state with a button to the signed-in user's own dashboard. |
| `not-found` / `error` / `global-error` | — | Custom 404 and 500 boundaries. |

Admin accounts are promoted manually in Atlas (`role: "admin"`). Operator accounts are created by an Admin in a later section with a temporary password and forced first-login change.

## Public shell & Home (Section 10)

- Route group: `src/app/(public)/layout.tsx` wraps public pages with a skip link, `PublicHeader`, `<main id="public-main">` and `PublicFooter`. `src/app/(public)/page.tsx` is Home and replaces the removed temporary design proof. The auth, dashboard and error areas keep their own chrome.
- Server data layer: `src/lib/public-api.ts` (`getPublicCategories`, `getPublicAreas`) reads `API_URL` server-side only, calls `connection()` + `fetch(..., { cache: "no-store" })` with a 5 s timeout, validates the DTO shape at runtime and returns a typed `{ ok, data } | { ok: false, message }` result instead of throwing. React `cache` dedupes calls within one render. `src/lib/public-types.ts` holds the public DTO shapes and copy; `src/lib/public-config.ts` holds nav/quick/legal links, placeholder contact details and social destinations (including X) plus `isPublicNavActive` / `getCategoryHref`. Contact email, phone and social URLs are clearly marked placeholders until official accounts exist.
- Header (`src/components/public/public-header.tsx`): sticky brand + Home, About Us, Services, Categories + theme toggle. Signed-out visitors see Login and Register. Signed-in accounts see a Dashboard link to their role landing (`getRoleLandingPath`), the existing `NotificationBell`, and a profile dropdown with real name/email, role chip, Profile (`ROLE_PROFILE_PATHS`) and Logout. A `/api/me` skeleton shows while the session resolves; logout stays on the public page, clears the server session and immediately swaps back to guest controls/CTA. Below `lg`, the links and account actions live in a Base UI Dialog sheet with focus trap, Escape/close button and active-route `aria-current="page"`.
- Footer (`src/components/public/public-footer.tsx`): ink surface with logo + description, quick links, dynamic active category links (`GET /api/public/categories` in their own Suspense boundary with skeleton/error/empty states), placeholder contact info, four social links with inline SVG icons including the current X logo, Privacy Policy, Terms & Conditions and copyright (`FooterYear` is a tiny client leaf because a server `new Date()` would block Cache Components prerendering).
- Home sections: `HomeHero` (editorial heading, local banner art `public/images/public/hero-collection-loop.svg`, role-aware `PickupCtaButton` and Explore Services link), `HomeCategoriesSection` (active API categories only: image, name, description, live per-kg rate and Learn More → `/waste-categories?category=<slug>`; skeleton, error-with-retry and empty states), `HomeWhyChooseUs` (four benefits + field note), `HomeHowItWorks` (five numbered steps with custom SVG illustrations), `HomeRecyclingAwareness` (pre-sorting habits + after-handover loop), `HomeSortingGuideSection` / `MaterialSortingGuide` (interactive item picker backed by active API categories; items for inactive categories stay hidden; result shows live category name, rate, accepted examples, prep and keep-out notes) and `HomeServiceAreasSection` / `ServiceAreaFinder` (search + city chips + live count over active API areas, clear actions, honest no-match/no-active/error states, skeleton).
- Pickup CTA rule (`src/components/public/pickup-cta-button.tsx`): guests → `/register?next=/dashboard/request-pickup`, customers → `/dashboard/request-pickup`, operators/admins → their own role dashboard. Explore Services → `/services`.
- `/about`, `/services`, `/waste-categories`, `/privacy` and `/terms` are linked from the public shell and implemented in Section 11 (see below). Custom error pages remain at `src/app/not-found.tsx`, `error.tsx`, `global-error.tsx`, `/unauthorized` (401) and `/access-denied` (403).

## Public services, waste categories & info pages (Section 11)

- Shared editorial pieces in `src/components/public/`: `PublicPageHero` (eyebrow, display heading, description, role-aware actions and optional field-note aside), `PublicCtaBand` (lime pickup CTA + optional secondary link on an ink green band), `PublicEmptyState` (honest empty states with an optional action) and `LegalPage` (sticky section index, “In short” summary, numbered content cards and contact panel).
- `/services` (`src/app/(public)/services/page.tsx`, `src/components/public/services-catalog.tsx`): active collection services are the live active waste categories — there is no separate service model, API or hardcoded service list. The hero and aside explain the service; `ServicesCatalogSection` fetches `GET /api/public/categories` at request time inside Suspense (skeleton, typed error-with-retry and honest empty state). Each service card shows the category image, name (`<Category> collection`), live description, three accepted examples plus a remaining count, rate per kg, a `Full details` link to `/waste-categories?category=<slug>` and a role-aware `Request Pickup` button. Three service promises and a closing CTA band complete the page. Inactive/deleted categories never render.
- `/waste-categories` (`src/app/(public)/waste-categories/page.tsx`, `src/components/public/waste-categories-section.tsx`, `src/components/public/waste-category-explorer.tsx`): fetches all active categories at request time inside Suspense (skeleton, typed error-with-retry, empty state) and shows name, illustration, description, every accepted waste example and collection price per kg for each card. `WasteCategoryExplorer` (client leaf) adds a Base UI `Dialog` details view with the same live fields, handling notes, sorting-guide link and `Request Pickup`; the selected card is shareable via `?category=<slug>`. Opening a dialog writes the query with `history.replaceState`; closing (button, backdrop or Escape) clears it. Deep links open the matching active category on load; unknown or inactive slugs (e.g. textile) render no inactive content and show an honest notice instead. `Request Pickup` follows the shared role rule on the hero, each card, the dialog and the closing CTA.
- `/about` (`src/app/(public)/about/page.tsx`): concise original story with local handover-loop illustration (`public/images/public/about-circular-loop.svg`), our starting point, working belief, four principles, four platform capabilities, the three working roles (Customer, Operator, Admin), the Dhaka-first active-areas note linking to Home's area finder, and role-aware pickup CTAs.
- `/privacy` and `/terms` (`src/app/(public)/privacy/page.tsx`, `src/app/(public)/terms/page.tsx`): original plain-language policies built on `LegalPage` — sticky linked section index, static “Last updated” date, clear summaries, contact details from `PUBLIC_CONTACT` placeholder values (no fabricated real contacts), and cross-links between the two pages plus Home. They are informational only and do not call private APIs.
- Dynamic pages keep loading/error/empty handling, reveal motion (reduced-motion respected), responsive card grids and the Circular City dark tokens. Seed test note: local catalog seed images are served from `public/images/catalog/categories/*.svg`; section 11 verification used an isolated production Next + test Express stack and cleaned test DB rows afterward.

## Dashboard shell ({customer,operator,admin} route groups)

- Route groups: `src/app/(customer)/dashboard/**`, `src/app/(operator)/operator/**`, `src/app/(admin)/admin/**`. Each group's `layout.tsx` renders `RoleGuardLayout` (`AuthGate mode="roles"` with the shared precedence) around `DashboardShell`; nested routes (dashboard overview, profile and later feature pages) inherit both. Exporting `metadata` per page still works.
- Shared authenticated route: `src/app/(app)/notifications/**` renders `AuthenticatedShellLayout` (`AuthGate mode="roles"` with no role list → forced password change → customer onboarding → sign-in, then `DashboardShell` for the signed-in user's own role), so `/notifications` gets the right accent, sidebar and breadcrumb for customers, operators and admins.
- `src/lib/dashboard-nav.ts`: per-role nav config (`getRoleNavConfig`, `getLiveNavItems`, `findActiveNavItem`, `buildBreadcrumbs`, `ACCENT_STYLES`, `ROLE_PROFILE_PATHS`). Planned routes sit in the config with `live: false` and are **not** rendered until their feature section flips the flag — there are no dead links. Accents: customer signal lime, operator clay, admin sky. Overview, Profile and the shared Notifications destination are live for all three roles.
- `src/components/dashboard/dashboard-shell.tsx`: 264 px fixed sidebar on `lg+`, 76 px icon rail on `md`–`lg`, Base UI Dialog off-canvas sheet on `<md` (focus trap, Escape, close on navigate, slide motion), sticky topbar with accents, desktop breadcrumb (workspace → active nav → detail), `NotificationBell` (Section 8), `ThemeToggle` and `ProfileMenu` (real name/email/role chip, Profile link to the user's own profile route, sign out; sign out calls `AuthProvider.signOut`, toasts and routes to `/login`). Includes skip-to-content and `aria-current="page"` on the active nav item. On `<sm` screens the topbar shows only the brand mark so the menu, bell, theme and account controls never overflow.
- `src/components/dashboard/dashboard-overview.tsx`: honest role overview using only real `/api/me` fields, an "Edit profile" action linking to the role's profile route, a list of tools coming next and an empty state. No fabricated KPIs or sample charts.
- Shared primitives in `src/components/dashboard/` (reused by every feature section): `PageHeader`, `StatCard` (skeleton while loading, real values only), `ChartFrame` (loading skeleton + empty slot), `EmptyState`, `FilterBar`/`FilterControl`/`SearchInput` (pair with `useDebouncedValue` from `src/hooks/use-debounced-value.ts`), `Pagination`, `DataTable<T>` (sortable headers with `aria-sort`, skeleton rows, mobile card layout, footer slot), `ConfirmDialog` (Base UI AlertDialog wrapper: pending state, inline error keeps it open, closes on success).
- Data layer: `@tanstack/react-query` `QueryClientProvider` is mounted in `src/components/providers.tsx` (staleTime 30 s, no window-focus refetch globally, no 4xx retries, one retry for network/5xx). Key conventions live in `src/lib/query-keys.ts` (`queryKeys` incl. `notifications.all()/unreadCount()/list(filters)`, `compactFilters`). Notification queries opt into focus/interval polling per the notifications section below.
- Presentation helpers: `src/lib/format.ts` (`formatTakaFromPoisha`, `formatKgFromGrams`, `formatDhakaDate`, `formatDhakaDateTime`, `formatCount`, `getInitials`) and `src/lib/request-status.ts` (status machine labels/tones/icons; never colour-only).

## Self-profile (Section 7)

- Routes: `/dashboard/profile` (customer), `/operator/profile` (operator) and `/admin/profile` (admin) all render the shared `src/components/profile/profile-editor.tsx` inside the role shell.
- Editable fields: full name, mobile number and an optional profile photo. Email is shown read-only (sign-in identity) and role is never sent; the client schema lives in `src/lib/validation.ts` (`profileSchema(phoneRequired)`).
- Validation: customers must keep a valid Bangladeshi mobile number. For operator/admin accounts the phone is optional in the form — leaving it blank keeps the number already on file. Changing the phone to a valid new number works for every role.
- Saving calls `PATCH /api/me` with only the changed values (`name`, normalized `phone`, and `imageUploadId` = owned `profile` upload id, or `null` to remove the photo). The response is the authoritative `/api/me` payload and is pushed into `AuthProvider.setUser`, so the shell avatar, account menu, overview and the Account card update immediately without a reload. Toasts and an inline success banner confirm the save; API field errors map back to the form fields.
- Profile photo: `ImageUploader` with `purpose="profile"` and `variant="avatar"` uploads to ImgBB first; the returned upload id is attached only when the form is saved. Replacing or removing a saved photo marks the previous `uploads` row orphaned on the server (kept for manual ImgBB cleanup). Uploads remain pending until Save, and Discard resets name, phone and any pending photo change.
- The Account card shows the real role chip, sign-in email, account status and a link to `/change-password` (live for every role).

## Notifications (Section 8)

- API layer (`src/lib/notifications.ts`): typed `AppNotification` DTO, `fetchNotifications(filters)`, `fetchUnreadNotificationCount()`, `markNotificationRead(id)`, `markAllNotificationsRead()`, `buildNotificationsApiQuery`, `formatUnreadBadge` (caps at `99+`), `NOTIFICATION_TYPE_META`/`getNotificationTypeMeta` (label + tone + icon per type; falls back to a neutral “Update”), and inbox URL helpers `parseInboxQuery` / `buildInboxQueryString` (`?unread=true&page=2`, invalid values fall back to All / page 1).
- React Query hooks (`src/hooks/use-notifications.ts`, keys in `src/lib/query-keys.ts`): `useUnreadNotificationCount`, `useRecentNotifications(open)` (limit 5, fetched when the bell opens), `useNotificationsList(filters)`, `useMarkNotificationRead`, `useMarkAllNotificationsRead`. Polling contract: fetch on mount, refetch on window focus and tab visibility (`refetchOnWindowFocus: true`), poll every 60 s only while the tab is visible, and invalidate `["notifications"]` after every mutation; no WebSocket. Mark-all applies the server's returned unread count immediately and awaits the list refresh.
- Topbar bell (`src/components/notifications/notification-bell.tsx`, mounted in `DashboardShell` for every role): outline icon button with an unread count badge (`aria-label` includes the unread count; badge is decorative), Base UI `Popover` showing up to five recent items with type badge, timestamp (Asia/Dhaka), title, body and read/unread state. Opening it refetches unread count + recent items; header has “Mark all read”; footer links to `/notifications`. Clicking an unread linked item waits for the mark-read POST to succeed, closes the popover and then navigates (so leaving a layout can never abort the request; Ctrl/Cmd-click keeps the browser default); items without a safe link offer “Mark as read”. Loading skeletons, error-with-retry and an honest empty state are included.
- Inbox (`src/components/notifications/notifications-inbox.tsx` at `/notifications`): `PageHeader` with Refresh and Mark all read actions, All / Unread segmented filter with unread badge, summary count, paginated list (10 per page via the shared `Pagination`) with type badge, explicit Unread pill, title link, body and per-row Mark as read. State is synced to the URL with `router.replace` (filter change resets to page 1; a page past the end shows a “Go to the first page” state with no misleading pagination). Clicking a linked title or Open waits for the mark-read POST, then navigates via `router.push`; modified clicks (Ctrl/Cmd/Shift/middle) are left to the browser. Skeleton rows while loading, `EmptyState` for all-caught-up / no notifications / page past the end, and error-with-retry. On mobile each row collapses to one column with Open / Mark as read actions; no nested interactive controls.
- Link safety on render (`resolveNotificationLink(link, role)`): runs `getSafeNextPath` (rejects external URLs, `//host`, backslashes, encoded separators/control chars, `/api/*`, auth-only routes) and then requires the path to belong to the signed-in user's own workspace (`/dashboard*` → customer, `/operator*` → operator, `/admin*` → admin) or to a live shared notification route (`/notifications`). Anything else renders as plain text rather than a link; links to unbuilt routes are never generated by the current server events.
- Server contract lives in the server README (`GET /api/notifications`, `GET /api/notifications/unread-count`, `POST /api/notifications/:id/read`, `POST /api/notifications/read-all`). Manual demo seed: `npm run demo:notification -- <email>` in `bin-smart-server`.

## Image uploads

Shared upload pieces for every role:

- `src/lib/image-compression.ts`: validates the browser file type (JPG/PNG/WebP), decodes the image, scales it to at most 2560 px on the longest side and re-encodes to WebP when the file is larger than 3.5 MB, so most phone photos upload under the server's 4 MB limit. Files over 25 MB are rejected before decode.
- `src/lib/uploads.ts`: `uploadImage(file, { purpose, onProgress, onPrepared, signal })` runs preparation then `POST /api/uploads` via XMLHttpRequest (real progress), validates the response DTO, normalizes errors to `ApiError`, and broadcasts the session-invalid event on 401 / disabled-account 403. `sendPreparedImage` uses the same pipeline for a pre-prepared blob.
- `src/components/uploads/image-uploader.tsx`: reusable controlled `ImageUploader` (preview, drag-and-drop, progress bar, optimise note, retry, replace, remove, avatar or card layout, accessible label/error/status wiring). Uses `next/image` with `i.ibb.co` allowed through `images.remotePatterns` in `next.config.ts`, and object URLs (`blob:`) for local previews.
- The shared profile editor is the first real consumer of `ImageUploader` with the `profile` purpose (`POST /api/uploads`, then `PATCH /api/me` attaches the returned upload id). Category/operator/waste/collection-proof uploads reuse the same `ImageUploader` with their own purpose in their feature sections.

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
