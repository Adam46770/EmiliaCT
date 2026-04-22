# CLAUDE.md — Meeting Cost App

Coding rules for the AI agent working on this project.

---

## Project Identity

This is a **static, frontend-only** web app. There is no backend, no build step, no framework.
Every file served is plain HTML, CSS, or JavaScript.
The single source of truth for product requirements is `README.md`.

---

## Technology Constraints

| Allowed | Forbidden |
|---|---|
| Vanilla JavaScript (ES2020+) | React, Vue, Angular, Svelte, or any other framework |
| Plain CSS | Tailwind, Bootstrap, CSS-in-JS |
| Native browser APIs | npm packages, bundlers (Webpack, Vite, Rollup) |
| `localStorage` | IndexedDB, cookies, any remote storage |
| `Intl.NumberFormat` | Custom currency formatting libraries |

Do not introduce `package.json`, `node_modules`, or any build tooling.
The app must open correctly with `open index.html` in a browser — no server required.

---

## File Structure

Keep the project flat and minimal:

```
index.html       ← single HTML entry point, all views live here
style.css        ← all styles
app.js           ← all JavaScript logic
README.md
CLAUDE.md
```

Do not split JavaScript across multiple files unless a single file exceeds ~600 lines.
Do not create separate files for utilities, helpers, or constants.

---

## JavaScript Rules

### State

The timer state lives in a single plain object:

```js
const state = {
  roles: [],          // [{ name, rate, count }]
  startTime: null,    // timestamp (ms) or null
  pausedAt: null,     // timestamp (ms) or null
  totalPausedMs: 0,   // accumulated paused duration
  isRunning: false,
  currency: 'PLN',
};
```

Do not split state across multiple variables or use a reactive store.

### Timer logic

Always calculate elapsed time from timestamps, never with incremental counters:

```js
// correct
const elapsed = Date.now() - state.startTime - state.totalPausedMs;

// forbidden
let elapsedSeconds = 0;
setInterval(() => elapsedSeconds++, 1000);
```

### Cost formula

```js
function calcCost() {
  const totalHourlyRate = state.roles.reduce((s, r) => s + r.rate * r.count, 0);
  const elapsedMs = Date.now() - state.startTime - state.totalPausedMs;
  return totalHourlyRate * (elapsedMs / 3_600_000);
}
```

Never mutate this formula. Any change to billing logic must be discussed first.

### Render loop

Use a single `setInterval` (or `requestAnimationFrame`) that calls one `render()` function.
Update frequency: **250–500 ms**. Do not create multiple intervals.

```js
let renderLoop = null;

function startLoop() {
  renderLoop = setInterval(render, 300);
}

function stopLoop() {
  clearInterval(renderLoop);
  renderLoop = null;
}
```

### localStorage

Read on app start, write on every state change. Use these exact keys:

```
meetingCost:roles      ← JSON array of role objects
meetingCost:settings   ← JSON object { currency }
```

Wrap all localStorage calls in try/catch — private browsing may block writes.

### No async code

There are no API calls. Do not add `fetch`, `async/await`, or Promises unless a future
requirement explicitly introduces them.

---

## HTML Rules

- One HTML file (`index.html`). All views are rendered from it.
- Use semantic elements: `<main>`, `<section>`, `<button>`, `<output>`.
- Do not use `<table>` for layout.
- Every interactive element must have a visible label or `aria-label`.
- Do not use inline `style=""` attributes — use CSS classes instead.
- Views are toggled with a CSS class (e.g. `hidden`), not by injecting/removing DOM nodes.

---

## CSS Rules

- Mobile-first: base styles target small screens, `@media (min-width: 640px)` for desktop.
- Minimum font size **16 px** everywhere — prevents iOS Safari auto-zoom on inputs.
- Buttons: minimum touch target **48 × 48 px**.
- No `hover` styles as primary interaction — they are invisible on touch screens.
- No CSS animations with `duration > 200ms` on the critical path.
- The Start button must be sticky at the bottom of the viewport on mobile.
- Use CSS custom properties for colors and spacing so they are easy to change:

```css
:root {
  --color-accent: #1a73e8;
  --color-bg: #ffffff;
  --color-text: #111111;
  --space-md: 16px;
  --radius: 12px;
}
```

---

## UI / UX Rules

### Views

The app has two primary views and one optional view:

| ID | Name | Trigger |
|---|---|---|
| `view-setup` | Role selection | App load / Reset |
| `view-active` | Live meeting | Start tapped |
| `view-settings` | Settings | Settings icon tapped |

Only one view is visible at a time. Toggle via class, never `display` manipulation in JS.

### Role tiles

Each role tile renders:
- Role name
- Decrement button (`−`)
- Current count (displayed, not an input field)
- Increment button (`+`)

Count cannot go below **0**. Do not add an upper limit unless specified.

### Active meeting view

Priority order (top → bottom):
1. **Live cost** — largest element on screen, updated every render tick
2. Elapsed time — secondary, human-readable (`MM:SS` or `HH:MM:SS`)
3. Stats line — participant count + hourly rate, small text
4. Control buttons — Pause/Resume + Reset

Do not add extra information to the active view without explicit instruction.

---

## Currency Formatting

Always use `Intl.NumberFormat`. Never build a custom formatter.

```js
function formatCurrency(amount, currency = 'PLN') {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
```

Supported values for `currency`: `'PLN'`, `'EUR'`, `'USD'`. No others unless specified.

---

## What Not To Build

Do not implement any of the following unless the user explicitly requests it:

- User accounts or authentication
- Backend / API calls
- Meeting history or logs
- Per-participant name entry
- Notifications or sounds
- Dark mode
- PWA manifest or service worker
- Analytics or tracking

If a request would add scope beyond the MVP described in `README.md`, ask for
confirmation before writing any code.

---

## Code Style

- No TypeScript. Plain `.js` only.
- No JSDoc comments. Self-documenting names are preferred.
- No comments that describe *what* the code does — only *why* when non-obvious.
- `const` by default; `let` only when reassignment is needed; never `var`.
- Early returns over nested `if` blocks.
- Functions should do one thing. If a function name requires "and", split it.
- Maximum function length: ~30 lines. Extract only when a function is reused.

---

## Testing

There is no test suite. Manual testing checklist before any commit:

1. Open `index.html` in Safari (iOS simulator or real device if possible).
2. Increment/decrement all role counts — cost preview updates correctly.
3. Start → cost starts increasing → Pause → cost freezes → Resume → cost continues.
4. Reset → all state clears, returns to setup view.
5. Reload page → last role counts and currency setting are restored from localStorage.
6. Rotate device — layout does not break.

---

## Git Discipline

- Commit after each logical unit of work (not after each file save).
- Commit message format: imperative mood, ≤72 characters.
  - Good: `Add pause/resume timer logic`
  - Bad: `fixed stuff`, `WIP`, `changes`
- Do not commit `console.log` statements.
- Do not commit commented-out code.
