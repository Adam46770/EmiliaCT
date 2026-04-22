# TODO — Meeting Cost App

Ordered task list. Complete tasks top to bottom — each builds on the previous.

---

## 1. Project Bootstrap

- [ ] Create `index.html` with HTML5 boilerplate (`lang`, `charset`, `viewport`)
- [ ] Link `style.css` and `app.js` in `index.html`
- [ ] Add `<meta name="theme-color">` and apple touch icon placeholders
- [ ] Verify the file opens in Safari (iOS simulator or browser) without errors

---

## 2. HTML Structure — Views

- [ ] Create `view-setup` section (role selection screen)
- [ ] Create `view-active` section (live meeting screen)
- [ ] Create `view-settings` section (settings screen)
- [ ] Add `.hidden` CSS utility class — only one view visible at a time
- [ ] Implement `showView(id)` function in `app.js` to toggle views

---

## 3. CSS — Base & Tokens

- [ ] Define CSS custom properties in `:root` (colors, spacing, border-radius)
- [ ] Set `box-sizing: border-box` globally
- [ ] Set base `font-size: 16px` on `body` (prevents iOS zoom)
- [ ] Set single-column layout (`max-width`, `padding`, centered)
- [ ] Style `.hidden` class (`display: none`)

---

## 4. Role Tiles — Setup View

- [ ] Hardcode default roles in `app.js`:
  - Manager · 120 PLN/h
  - Senior · 100 PLN/h
  - Mid · 70 PLN/h
  - Junior · 50 PLN/h
- [ ] Render role tiles dynamically from the `roles` array
- [ ] Each tile: role name, `−` button, count display, `+` button
- [ ] `+` increments count; `−` decrements count (minimum 0)
- [ ] Display total hourly rate below tiles (`X PLN/h`)
- [ ] Display total participant count below tiles

---

## 5. CSS — Role Tiles

- [ ] Style role tile as a full-width card
- [ ] `−` and `+` buttons: minimum 48 × 48 px touch target
- [ ] Count display: large, bold, centered between buttons
- [ ] Active / pressed state on buttons (no hover-only styles)

---

## 6. Start Button

- [ ] Add Start button to setup view
- [ ] Make it sticky at the bottom of the viewport on mobile
- [ ] Disable Start button when all role counts are 0
- [ ] On tap → switch to `view-active` and start the timer

---

## 7. CSS — Start Button

- [ ] Full-width, large height (min 56 px)
- [ ] Sticky: `position: sticky; bottom: 0`
- [ ] Visually distinct accent color
- [ ] Disabled state styling (muted color, no pointer events)

---

## 8. Timer Logic

- [ ] Define `state` object with all timer fields:
  `startTime`, `pausedAt`, `totalPausedMs`, `isRunning`
- [ ] Implement `startMeeting()` — sets `startTime`, `isRunning = true`
- [ ] Implement `pauseMeeting()` — stores `pausedAt`, `isRunning = false`
- [ ] Implement `resumeMeeting()` — adds to `totalPausedMs`, clears `pausedAt`
- [ ] Implement `resetMeeting()` — clears all timer fields, returns to setup view
- [ ] Implement `getElapsedMs()` — returns `Date.now() - startTime - totalPausedMs`

---

## 9. Cost Calculation

- [ ] Implement `calcTotalHourlyRate()` — `sum(rate × count)` over all roles
- [ ] Implement `calcCost()` — `totalHourlyRate × (elapsedMs / 3_600_000)`
- [ ] Verify result is `0` when no time has elapsed

---

## 10. Render Loop

- [ ] Implement `render()` — updates all DOM elements in `view-active`
- [ ] Start loop with `setInterval(render, 300)` on meeting start
- [ ] Stop loop on pause and reset
- [ ] Resume loop on resume

---

## 11. Active Meeting View — DOM

- [ ] Large cost display element (`<output>` or `<div>`)
- [ ] Elapsed time display (`MM:SS` / `HH:MM:SS`)
- [ ] Stats line: participant count + hourly rate
- [ ] Pause/Resume button (label toggles based on `isRunning`)
- [ ] Reset button

---

## 12. Active Meeting View — Render

- [ ] Format cost with `Intl.NumberFormat` (PLN by default)
- [ ] Format elapsed time as `MM:SS` (switch to `HH:MM:SS` after 60 min)
- [ ] Update participant count from `state.roles`
- [ ] Update hourly rate from `state.roles`
- [ ] Toggle Pause/Resume button label correctly

---

## 13. CSS — Active Meeting View

- [ ] Cost display: largest text on screen (min 48 px, bold)
- [ ] Elapsed time: secondary size, muted color
- [ ] Stats line: small text, single line
- [ ] Buttons: full-width, min 56 px height, spaced apart
- [ ] Pause button and Reset button visually differentiated

---

## 14. localStorage — Persistence

- [ ] On every role count change → save `meetingCost:roles` to localStorage
- [ ] On currency change → save `meetingCost:settings` to localStorage
- [ ] On app start → load both keys and restore state
- [ ] Wrap all localStorage calls in `try/catch`
- [ ] Test: reload page → counts and currency are restored

---

## 15. Settings View

- [ ] Add Settings button/icon to setup view header
- [ ] In settings view: editable rate fields for each role
- [ ] In settings view: editable name fields for each role
- [ ] Currency selector: PLN / EUR / USD (`<select>`)
- [ ] Save changes immediately on input (`input` event, not a Save button)
- [ ] Back button → return to setup view

---

## 16. CSS — Settings View

- [ ] Input fields: min height 44 px, font-size 16 px
- [ ] Currency selector: full-width, styled consistently
- [ ] Back button: top-left, visually clear

---

## 17. Currency Integration

- [ ] Implement `formatCurrency(amount, currency)` using `Intl.NumberFormat`
- [ ] Apply formatter in render loop (cost display)
- [ ] Apply formatter in setup view (total hourly rate preview)
- [ ] Changing currency in settings updates all displays immediately

---

## 18. Edge Cases & Guards

- [ ] All role counts = 0 → Start button disabled, cost shows `0,00 PLN`
- [ ] Rapid `+/-` taps do not break the count (no negative values)
- [ ] Reset during active meeting clears timer and returns to setup
- [ ] localStorage unavailable (private mode) → app still works, silently skips save
- [ ] Page reload mid-meeting → does NOT auto-resume (timer state is not persisted)

---

## 19. Accessibility

- [ ] All buttons have visible labels or `aria-label`
- [ ] Cost `<output>` has `aria-live="polite"`
- [ ] Colour contrast meets WCAG AA (4.5:1 for normal text)
- [ ] Focus styles visible on all interactive elements (for desktop keyboard use)

---

## 20. Final QA Checklist

- [ ] Opens with `open index.html` — no server needed
- [ ] Works in Safari on iOS (no zoom, no layout breaks)
- [ ] Works in Chrome and Firefox on desktop
- [ ] Portrait and landscape orientation — layout intact
- [ ] Start → Pause → Resume → Reset full flow works correctly
- [ ] Cost increases continuously while running, freezes while paused
- [ ] Reload → role counts restored, currency restored
- [ ] No `console.log` or commented-out code in committed files
- [ ] No external scripts, fonts, or stylesheets loaded from CDN
