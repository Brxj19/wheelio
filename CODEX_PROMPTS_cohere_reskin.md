# Codex prompts — SigFleet: run the project, then reskin the frontend to the Cohere design system

Two prompts. Run **Prompt 1** first and confirm the app is up and you can log in. Only then run **Prompt 2** (the reskin), one phase at a time, checking `npm run build` after each phase.

Repo facts Codex must not re-derive (stated so it doesn't guess wrong):
- Frontend = **React 18 + Vite + Tailwind v3 + plain JS/JSX** (no TypeScript). Frontend scripts are **only** `dev`, `build`, `preview` — there is **no `lint` script**, so the build gate is `npm run build`.
- Backend = FastAPI + SQLAlchemy (async) + Alembic + Celery; needs **MySQL 8 + MongoDB 7 + Redis** running.
- Global stylesheet is `frontend/src/styles.css`; Tailwind theme is `frontend/src/tailwind.config.js`; shared axios client is `frontend/src/services/api.js`; routing is `frontend/src/App.jsx`.
- Seeded logins (README): `admin@sigfleet.com / Admin@123`, `ravi@sigfleet.com / Manager@123`, `amit@example.com / Customer@123`.

---

## PROMPT 1 — Get the project running and verify it (do this first)

```
You are working in the SigFleet vehicle-rental repo. Goal: get the whole app running locally on macOS (Apple Silicon) with hot reload, then verify it, then write docs/RUN-NOTES.md. Do NOT change any application code in this task — only create env files, run services, and write notes.

Stack facts (do not re-derive): backend is FastAPI + SQLAlchemy async + Alembic + Celery, needs MySQL 8, MongoDB 7, Redis. Frontend is React 18 + Vite + Tailwind v3 + plain JS/JSX; frontend scripts are only dev/build/preview (there is NO lint script).

Use this dev setup (datastores in Docker, backend + frontend native, so the Vite dev server proxy to localhost:8000 works and you get hot reload):

1. Datastores via Docker. Start ONLY mysql, mongodb, redis from docker-compose.yml and publish their ports to localhost so a native backend can reach them:
   docker compose up -d mysql mongodb redis
   Then confirm each is healthy (docker compose ps). If the compose file only `expose`s these (no host ports), create a docker-compose.override.yml that maps 3306->3306, 27017->27017, 6379->6379 to localhost, and bring them up with the override. Do not edit docker-compose.yml itself.

2. Backend (native):
   cd backend
   python3 -m venv venv && source venv/bin/activate
   pip install -r requirements.txt
   cp .env.example .env
   Edit backend/.env so the URLs point at localhost and the dockerized creds:
     MYSQL_URL=mysql+aiomysql://zoomuser:zoompass@127.0.0.1:3306/zoomcar
     MONGODB_URL=mongodb://mongouser:mongopass@127.0.0.1:27017/zoomcar_docs?authSource=admin
     REDIS_URL=redis://127.0.0.1:6379/0
     SECRET_KEY=<any 32+ char string>
   SMTP and GEMINI_API_KEY can stay as placeholders for now (OTP email + chatbot will be degraded but the app runs). Note that in RUN-NOTES.
   Then:
     alembic upgrade head
     python app/seed.py
     uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   Confirm http://localhost:8000/api/docs returns the Swagger UI.

3. Frontend (native, separate terminal):
   cd frontend
   npm install
   npm run dev
   This serves on http://localhost:5173 and proxies /api and /uploads to http://localhost:8000 (see vite.config.js).

VERIFY (all must pass):
- http://localhost:8000/api/docs loads.
- http://localhost:5173 loads the SigFleet home page with no console errors.
- Log in at the frontend as admin@sigfleet.com / Admin@123 and reach the admin dashboard; then as amit@example.com / Customer@123 and see vehicles/bookings.
- In a separate run, `cd frontend && npm run build` completes with no errors.

Then write docs/RUN-NOTES.md documenting: the exact commands you ran, the override file if you created one, any placeholder env values and what they degrade, the seeded login table, and how to stop everything (docker compose down). Report which verify steps passed and paste any errors you hit verbatim. Do not modify application code.
```

> Alternative "just see it" path (no hot reload, production build behind nginx): `cp .env.example .env` then `docker compose up --build`, open `http://localhost:3001`. First boot ~3 min for migrate + seed. Use the dev setup above for the reskin work, since you need hot reload and a reachable `localhost:8000`.

---

## PROMPT 2 — Reskin the entire frontend to the Cohere design system (phased)

Paste the **preamble + Phase 0** first. After Codex finishes a phase and `npm run build` is green, paste the next phase. Keeping it phased is deliberate — one prompt for all ~70 pages drifts.

### Preamble (paste once, at the top of the first phase)

```
You are reskinning the SigFleet frontend to the "Cohere" design system described in DESIGN-cohere.md (provided). This is a PRESENTATION-ONLY change. Absolute rules for every phase:

- Do NOT change behavior: keep all routes (App.jsx), data fetching (TanStack Query), the shared axios client (services/api.js) and its interceptors, auth flow (context/AuthContext.jsx), guards, business logic, props, and API shapes EXACTLY as they are. Only change markup/className/CSS/tokens and, where needed, layout structure.
- Do NOT touch the backend, alembic, or any *Api.js data calls. Do NOT rename routes or components' public exports.
- Plain JS/JSX, React 18, Tailwind v3. Tailwind v3 PURGES class names it can't see as full static strings — never build class names dynamically (no `bg-${x}` or `text-${color}-500`); use complete static strings or a lookup map of full strings.
- Fonts are proprietary in the spec; use the documented fallbacks: Display -> "Space Grotesk", Body/UI -> "Inter", Mono labels -> "Space Mono". Load them via the Google Fonts <link> in index.html.
- The Cohere system is LIGHT-canvas-default. Dark is a *layout band* device (deep green #003c33 / navy #071829 full-width sections), not a global dark theme. Don't introduce a global dark mode; the existing `.dark` hooks in styles.css can stay dormant.
- Coral (#ff7759) is ONLY for editorial taxonomy chips and small warm accents — never a primary CTA or broad surface fill. Primary CTAs are near-black (#17171c) pills. No heavy drop shadows; depth comes from surface alternation, thin hairline borders (#d9d9dd), and rounded media cards.
- After EVERY phase, run `cd frontend && npm run build` and fix any error before stopping. There is no lint script — build is the gate. Then list the files you changed and a 3-bullet visual self-check against the Do/Don't list in DESIGN-cohere.md.

Token mapping (old -> new) to apply consistently:
- brand red `#E31837` / `sigfleet` / `text-sigfleet` / `bg-sigfleet`  ->  near-black `#17171c` for primary actions/text-emphasis; use deep-green `#003c33` for dark feature bands. Red is fully removed except where it must stay semantic (destructive/error -> use `#b30000`).
- font-display (Plus Jakarta Sans) -> Space Grotesk (display). Inter stays as body/UI. Add Space Mono for uppercase technical/category labels.
- generic rounded cards -> radius scale xs 4 / sm 8 / md 16 / lg 22 / xl 30 / pill 32 from the spec; major media cards use 22px, chips/cards 8px, CTAs are 32px pills.
```

### Phase 0 — Design-system foundation (do this and stop)

```
Phase 0: establish the foundation. No page redesign yet.

1. Copy DESIGN-cohere.md into the repo as frontend/DESIGN.md (so the team and future agents have the spec in-tree).

2. index.html: replace the current Google Fonts <link> with:
   https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600&family=Space+Mono:wght@400;700&display=swap

3. frontend/tailwind.config.js: replace the theme.extend with the Cohere tokens:
   colors: {
     primary:'#17171c', ink:'#212121', 'cohere-black':'#000000',
     'deep-green':'#003c33', 'dark-navy':'#071829',
     'soft-stone':'#eeece7', 'pale-green':'#edfce9', 'pale-blue':'#f1f5ff',
     hairline:'#d9d9dd', 'border-light':'#e5e7eb', 'card-border':'#f2f2f2',
     muted:'#93939f', slate:'#75758a', 'body-muted':'#616161',
     'action-blue':'#1863dc', 'focus-blue':'#4c6ee6',
     coral:'#ff7759', 'coral-soft':'#ffad9b', 'form-focus':'#9b60aa', error:'#b30000',
   },
   fontFamily: {
     sans:['Inter','ui-sans-serif','system-ui'],
     display:['"Space Grotesk"','Inter','ui-sans-serif','system-ui'],
     mono:['"Space Mono"','ui-monospace','monospace'],
   },
   borderRadius: { xs:'4px', sm:'8px', md:'16px', lg:'22px', xl:'30px', pill:'32px' },
   spacing: { section:'80px' },
   Keep darkMode:'class' and the forms plugin. Keep a `sigfleet` alias mapped to '#17171c' temporarily so nothing breaks before pages are migrated, then remove it at the end of the reskin.

4. frontend/src/styles.css: rewrite the base layer for the new system — white canvas default (#ffffff), ink body text (#212121), Inter body / Space Grotesk for .font-display, Space Mono for a new .font-mono-label (uppercase, 14px, letter-spacing .28px). Restyle the shared .input and .label classes: rectangular inputs, 1px hairline border, focus border #9b60aa + focus ring #4c6ee6, 12–16px padding. Update .price-marker/.car-marker/.skip-link to near-black/Cohere colors (drop the red). Keep the existing keyframes/utilities; just recolor.

5. Create reusable primitives in src/components/ui/ (new folder), each a small JSX component using ONLY static Tailwind classes, matching DESIGN.md component specs:
   - Button.jsx with variants: primary (near-black pill, 12px 24px, rounded-pill), secondary (underlined text link), pill-outline (1px border, rounded-xl). variant defaults to primary.
   - Card.jsx (white, rounded-sm or rounded-lg via a `media` prop, thin card-border, no shadow).
   - Chip.jsx (editorial coral taxonomy chip: active = coral fill + dark text, inactive = coral outline + pale fill).
   - Field.jsx (label + input pair using .label/.input).
   - Section.jsx (max-width container with the 80px vertical rhythm).
   - DarkBand.jsx (full-width deep-green or navy band via a `tone` prop: 'green'|'navy', white text, rounded-lg inner content).
   - AnnouncementBar.jsx (full-width black 36px strip, centered microcopy + underlined link + close button).
   - AgentConsoleCard.jsx (near-black product-mockup panel: title, small status chips, prompt field, response card — STRUCTURE ONLY, no invented dashboard data; use placeholder skeleton surfaces).
   - TrustLogoStrip.jsx (centered caption + row of monochrome logo placeholders, wide spacing, no boxes).
   Export them from src/components/ui/index.js.

Then run `cd frontend && npm run build`, fix errors, and stop. Do not migrate any page yet. List changed files and confirm the build is green.
```

### Phase 1 — Global shell

```
Phase 1: restyle the global shell using the Phase 0 primitives. Do not change navigation targets or auth logic.
Files: components/layout/Navbar.jsx (three-zone: logo left, centered menu, sign-in/CTA right), components/layout/SigFleetLogo.jsx (monochrome near-black), the footer (build a footer-newsletter block: coral "AI moves fast"-style label, white headline on near-black, muted legal microcopy, single-line email field + arrow submit — wire it to whatever the existing footer did, or static if it was static), AnnouncementBar mounted above the nav, components/layout/Sidebar.jsx + ManagerSidebar.jsx, components/layout/NotificationBell.jsx, and the shells/layouts: pages/admin/AdminLayout.jsx, pages/manager/ManagerLayout.jsx, pages/user/DashboardShell.jsx, pages/auth/AuthLayout.jsx, pages/static/StaticShell.jsx.
Apply: white canvas, near-black pill CTAs, hairline dividers, Space Grotesk for display headings, Space Mono uppercase labels for section/nav markers. Sidebars: flat, bordered, no red. Then npm run build, fix, list files, 3-bullet self-check, stop.
```

### Phase 2 — Public + auth pages

```
Phase 2: public-facing + auth pages, using primitives.
- HomePage.jsx: monumental Space Grotesk hero declaration on white canvas, then a hero composition (hero-photo-card beside an AgentConsoleCard), a TrustLogoStrip far below, 3-column capability cards, and an image-led / deep-green CTA band before the footer. Keep all existing data/search wiring.
- VehicleListingPage.jsx + components/search/SearchBar.jsx + FilterSidebar.jsx + components/vehicle/VehicleCard.jsx: cards at 8px/22px radius, white surfaces, near-black pills, coral reserved for category chips only. Map view markers already handled in styles.css.
- VehicleDetailPage.jsx, CityPage.jsx, WishlistPage.jsx, and the marketing/static pages (AboutPage, HowItWorksPage, BecomeManagerPage, ContactPage [use contact-form-card], InsurancePage, SafetyPage, LegalPages, NotFoundPage, UnauthorizedPage).
- Auth pages (pages/auth/*): render forms inside a contact-form-card style white rounded panel; near-black pill submit; keep PasswordStrengthMeter logic, only restyle.
Then npm run build, fix, list files, 3-bullet self-check, stop.
```

### Phase 3 — Customer dashboard pages

```
Phase 3: pages/user/* and pages/booking/* (Dashboard, RentalHistory, TrackRental, Profile, KYC, Notifications, Reviews, Support, Wallet; MyBookings, BookingDetails, BookingConfirm, Payment, BookingSuccess, WriteReview) plus components/reviews/ReviewCard.jsx and components/common/Pagination.jsx (pagination uses action-blue per spec). Flat bordered cards, hairline rules, near-black pills, mono labels for stat/section markers. Keep all data/query/mutation logic untouched. npm run build, fix, list files, self-check, stop.
```

### Phase 4 — Manager pages

```
Phase 4: pages/manager/* (Dashboard, Vehicles, Add/EditVehicle, Bookings, Inspection, ActiveTrips, Earnings, Profile, Payouts, Availability + BlockDatesPanel, Statistics). Earnings/Statistics charts (Recharts): recolor series to the token palette — near-black, deep-green, action-blue, slate; no red. Tables get the research-table treatment (tall white rule-separated rows, hairline dividers). Keep all logic. npm run build, fix, list files, self-check, stop.
```

### Phase 5 — Admin pages + cleanup

```
Phase 5: pages/admin/* (Dashboard, Users, VehicleManagers, Vehicles, ManageVehicles, KYC, Support, Coupons, Categories, Analytics, DataPages, CreateManager). Dense admin tables -> research-table styling; Analytics charts recolored to tokens. Restyle components/agent/DailyBriefBanner.jsx, components/chatbot/ChatbotWidget.jsx, components/help/HelpAssistantWidget.jsx to match (near-black/agent-console aesthetic, coral only as small accent).
Cleanup: grep the whole src/ for any remaining `sigfleet`/`#E31837`/`text-red`/`bg-red` brand usages and migrate them; then remove the temporary `sigfleet` alias from tailwind.config.js and confirm nothing breaks. Final `npm run build`. Report a full list of every file changed across all phases and a final self-check against DESIGN.md Do/Don't. Stop.
```
```

---

### Notes on using these

- The `.codex/hooks.json` runs a local `graphify hook-check` before Bash calls; if you want Codex to navigate via your semantic graph, tell it `/graphify` first (per `AGENTS.md`). It's optional for the reskin.
- After the reskin, regenerate the graph: `graphify update .`
- If a phase's diff gets too large for one Codex turn, split it by sub-folder (e.g. Phase 5 admin tables vs. admin charts) — same rules apply.
