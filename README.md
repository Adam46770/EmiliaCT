# Meeting Cost App

A minimal, mobile-first web application that calculates the real-time cost of a meeting. Runs entirely in the browser — no backend required.

## Overview

Open the app → select how many people are in each role → click Start → watch the live meeting cost.

No names, no individual entries, no complexity.

## Technology Stack

| Layer | Technology |
|---|---|
| Structure | HTML |
| Styling | CSS (mobile-first) |
| Logic | Vanilla JavaScript |
| Persistence | localStorage |
| Hosting | GitHub Pages |

**Primary target:** Safari on iPhone  
**Secondary target:** Desktop browsers

## UX Flow

```
1. Open app          → land on main screen
2. Select team       → set count per role using +/- tiles
3. Start meeting     → tap "Start"
4. Watch live cost   → big cost number, timer, stats
5. Stop / Reset      → Pause, Resume, or Reset
```

### Role Selection Screen

```
[ Manager   -  2  + ]
[ Senior    -  3  + ]
[ Mid       -  5  + ]
[ Junior    -  1  + ]

         Total: 850 PLN/h

         [ START ]
```

### Active Meeting Screen

```
         1 234,56 PLN
         ──────────────
         00:32:14
         11 participants · 850 PLN/h

         [ PAUSE ]   [ RESET ]
```

## Data Model

Roles are defined as counts, not individuals:

```js
roles = [
  { name: "Manager", rate: 120, count: 2 },
  { name: "Senior",  rate: 100, count: 3 },
  { name: "Mid",     rate:  70, count: 5 },
  { name: "Junior",  rate:  50, count: 1 },
]

totalParticipants = sum(count)          // 11
totalHourlyRate   = sum(rate * count)   // 850
```

## Cost Calculation

```
meetingCost = totalHourlyRate × elapsedTimeInHours

elapsedTimeInHours = (Date.now() - startTime - totalPausedMs) / 3_600_000
```

Time is always derived from timestamps (`Date.now()`), never from incremental counters.

## Timer State Machine

| State field | Type | Description |
|---|---|---|
| `startTime` | timestamp | When the meeting started |
| `pausedAt` | timestamp \| null | When the last pause began |
| `totalPausedMs` | number | Accumulated paused milliseconds |
| `isRunning` | boolean | Whether the timer is active |

**Transitions:**

- **Start** → set `startTime`, `isRunning = true`
- **Pause** → store `pausedAt`, `isRunning = false`
- **Resume** → add `Date.now() - pausedAt` to `totalPausedMs`, clear `pausedAt`, `isRunning = true`
- **Reset** → clear all fields

The render loop updates the UI every ~250–500 ms.

## Views

| View | Contents |
|---|---|
| **Main (default)** | Role tiles with +/−, total hourly rate, Start button |
| **Active meeting** | Large live cost, elapsed time, participant count, hourly rate, Pause / Reset |
| **Settings (optional)** | Edit role names, edit hourly rates, select currency |

## localStorage

```
meetingCost:roles     → role definitions (name, rate) + last used counts
meetingCost:settings  → selected currency
```

No backend, no sync, no accounts.

## Currency

Uses the built-in `Intl.NumberFormat` API:

```js
new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })
```

Supported currencies: **PLN**, **EUR**, **USD**

## Mobile Design Principles

- Large, thumb-friendly buttons
- Single-column layout
- No hover interactions
- Minimum font size 16 px (prevents iOS auto-zoom)
- Sticky Start button at the bottom of the screen
- High-contrast UI

## Performance

- No frameworks → instant load
- Minimal JS bundle
- UI updates ~4 times per second
- No heavy animations

## MVP Scope

**Must have:**

- [x] Role-based participant counting (no individual entries)
- [x] Hourly rate per role
- [x] Start / Pause / Resume / Reset controls
- [x] Live cost calculation from timestamps
- [x] localStorage persistence
- [x] Mobile-friendly UI

## Future Extensions

- Presets (e.g. "Weekly Standup")
- Cost-per-minute view
- Dark mode
- PWA — Add to Home Screen
- Cost threshold alerts (e.g. alert when cost exceeds 500 PLN)

## Hosting

The app is a static site deployed via **GitHub Pages**.  
No build step required — open `index.html` directly in any browser.
