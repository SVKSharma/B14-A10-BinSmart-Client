<div align="center">

<h1 style="font-size: 3rem; font-weight: 800;">
	<img src="https://binsmart-svk.vercel.app/icon.svg" width="48" height="48" alt="Bin Smart icon" style="vertical-align: middle; margin-right: 0.3em;" /> Bin Smart / <font color="#155E43">Waste, collected better</font>
</h1>

<h3 style="font-size: 1.1rem; font-weight: 700;"><font color="#155E43">B14-A10 · Bin Smart · Smart Waste Collection & Recycling</font></h3>

<h2 style="font-size: 1.8rem; font-weight: 800;">Waste picked up. Value carried forward.</h2>

Request a pickup in minutes, follow every step from collection to payment, and see how your everyday waste moves back into the loop.

**Live Site:** <a href="https://binsmart-svk.vercel.app/" target="_blank" rel="noopener noreferrer">Open Bin Smart</a>

[![Live Site](https://img.shields.io/badge/Live%20Site-Bin%20Smart-155E43?style=for-the-badge)](https://binsmart-svk.vercel.app/)
[![Server API](https://img.shields.io/badge/Server%20API-Health%20Check-E56B4A?style=for-the-badge)](https://binsmart-server.vercel.app/api/health)

</div>

---

## 🔗 Project Links

| Resource | Link |
| --- | --- |
| 🌐 **Live website** | [binsmart-svk.vercel.app](https://binsmart-svk.vercel.app/) |
| ⚙️ **Live API** | [binsmart-server.vercel.app/api/health](https://binsmart-server.vercel.app/api/health) |
| 💻 **Client repository** | [SVKSharma/B14-A10-BinSmart-Client](https://github.com/SVKSharma/B14-A10-BinSmart-Client) |
| 🗄️ **Server repository** | [SVKSharma/B14-A10-BinSmart-Server](https://github.com/SVKSharma/B14-A10-BinSmart-Server) |

> **This is the frontend repository.** The Express + MongoDB API that powers Bin Smart lives in the [server repository](https://github.com/SVKSharma/B14-A10-BinSmart-Server). Run both projects locally for the full experience.

---

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">About Bin Smart</font></h2>

Bin Smart is a smart waste collection and recycling platform built with the Next.js App Router, React 19, TypeScript, Better Auth, TanStack Query, Tailwind CSS 4, Base UI/shadcn, Recharts, and a runtime API proxy. It gives households, collection operators, and city admins one shared place to move waste from the curb back into the recycling loop.

The public site turns live catalog data into a clear service guide: browse active waste categories and rates, check accepted examples, discover whether pickup is available in your area, and learn how to sort everyday materials before collection. Once signed in, each role gets a focused workspace: customers request pickups and track them through payment; operators schedule, collect, and record recycling; admins manage requests, catalog, locations, operators, and city-wide performance.

Every page is responsive, destructive actions ask for confirmation, loading and error states are honest, and the interface is built around one simple idea:

> **Request a pickup, follow the pickup, see it come full circle.**

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">♻️ How the Loop Works</font></h2>

| Role | What they do |
| --- | --- |
| **Customer** | Requests a pickup, tracks the request, pays the confirmed fee, and follows recycling updates. |
| **Operator** | Schedules the pickup, records actual collected weights, confirms the final fee, and records recycling outcomes. |
| **Admin** | Reviews and assigns requests, manages the catalog and accounts, and monitors platform-wide performance. |

1. The customer selects active waste categories, estimated weights, a service area, and a preferred pickup slot.
2. An admin reviews the request and assigns an active operator.
3. The operator confirms the pickup schedule, then records actual weights and the collection proof after pickup.
4. The server calculates the final fee. After the operator confirms it, the customer pays through SSLCommerz sandbox checkout.
5. The operator records recyclable and non-recyclable weights per item, and marks the request completed when every item is processed.

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">🌟 Key Features</font></h2>

- **Editorial public homepage:** Role-aware hero, live active categories, benefits, a five-step how-it-works guide, interactive sorting guide, recycling-awareness section, and a searchable service-area finder powered by active API areas.
- **Live services and waste categories:** `/services` lists active collection categories with rates and accepted examples. `/waste-categories` adds a shareable `?category=<slug>` details dialog, handling notes, and pickup actions. Inactive or deleted catalog rows never render.
- **Useful public information:** Original About Us, Privacy Policy, and Terms & Conditions pages with clear summaries, responsive layouts, and role-aware pickup calls to action.
- **Secure Better Auth accounts:** Email/password registration and sign-in plus Google OAuth. Public signup creates **Customer** accounts only; there is no role selector, no self-promotion, and no admin bootstrap route.
- **Customer onboarding and password flows:** Google customers add a Bangladeshi mobile number before pickup features unlock. Operators created by Admin receive a temporary password and must change it before using the workspace.
- **JWT-backed API access:** Better Auth issues a 15-minute EdDSA access JWT from `/api/auth/token`. The client keeps it only in module memory, attaches it as `Authorization: Bearer <token>`, refreshes it proactively, and retries once after a `401`.
- **Role-aware dashboard shell:** Customer, Operator, and Admin workspaces use dedicated route groups, guarded layouts, responsive sidebars and mobile sheets, breadcrumbs, notification bell, theme toggle, profile menu, and role-specific navigation.
- **Customer pickup wizard:** Five stages for categories, quantities, pickup details, review, and confirmation. It loads live active categories and areas, supports up to 20 categories, shows server-aligned fee previews, and allows an optional waste photo upload.
- **Customer request tracking:** Searchable, filterable, URL-synced request list and detail pages with timeline, operator and schedule details, collection proof, recycling summary, and reason-required cancellation while still eligible.
- **Online payments:** Pay Now opens SSLCommerz sandbox hosted checkout. The result page polls the authenticated server record, and payment history shows attempts, methods, statuses, failure reasons, and timelines. Browser query parameters are never trusted as payment proof.
- **AI recycling assistant:** Customer-only chat backed by Gemini with suggested prompts, formatted Markdown replies, in-memory conversation history, abortable requests, retry after failure, and clear guidance about what the assistant can and cannot know.
- **Operator scheduling and collection:** Assigned-request list and detail pages with schedule/reschedule actions, per-item actual weights, collection notes, proof photo upload, preview of the final fee, and final-fee confirmation.
- **Operator recycling and completion:** A recycling desk and workspace for paid requests. Operators split each collected item into recyclable and non-recyclable weights, choose an active recycling centre, add notes, and mark the request completed once every item is processed.
- **Admin request control:** Review all requests, inspect full customer, pickup, collection, recycling, and timeline details, then approve and assign an operator, reassign, reject with a reason, or cancel eligible requests.
- **Admin catalog management:** Create, edit, activate, deactivate, and safely delete waste categories with image upload, price per kg, accepted examples, search, filters, sorting, pagination, and in-use protection.
- **Admin locations management:** Manage service areas and recycling centres with active toggles, usage-aware delete guards, URL-synced search/filter/sort/pagination, and clean mobile tables.
- **Admin operator management:** Create operator accounts with temporary passwords, edit profile details and photos, activate or deactivate accounts, and delete only operators with no request history.
- **Live role dashboards:** Customer, Operator, and Admin overviews with real server-scoped metrics, zero-filled status lists, recent activity, and Recharts visualizations for requests, revenue, waste categories, recycling breakdown, service areas, and centre performance.
- **Notifications:** A topbar bell with unread badge, recent items, polling, and a shared inbox with All/Unread filters, URL-synced pagination, mark-as-read, mark-all-read, and role-safe internal links.
- **Profile and image uploads:** Self-profile editing for every role with ImgBB uploads, browser-side image compression, progress feedback, replace/remove support, and ownership validation on the server.
- **Polished states everywhere:** Dedicated loading skeletons, empty states, retryable errors, toast feedback, accessible dialogs, keyboard-friendly controls, URL-persisted list state, reduced-motion support, and light/dark themes.

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">🔐 Authentication & Security</font></h2>

Bin Smart uses **Better Auth** for sessions and the Better Auth **JWT plugin** for API access. Authentication runs inside the Express server, while the Next.js app keeps every request first-party.

1. A customer registers with name, email, Bangladeshi phone, and password, or continues with Google. Public registration always creates a `customer` account.
2. The browser talks to the Next.js origin only. `src/app/api/[...path]/route.ts` proxies `/api/*` to Express at runtime, so the Better Auth session cookie and Google OAuth callbacks stay first-party.
3. `GET /api/auth/token` exchanges that session cookie for a 15-minute EdDSA access JWT containing only the subject and session id — never role, email, or profile claims.
4. The client token manager fetches and caches the JWT in module memory only. It is never written to `localStorage`, `sessionStorage`, or a client-readable cookie.
5. `apiFetch` sends the JWT as `Authorization: Bearer <token>` on business API calls. On a `401`, it force-refreshes once and retries the request once; a second failure clears the session locally and broadcasts a session-invalid event.
6. Express verifies the JWT against its JWKS with `jose`, confirms the session is still active, and re-reads the database user on every request. Disabled accounts, revoked sessions, temporary-password operators, and incomplete customer profiles are blocked server-side.
7. Client guards only decide which screen to show and where to redirect. Roles, ownership, prices, fees, statuses, payment outcomes, and upload attachments are enforced by the Express API.

The API never trusts a browser-supplied role, user id, price, total, payment status, or file URL. Public signup cannot create staff accounts; admins are promoted manually, and operators are created by an admin.

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">🛠️ Technologies Used</font></h2>

- **Framework:** Next.js 16 App Router, React 19, React DOM
- **Language:** TypeScript 5 (strict mode)
- **Styling:** Tailwind CSS 4, shadcn/ui, Base UI, tw-animate-css
- **UI Components:** Base UI, shadcn/ui, Lucide React, Sonner toasts, Motion
- **Data Fetching:** TanStack React Query 5, Next.js Server Components, native `fetch`, runtime `/api/*` route-handler proxy
- **Forms & Validation:** React Hook Form, Zod 4, `@hookform/resolvers`
- **Authentication:** Better Auth, `better-auth/react`, Better Auth JWT client plugin
- **Charts:** Recharts 3
- **Markdown:** react-markdown, remark-gfm
- **Theming:** `next-themes`
- **Images:** Next Image, browser image compression, ImgBB uploads through the Express API
- **Utilities:** class-variance-authority, `cn`, Asia/Dhaka date formatting
- **Linting & Checks:** ESLint, `eslint-config-next`, `tsc --noEmit`

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">🧭 Routes</font></h2>

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Homepage with hero, live categories, sorting guide, and service-area finder |
| `/about` | Public | Story, principles, capabilities, and the three working roles |
| `/services` | Public | Active collection services with live rates and pickup actions |
| `/waste-categories` | Public | Searchable waste category directory and shareable details dialog |
| `/privacy`, `/terms` | Public | Plain-language privacy policy and terms |
| `/login` | Guest only | Email/password and Google sign-in |
| `/register` | Guest only | Customer registration with phone and password validation |
| `/complete-profile` | Customer onboarding | Add a mobile number for Google-created customers |
| `/change-password` | Signed in | Self password change and forced operator password change |
| `/auth/continue` | OAuth landing | Resolves the signed-in account and routes to the right destination |
| `/dashboard` | Customer | Customer overview with live stats, recent requests, and status summary |
| `/dashboard/request-pickup` | Customer | Five-stage pickup request wizard |
| `/dashboard/requests` | Customer | Searchable, filterable request history |
| `/dashboard/requests/[id]` | Customer | Request detail, schedule, collection, recycling, timeline, cancel and Pay Now |
| `/dashboard/payments` | Customer | Payment attempt history and details dialog |
| `/dashboard/payments/result` | Customer | Server-verified payment result with polling |
| `/dashboard/assistant` | Customer | Gemini-powered recycling assistant |
| `/dashboard/profile` | Customer | Customer profile editor and photo upload |
| `/operator/dashboard` | Operator | Operator overview with collection charts and category distribution |
| `/operator/requests` | Operator | Assigned requests list |
| `/operator/requests/[id]` | Operator | Assigned request detail, scheduling, collection, and final fee |
| `/operator/recycling` | Operator | Paid and completed requests recycling desk |
| `/operator/recycling/[id]` | Operator | Per-item recycling workspace and completion |
| `/operator/profile` | Operator | Operator profile editor and photo upload |
| `/admin/dashboard` | Admin | Platform overview with cards, Recharts charts, and snapshot tables |
| `/admin/requests` | Admin | All requests with filters and lifecycle status |
| `/admin/requests/[id]` | Admin | Request review, approve/assign, reassign, reject, and cancel |
| `/admin/categories` | Admin | Waste categories CRUD with pricing, images, and usage guards |
| `/admin/operators` | Admin | Operator accounts list and creation |
| `/admin/operators/[id]` | Admin | Operator detail, assignment stats, activation, and deletion |
| `/admin/areas` | Admin | Service area management |
| `/admin/recycling-centers` | Admin | Recycling centre management |
| `/admin/profile` | Admin | Admin profile editor and photo upload |
| `/notifications` | Any signed-in role | Shared notification inbox inside the role-matched shell |
| `/unauthorized`, `/access-denied` | Public | Polished 401 and 403 recovery pages |

Custom `not-found`, `error`, and `global-error` boundaries replace default framework error screens.

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">🔌 API Integration</font></h2>

The browser never calls the Express origin directly. `src/app/api/[...path]/route.ts` proxies every `/api/*` request to the server at runtime using `API_URL`, while `src/lib/api.ts` attaches the Bearer access token to business calls.

| Method | Endpoint | Auth | Used for |
| --- | --- | --- | --- |
| `ALL` | `/api/auth/*` | Session cookie via `authClient` | Sign-up, sign-in, Google OAuth, sign-out, session lookup |
| `GET` | `/api/auth/token` | Session cookie | Mint the 15-minute access JWT |
| `GET` | `/api/public/categories`, `/api/public/areas` | Public | Homepage, services, category explorer, pickup wizard |
| `GET`, `PATCH` | `/api/me` | Bearer JWT | Current identity, role, onboarding state, and self-profile |
| `POST` | `/api/me/complete-profile`, `/api/me/change-password` | Bearer JWT | Google phone onboarding and password change |
| `POST` | `/api/uploads` | Bearer JWT | Profile, category, operator, waste, and collection-proof images |
| `GET`, `POST` | `/api/notifications*` | Bearer JWT | Inbox, unread count, mark one read, mark all read |
| `GET` | `/api/customer/dashboard` | Bearer JWT | Customer overview |
| `GET`, `POST` | `/api/customer/requests*` | Bearer JWT | Create, list, view, and cancel own pickup requests |
| `POST` | `/api/customer/requests/:id/pay` | Bearer JWT | Start or resume SSLCommerz sandbox checkout |
| `GET` | `/api/customer/payments*` | Bearer JWT | Payment history, details, and result polling |
| `POST` | `/api/ai/chat` | Bearer JWT | Recycling assistant chat |
| `GET`, `POST` | `/api/operator/requests*` | Bearer JWT | Assigned requests, schedule, collection, and final fee |
| `GET`, `PUT` | `/api/operator/recycling*` | Bearer JWT | Recycling desk, active centres, item processing, and completion |
| `GET` | `/api/operator/dashboard` | Bearer JWT | Operator overview |
| `GET`, `POST` | `/api/admin/requests*` | Bearer JWT | Review, approve, assign, reassign, reject, and cancel |
| `ALL` | `/api/admin/categories*`, `/api/admin/areas*`, `/api/admin/recycling-centers*`, `/api/admin/operators*` | Bearer JWT | Catalog, location, and operator management |
| `GET` | `/api/admin/dashboard` | Bearer JWT | Admin overview and analytics |

Full API documentation, data models, security rules, and response conventions are available in the [server repository](https://github.com/SVKSharma/B14-A10-BinSmart-Server).

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">📂 Project Structure</font></h2>

```text
bin-smart-client/
├── public/
│   └── images/                 # Local hero, about, and category illustrations
├── src/
│   ├── app/
│   │   ├── (public)/           # Home, About, Services, Categories, Privacy, Terms
│   │   ├── (auth)/             # Login, Register, Complete profile, Change password
│   │   ├── (customer)/         # Customer dashboard and pickup/payment workflow
│   │   ├── (operator)/         # Assigned requests, collection, and recycling
│   │   ├── (admin)/            # Catalog, locations, operators, requests, analytics
│   │   ├── (app)/              # Shared authenticated pages such as Notifications
│   │   ├── auth/continue/      # OAuth landing and role routing
│   │   ├── api/[...path]/      # Request-time /api/* proxy to Express
│   │   ├── unauthorized/       # 401 recovery page
│   │   ├── access-denied/      # 403 recovery page
│   │   ├── globals.css         # Design tokens and base styles
│   │   ├── layout.tsx          # Root metadata, fonts, and providers
│   │   ├── error.tsx           # Route error boundary
│   │   ├── global-error.tsx    # Root error boundary
│   │   ├── not-found.tsx       # Custom 404 page
│   │   └── icon.svg            # Bin Smart brand mark
│   ├── components/
│   │   ├── admin/              # Catalog, location, operator, and request managers
│   │   ├── assistant/          # Recycling assistant chat UI
│   │   ├── auth/               # Login, register, onboarding, password views
│   │   ├── brand/              # Logo mark and wordmark
│   │   ├── customer/           # Pickup wizard, requests, payments, Pay Now
│   │   ├── dashboard/          # Shells, cards, charts, tables, filters, dialogs
│   │   ├── operator/           # Scheduling, collection, recycling workspaces
│   │   ├── notifications/      # Notification bell and inbox
│   │   ├── profile/            # Shared self-profile editor
│   │   ├── public/             # Public header, footer, sections, legal pages
│   │   ├── ui/                 # Base UI/shadcn primitives
│   │   ├── uploads/            # Image uploader with preview and progress
│   │   ├── providers.tsx       # Query, theme, and auth providers
│   │   └── theme-toggle.tsx
│   ├── hooks/                  # React Query hooks and shared client hooks
│   ├── lib/                    # API clients, auth token manager, DTOs, schemas
│   └── providers/              # AuthProvider lifecycle and session handling
├── .env.example
├── eslint.config.mjs
├── next.config.ts
├── package.json
└── tsconfig.json
```

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">🚀 Getting Started</font></h2>

Follow these steps to run the Bin Smart client locally.

### 1. Requirements

- Node.js 22+
- npm
- The [Bin Smart server](https://github.com/SVKSharma/B14-A10-BinSmart-Server) running locally on `http://localhost:4000`

### 2. Clone the repository

Using HTTPS:

```bash
git clone https://github.com/SVKSharma/B14-A10-BinSmart-Client.git
cd B14-A10-BinSmart-Client
```

Using SSH:

```bash
git clone git@github.com:SVKSharma/B14-A10-BinSmart-Client.git
cd B14-A10-BinSmart-Client
```

### 3. Install dependencies

```bash
npm install
```

### 4. Create the environment file

Create `.env.local` in the project root:

```bash
API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

| Variable | Required | Description |
| --- | --- | --- |
| `API_URL` | Yes at runtime | Server-only Express origin used by the `/api/*` proxy and public server fetches. It is read at request time, so the app can build without it, but API requests return `503 API_NOT_CONFIGURED` until it is set. |
| `NEXT_PUBLIC_APP_URL` | No | Safe public origin of this app; reserved for public app metadata. Never put server secrets in a `NEXT_PUBLIC_*` variable. |

### 5. Configure Google OAuth

Google OAuth is configured on the Express server. Add this authorized redirect URI in the Google Cloud console:

```text
http://localhost:3000/api/auth/callback/google
```

### 6. Start the development server

```bash
npm run dev
```

### 7. Open your browser

Navigate to [http://localhost:3000](http://localhost:3000).

Make sure the [Bin Smart server](https://github.com/SVKSharma/B14-A10-BinSmart-Server) is running on `http://localhost:4000`, or update `API_URL` to point at another running API.

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">🧪 Available Scripts</font></h2>

```bash
npm run dev        # Start the Next.js development server
npm run build      # Create a production build
npm run start      # Serve the production build
npm run lint       # Run ESLint
npm run typecheck  # Run the TypeScript checker
```

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">🩺 Troubleshooting</font></h2>

- **`503 API_NOT_CONFIGURED` from `/api/*`:** `API_URL` is missing from the running environment. Add it to `.env.local` and restart `npm run dev`.
- **`502 SERVICE_UNAVAILABLE` from `/api/*`:** the client cannot reach the Express origin in `API_URL`. Confirm the server is running on that URL and port.
- **Google sign-in returns `redirect_uri_mismatch`:** add the exact callback URL `http://localhost:3000/api/auth/callback/google` to the Google OAuth client used by the server.
- **Signed-in session disappears after changing the API:** cookies are first-party to the Next.js origin and proxied to `API_URL`. Keep the server's `BETTER_AUTH_URL` on the same origin as the client and sign in again after switching databases or API origins.

<h2 style="font-size: 1.5rem; font-weight: 800;"><font color="#155E43">✅ Project Notes</font></h2>

- Public registration creates **Customer** accounts only — there is no admin or operator signup option. Admin accounts are promoted manually in MongoDB Atlas; operators are created by Admin with a temporary password and a forced first password change.
- The Express API is the single security boundary. Client guards only route people to the right screen; role, ownership, price, fee, status, payment, and upload checks always come from the server.
- The access JWT lives only in module memory. It is refreshed before expiry and cleared on logout, session invalidation, password change, and disabled-account responses.
- Every payment success is decided by server-side gateway verification. The result page only displays the authenticated server record and never trusts `?status=` or other browser query parameters.
- The AI assistant cannot read account, request, payment, fee, or analytics records, and conversations are kept in memory only. Reloading the page clears the chat.
- Browser uploads are validated and compressed before upload; the server accepts only JPEG, PNG, and WebP images up to 4 MB and 40 MP, stores them through ImgBB, and validates ownership before attaching them to records.
- Money is shown in BDT from integer poisha and weights are shown in kilograms from integer grams. User-facing dates and times use the Asia/Dhaka calendar day.
- Public contact details and social destinations in `src/lib/public-config.ts` are marked placeholders until official accounts exist.

Thank you for exploring Bin Smart. This project was built for the **B14-A10** assignment while extending the baseline with role-based dashboards, a complete pickup-to-recycling workflow, server-verified sandbox payments, secure JWT-backed API access, live analytics, and a responsive Circular City interface.

---

<div align="center">

Built with 💚 by <a href="https://github.com/SVKSharma">Showvik</a>

</div>
