# CulinaryCode UI

Frontend for [CulinaryCode](../culinary-code), a personal cookbook. Next.js 15 (App Router),
React 19, TypeScript, Tailwind CSS 4.

## Features

### Browse and search (`/search`)
- A title search box works as a plain GET form, so it runs without client JavaScript.
- A sidebar filters by cuisine and tag. Filters combine with the search text, and changing one
  keeps the others.
- Results come 12 per page, with Previous and Next.
- When nothing matches, the page says so and distinguishes an empty catalogue from no matches.

### Recipe detail (`/recipe/[id]`)
- Shows the title, description, cuisine, times, servings, ingredients, numbered steps with
  timers, and tags.
- The owner gets Edit and Delete. Delete asks for confirmation first.
- A private recipe that isn't yours shows the 404 page.

### Create and edit recipes (`/recipe/create`, `/recipe/[id]/edit`)
- **Ingredient table:**
  - Name typeahead from the catalogue. Prefix matches rank first, and picking one fills in its
    default unit.
  - A quantity, a unit select and notes for each line.
  - Enter adds a new row and moves focus to it.
- **Steps:** add and remove steps, each with an optional timer.
- **Tags:** a multi-select with curated suggestions. Typing a new name creates that tag.
- A cuisine select, times, servings, and a "Publish" checkbox. The form has no image URL
  field yet, even though the API accepts one.
- Errors from the API show under the field they belong to.

### Meal plans (`/meal-plan`, `/meal-plan/[id]`)
- **Plan list:**
  - Newest first, showing each plan's date range and entry count.
  - The plan that covers today is highlighted.
- **Create form:** defaults to this Monday to Sunday and the name "Week of {date}". It checks
  that the end date isn't before the start date.
- **Grid:**
  - On desktop, a table with days as columns and meals as rows, one table per week. Today's
    column is highlighted.
  - On phones, a stacked list of days.
- **Adding an entry:**
  - Each cell has an Add button that opens a dialog with that day and meal already filled in.
  - The recipe picker searches the server as you type, shows each recipe's cuisine, and marks
    your own recipes "Yours".
  - Servings (optional) and notes.
- **Editing an entry:** change servings and notes, move it to another day or meal, or remove
  it. Entries whose recipe was made private show "Recipe no longer available".
- **Plan settings:** rename or change dates. If the API rejects shrinking the dates, its
  message shows inline. Delete asks for confirmation first.
- **Dates** are computed in UTC and never shift by a day in time zones west of UTC.

#### Auto-fill
- An Auto-fill button in the plan header opens a dialog. The button is disabled when no empty
  slots are left from today on.
- **Options:**
  - meal-type checkboxes (dinner by default)
  - include published recipes
  - tag
  - cuisine
  - maximum total time
  - from and to dates. From defaults to the later of your local today and the plan's start.
- The result reports "Added N meals" and how many slots were left empty, with a suggestion to
  loosen the filters. The grid refreshes behind the dialog.

### Accounts
- Register, log in, "Sign in with Google", and log out from the header.
- The header session menu and nav adapt to whether you're signed in.
- A dismissible notice appears when a Google sign-in was linked to an existing account.
- Pages that write data (creating and editing recipes, meal plans) redirect to login when
  you're signed out.

### Accessibility
- Native `<dialog>` elements, which trap focus, close with Esc, and return focus to the button
  that opened them.
- Labelled inputs, grouped checkboxes (`fieldset`/`legend`), and `aria-label`s on icon-only
  buttons.
- Errors are announced with `role="alert"` and results with `role="status"`.
- Text colours pass a WCAG AA contrast check (`scripts/check-contrast.mjs`).
- Responsive layout down to phone width, including a hamburger nav.

## Routes

| Route | Description |
|---|---|
| `/` | Home |
| `/search` | Browse and filter recipes |
| `/recipe/[id]` | Recipe detail |
| `/recipe/create`, `/recipe/[id]/edit` | Recipe form (signed in) |
| `/meal-plan` | Plan list + create (signed in) |
| `/meal-plan/[id]` | Plan grid (signed in) |
| `/login`, `/register` | Auth |

`/recipe/import` and `/meal-plan/grocery-list` are linked in the nav but not built yet.

## Running Locally

```bash
npm install
npm run dev     # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

### Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_ORIGIN` | `http://localhost:8090` | Origin of the [backend](../culinary-code). Server-only — never exposed to the browser. |

The browser never calls the backend directly. Every request goes to `/api/*` on this app's
own origin, and the `rewrites()` in `next.config.ts` proxies it to `API_ORIGIN`. That keeps the
backend's `JSESSIONID` cookie first-party when the two are deployed on different domains
(Vercel vs Railway); as a third-party cookie Safari would drop it. The same proxy covers the
Google OAuth round trip (`/api/oauth2/...`, `/api/login/oauth2/...`).

Server Components call `API_ORIGIN` directly and forward the incoming request's cookies via
`cookies()` from `next/headers`. Both branches live in `src/lib/api/client.ts`.

## Checks

No test framework. `scripts/check-dates.mjs` and `scripts/check-contrast.mjs` are standalone
assert scripts (`node scripts/<name>.mjs`).
