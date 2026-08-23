# CulinaryCode UI

The frontend for [CulinaryCode](../culinary-code) — a personal cookbook app. Built with Next.js 15 (App Router), React 19, and Tailwind CSS 4.

## Tech Stack

- **Framework:** Next.js 15.5 (App Router), React 19
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS 4 (via `@tailwindcss/postcss`), custom utility classes in `globals.css`
- **Icons:** react-icons
- **Animation:** framer-motion (installed, not yet used)
- **Linting:** ESLint 9 with `eslint-config-next`

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout — renders <Header/> + container
│   ├── page.tsx                # Home page (hero image + welcome copy)
│   ├── globals.css             # Tailwind import + shared utility classes (buttons, form fields)
│   ├── recipe/
│   │   ├── [id]/page.tsx       # Recipe detail page — stub ("Viewing Recipe")
│   │   ├── create/page.tsx     # Create-recipe page, renders CreateRecipeForm
│   │   └── not-found.tsx       # 404 for /recipe/*
│   └── search/page.tsx         # Search page — stub
└── components/
    ├── Header.tsx               # Top nav with responsive hamburger menu
    ├── Sidebar.tsx               # Cuisines sidebar — stub, unused
    ├── CreateRecipeForm.tsx      # Recipe creation form (name, description, steps, times, notes)
    ├── IngredientTable.tsx       # Dynamic add/remove ingredient rows (name, qty, unit, notes)
    └── MultiSelect.tsx           # Reusable tag/multi-select input with create-new-tag support
```

## Pages / Routes

| Route | Status | Description |
|---|---|---|
| `/` | Implemented | Landing page with hero image and welcome text |
| `/recipe/create` | Implemented (UI only) | Full recipe creation form: name, description, prep/cook time, servings, method, ingredients table, cuisine tags |
| `/recipe/[id]` | Stub | Placeholder — intended to show recipe detail |
| `/search` | Stub | Placeholder — intended for recipe search |
| Header links to `/recipe/import`, `/meal-plan`, `/meal-plan/grocery-list` | Not implemented | Referenced in nav but no corresponding pages exist yet |

## Key Components

- **`CreateRecipeForm`** — controlled form with `onSubmit` currently just logging `FormData` to the console; not yet wired to the backend API.
- **`IngredientTable`** — client-side state for a dynamic list of ingredient rows (add/remove), with a unit `<select>`.
- **`MultiSelect`** — generic tag picker (used for recipe cuisines) supporting keyboard entry, removable tags, and ad-hoc "Create +" tags; renders hidden inputs so selections post with the form.
- **`Header`** — responsive nav (full nav on `sm+`, hamburger toggle below) linking to Create, Import, Meal Plan, Search, and Grocery List.

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_ORIGIN` | `http://localhost:8090` | Origin of the [backend](../culinary-code). Server-only — never exposed to the browser. |

The browser never calls the backend directly. Every request goes to `/api/*` on this app's
own origin, and the `rewrites()` in `next.config.ts` proxies it to `API_ORIGIN`. That is what
keeps the backend's `JSESSIONID` session cookie first-party once the two are deployed on
different domains (Vercel vs Railway) — as a third-party cookie Safari would drop it outright.
The same proxy covers the Google OAuth round trip, which is why both `/api/oauth2/...` and
`/api/login/oauth2/...` live under `/api` on the backend.

Server Components fetch through the same client module, but their requests originate in Node
and so never pass through the rewrite: those calls use `API_ORIGIN` directly and forward the
incoming request's cookies by hand via `cookies()` from `next/headers`. Both branches live in
`src/lib/api/client.ts`.

Other scripts:
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint

## Current State / Notes

This is an early-stage UI, largely scaffolded and not yet connected to the [CulinaryCode backend](../culinary-code):
- **No API integration** — no `fetch`/`axios` calls or environment-based API URL config exist anywhere in `src/`. The create-recipe form only logs to the console on submit.
- `/recipe/[id]` and `/search` are placeholder pages with no real content.
- `Sidebar` component exists but isn't rendered anywhere.
- Several nav links (Import, Meal Plan, Grocery List) point to routes that don't exist yet.
- No authentication UI, despite the backend having a stub login endpoint.
- No tests or CI configuration.
