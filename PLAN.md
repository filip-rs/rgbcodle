# RGBcodle rewrite: SvelteKit + Svelte 5, new design, full feature set

> The implementer is **GLM 5.3**. GLM: read the whole file before you start, then do it phase by phase. Don't commit this file to `main`; it's fine on the `sveltekit-rewrite` branch.

## Context

RGBcodle (https://rgbcodle.vercel.app, repo `filip-rs/rgbcodle`) is a daily colour guessing game inspired by Hexcodle and Wordle. You see today's colour and have to guess its exact `r,g,b` values. Right now it's three static files (`index.html`, `script.js`, `style.css`) and it has some problems:

- Bugs in `script.js`: hint entries are inserted above the `<h3>` instead of into `.guess-list` (`addGuessToHint`, line 52), an empty string passes validation and counts as 0 (line 72), decimals are accepted, and errors use `alert()`.
- Nothing persists. Refreshing wipes your guesses, and there are no stats, streaks or sharing.
- The daily seed is `Math.sin` on a date number, which is a weak PRNG.
- The design is a navy phone card on a dotted background. Filip doesn't like it.
- **Licensing**: `fonts/` holds Fontfabric **trial** fonts (Panton). The trial EULA (`fonts/FF Trial EULAt ver1.0.pdf`, section 03) forbids embedding them in publicly accessible web pages and forbids redistributing them, which the public repo does. They have to go.

The goal is a full rewrite in SvelteKit with Svelte 5 runes. It should have the features people expect from a Wordle-style daily game (persistence, stats, streaks, share, archive, practice, hard mode, settings, help), a much better design, and it should deploy to the existing Vercel project.

Decisions already made with Filip:

- **Client-only.** No database or backend. All state lives in `localStorage`. Static and prerendered where possible.
- **Design direction: "Neutral studio".** Neutral grey canvas with zero hue, one big split swatch, quiet UI, light and dark themes.
- **Fonts: Unbounded + Outfit** (details below). No monospace, nothing that looks like a nerd font. Filip feels strongly about this, so don't swap fonts on your own.

---

## Ground rules for GLM

### Svelte 5 only (this matters most)

Your training data is full of Svelte 4. Don't use it. Before writing components, read https://svelte.dev/llms-small.txt (or `llms-medium.txt`). If the official Svelte MCP server is available in your harness, run its `svelte-autofixer` on every component you write.

| Use                                                                 | Never use                                                                      |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `let x = $state(0)`, `$derived(...)`, `$derived.by(() => ...)`      | `$:` reactive statements                                                       |
| `let { a, b = 1 } = $props()`                                       | `export let`                                                                   |
| `onclick={fn}`, `onkeydown={fn}`                                    | `on:click`, `on:keydown`                                                       |
| callback props (`onsubmit`)                                         | `createEventDispatcher`                                                        |
| `{#snippet}` + `{@render children()}`                               | `<slot>`                                                                       |
| `import { page } from '$app/state'`                                 | `$app/stores`                                                                  |
| shared state as classes with `$state` fields in `*.svelte.ts` files | `writable()` stores for new code                                               |
| `<svelte:window onkeydown={...}>`                                   | `window.addEventListener` inside components (except where needed in `onMount`) |

Use `$effect` sparingly. If an event handler can do the work (saving after a submit, for example), do it in the handler and not in an effect.

### Code style

- TypeScript strict. `pnpm check` must report 0 errors and 0 warnings.
- No comments that narrate the code (`// Function to get the button`). Only comment the non-obvious _why_.
- Keep dependencies minimal. Allowed at runtime: `@lucide/svelte`, `@fontsource-variable/unbounded`, `@fontsource-variable/outfit`. Dev: whatever `sv create` adds plus `@sveltejs/adapter-vercel`. No Tailwind, no UI kits, no date libraries, no zod, no confetti library, no lodash.
- Plain CSS: design tokens in `src/app.css`, everything else in scoped `<style>` blocks.

### Deslop / humanize (required, Filip asked for this)

Use the **`humanize` skill** (Filip also calls it "deslop"). Its file is `/home/filip/.pi/agent/skills/humanize/SKILL.md`. Read the whole thing before you use it; it points to `~/.pi/agent/AGENTS.md` for Filip's voice.

- Put **every user-facing string** in `src/lib/copy.ts`. Help modal text goes in there too, as structured data. Components import from it and contain no inline prose. That way the humanize pass only has to touch one file.
- Run the humanize skill on `src/lib/copy.ts`, `README.md`, the `<meta>` description, and every commit message and PR description you write.
- Tone: short, casual, a little dry. British spelling, **"colour"** (that's what Filip's README uses). No em dashes anywhere in the copy. No exclamation-mark spam, no "Awesome!", no "✨".
- Example lines to set the register (humanize them further if needed): `"Got it in 3."`, `"First try. Suspicious."`, `"Not this time. It was rgb(212, 87, 140)."`, `"Fill in all three numbers"`, `"You already tried that one"`, `"Copied"`, `"Next colour in 04:12:09"`.

### Git workflow

- Before touching anything: `git switch -c sveltekit-rewrite`. Never commit to `main`.
- Commit at the end of each phase. Messages get humanized, end with your attribution line if your harness adds one.
- **Ask Filip before `git push`.** Pushing creates a Vercel preview deployment, which is public.

---

## Stack

- SvelteKit (latest) + Svelte 5, created with `pnpm dlx sv create`. Pick the **minimal** template, **TypeScript**, and the add-ons **prettier, eslint, vitest, playwright**. pnpm is installed.
- **Node:** Filip has Node v20.20.2 locally. If `sv`/Vite refuses that version, stop and tell Filip to upgrade (`sudo pacman -S nodejs npm`). Don't hack around it.
- `@sveltejs/adapter-vercel` in `svelte.config.js` (replaces adapter-auto).
- Icons: `@lucide/svelte` (the Svelte 5 package, not `lucide-svelte`). Icons are 20px with 1.75 stroke.
- Fonts via Fontsource, self-hosted (Google Fonts CDN is not allowed):
  - `@fontsource-variable/unbounded` → `--font-display: 'Unbounded Variable', system-ui, sans-serif;`. Only for the wordmark, the result headline and big stat numbers. Weight 700–800.
  - `@fontsource-variable/outfit` → `--font-ui: 'Outfit Variable', system-ui, sans-serif;`. Everything else, **including the RGB numbers** in tiles (weight 600). Tiles are fixed-width and centred, so proportional digits are fine there. For the ticking countdown, use `font-variant-numeric: tabular-nums`. If Outfit doesn't have `tnum`, wrap each digit in an inline-block span with a fixed width so the text doesn't jitter.
  - Check the package names with `pnpm view <name> version`. If a `-variable` package doesn't exist, use `@fontsource/<name>` and import weights 400/500/600 (Outfit) and 700/800 (Unbounded).
  - Fonts are only ever referenced through those two tokens, so swapping later is a one-line change.
  - **Banned fonts:** Inter, Roboto, Poppins, Montserrat, DM Sans, Manrope, Space Grotesk, Plus Jakarta Sans, Geist, Bricolage Grotesque, Syne, Instrument Sans/Serif, Fraunces, Playfair, and **every monospace font** (JetBrains Mono, Fira Code, IBM Plex Mono, Space Mono, Geist Mono, etc.). No Nerd Font glyphs.

---

## File layout

```
src/
  app.html                 inline <script> in <head> sets data-theme from localStorage before paint (no flash)
  app.css                  reset, tokens (both themes), font imports, base typography
  lib/
    copy.ts                ALL user-facing strings + help content
    game/                  pure TS, no Svelte, no DOM, fully unit tested
      constants.ts         MAX_GUESSES=6, EPOCH, CLOSE=10, FAR=50, SITE='rgbcodle.vercel.app'
      types.ts             RGB, Channel, Tier, ChannelFeedback, GuessFeedback, Status, Mode, Result
      rng.ts               hash32 (FNV-1a), mulberry32
      date.ts              puzzleNumberFor(date), dateForPuzzle(n), msUntilNextPuzzle(now)
      puzzle.ts            dailyColor(n), randomColor()
      color.ts             toHex, toOklab, deltaE, matchPercent, readableText, nearestName
      css-names.ts         the 148 CSS named colours as [name, RGB] (drop duplicate grey/gray spellings)
      feedback.ts          evaluateChannel, evaluateGuess, isWin
      input.ts             pure draft reducer (typing, backspace, cursor, nudge, carry-over)
      parse.ts             parsePasted("rgb(1, 2, 3)" | "1,2,3" | "1 2 3") → RGB | null
      share.ts             buildShareText(...)
      stats.ts             computeStats(dailyResults, todayN)
      *.test.ts            next to each module
    state/
      storage.ts           safe get/set JSON with try/catch + shape validation, versioned keys
      settings.svelte.ts   Settings class ($state fields, persisted)
      results.svelte.ts    Results class: daily + archive maps, practice record
      game.svelte.ts       Game class (wraps pure logic, holds $state)
      toasts.svelte.ts     toast queue
    components/
      Header.svelte  Logo.svelte  Swatch.svelte  Board.svelte  GuessRow.svelte  Tile.svelte
      DraftRow.svelte  Keypad.svelte  ResultPanel.svelte  Countdown.svelte  GameView.svelte
      Dialog.svelte  HelpDialog.svelte  StatsDialog.svelte  SettingsDialog.svelte
      Histogram.svelte  Toggle.svelte  Segmented.svelte  Toasts.svelte
  routes/
    +layout.ts             export const prerender = true; export const trailingSlash = 'never';
    +layout.svelte         header, dialogs, toasts, <svelte:head> meta
    +page.svelte           daily game
    practice/+page.svelte  unlimited random colours
    archive/+page.svelte   list of past puzzles
    archive/[n]/+page.ts   export const prerender = false; validate n (positive int, else error(404))
    archive/[n]/+page.svelte
    +error.svelte
static/
  favicon.svg  apple-touch-icon.png  icon-192.png  icon-512.png  og.png  manifest.webmanifest  robots.txt
e2e/                       Playwright specs
vercel.json
```

`GameView.svelte` is the one game screen (swatch + board + keypad/result). Daily, archive and practice all render it with a different `Mode` and target.

---

## Game spec (implement exactly this)

### Daily puzzle

- Puzzle #1 is **2024-10-18**, the day the original went live. `EPOCH = Date.UTC(2024, 9, 18)`.
- The day comes from the player's **local calendar date** (like Wordle). Compute the day difference on UTC timestamps built from the local Y/M/D, never by subtracting local `Date`s, because DST will break it:
  ```ts
  export function puzzleNumberFor(d: Date): number {
  	return (
  		Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 86_400_000) + 1
  	);
  }
  ```
  Test vectors: 2024-10-18 → 1, 2026-12-08 → **782**. Consecutive days across EU DST (2025-03-30) and US DST (2025-03-09) differ by exactly 1.
- `msUntilNextPuzzle(now)` = `new Date(y, m, d + 1).getTime() - now.getTime()`.
- Target colour, keyed on the puzzle number (so the archive is trivial):
  ```ts
  export function hash32(s: string): number {
  	// FNV-1a
  	let h = 0x811c9dc5;
  	for (let i = 0; i < s.length; i++) {
  		h ^= s.charCodeAt(i);
  		h = Math.imul(h, 0x01000193);
  	}
  	return h >>> 0;
  }
  export function mulberry32(seed: number): () => number {
  	let a = seed >>> 0;
  	return () => {
  		a = (a + 0x6d2b79f5) >>> 0;
  		let t = a;
  		t = Math.imul(t ^ (t >>> 15), t | 1);
  		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  	};
  }
  export function dailyColor(n: number): RGB {
  	const rand = mulberry32(hash32(`rgbcodle:${n}`));
  	return {
  		r: Math.floor(rand() * 256),
  		g: Math.floor(rand() * 256),
  		b: Math.floor(rand() * 256)
  	};
  }
  ```
  Add a test that pins `dailyColor(1..5)` and `dailyColor(782)` to their current outputs, so nobody changes the sequence by accident.
- `randomColor()` (practice) uses `crypto.getRandomValues`.

### Guessing and feedback

- 6 guesses. Each guess is three integers 0–255. You win when all three channels are exact.
- Per channel, `diff = target - guess`:

  | |diff| | tier | shown as | tile |
  |---|---|---|---|
  | 0 | `exact` | check icon | green |
  | 1–10 | `close` | single arrow towards target | amber |
  | 11–50 | `near` | single arrow | neutral |
  | > 50 | `far` | double arrow (`ChevronsUp/Down`) | neutral |

  Arrows point the way the player needs to move (target higher → up).

- **Hard mode**: every non-exact channel becomes `near` (just direction, no amber, no double arrows) and match % stays hidden until the game ends. Hard mode can only be switched on or off when the current daily has 0 guesses or is finished. Whatever it is at the first guess is stored with that result.
- **Match %**: OKLab ΔE (standard sRGB → linear → LMS → OKLab, from bottosson.github.io/posts/oklab). `match = exact ? 100 : min(99, round(100 * clamp(1 - ΔE / 0.5, 0, 1)))`. So black vs white = 0, identical = 100, and a non-exact guess never shows 100.
- Duplicate guess: reject it with the toast "You already tried that one". It doesn't use up a try.
- Loss: after 6 non-winning guesses, reveal the target.

### Draft input (pure reducer in `input.ts`, fully unit tested)

`Draft = { cells: [string, string, string]; cursor: 0 | 1 | 2; fresh: [boolean, boolean, boolean] }`

- Typing digit `d` into the cursor cell:
  - If the cell is `fresh` (prefilled), the digit replaces the value.
  - Otherwise append it if the result has ≤ 3 digits and is ≤ 255.
  - Once the cell has 3 digits, or `value * 10 > 255`, move the cursor to the next cell (auto-advance).
  - If you can't append and the cell is full: move to the next cell and type there. On the last cell, return `error: 'range'` (the UI shakes the cell).
- Backspace: delete the last char. If the cell is already empty, move left and delete there.
- ArrowLeft/ArrowRight/Tab/Shift+Tab move the cursor. Tapping a cell sets the cursor.
- ArrowUp/ArrowDown change the value by ±1 (Shift: ±10), clamped to 0–255. An empty cell counts as 0.
- **Carry-over** (setting, default on): after a guess, the next draft is prefilled with that guess (all cells `fresh`), with the cursor on the first non-exact channel.
- Submit with any empty cell → toast "Fill in all three numbers". Leading zeros get normalised on submit.
- Paste anywhere in the game → `parsePasted`. If it parses, fill the draft.
- The global keydown handler ignores events when a dialog is open or when Ctrl/Meta/Alt is held (so browser shortcuts still work).

### Persistence (`localStorage`, every read wrapped in try/catch with shape validation; bad data falls back to defaults)

- `rgbcodle:settings` → `{ v: 1, theme: 'system'|'light'|'dark', hard: boolean, highContrast: boolean, carryOver: boolean, seenHelp: boolean }`
- `rgbcodle:results` → `{ v: 1, daily: Record<number, Result>, archive: Record<number, Result> }`, where `Result = { guesses: RGB[], status: 'playing'|'won'|'lost', hard: boolean }`. `daily[n]` is only written while `n` is today's puzzle. Playing an old puzzle writes to `archive[n]`.
- `rgbcodle:practice` → `{ v: 1, current: { target: RGB, guesses: RGB[], status } | null, played: number, won: number, dist: number[] }`
- Save straight after each submit (in the handler, not an effect).
- Listen for the `storage` event so two open tabs don't overwrite each other's daily result.

### Stats (`computeStats`, derived from `daily` only and never stored as counters)

- played (won + lost), win %, distribution for 1..6 plus losses.
- **Current streak**: walk back from today. If today is unplayed or still in progress, start from yesterday. Count consecutive `won` results and stop at the first gap or loss.
- **Max streak**: longest run of consecutive won puzzle numbers.
- Test the edge cases: empty history, today still playing, a gap day, a loss, a single win.

### Share (`buildShareText`)

```
RGBcodle #782 4/6
🟨⬆️⏬ 71%
🟩🟨⬇️ 93%
🟩🟩🟨 98%
🟩🟩🟩
rgbcodle.vercel.app
```

- exact 🟩, close 🟨, near ⬆️/⬇️, far ⏫/⏬. The winning row has no %.
- Hard mode: `4/6*`, and only 🟩 ⬆️ ⬇️ are used. Loss: `X/6`, plus a final line `best 97%`.
- High contrast: 🟧 for exact, 🟦 for close.
- Archive: `RGBcodle #123 (archive) 3/6`. Practice: `RGBcodle practice 3/6`.
- Button: use `navigator.share` on touch devices when it exists, otherwise `navigator.clipboard.writeText` and the toast "Copied". If both fail, show the text in a selectable textarea in the dialog.
- Snapshot-test the exact strings.

---

## Features and screens

1. **Daily (`/`)**: the main game. Header shows `#782`. A first-time visitor (`!seenHelp`) gets the help dialog automatically.
2. **End of game**: `ResultPanel` replaces the keypad and empty board rows collapse. It shows the headline (win: "Got it in N.", loss: the reveal), the target as `rgb(...)` and `#hex`, the closest CSS colour name (nearest by OKLab), the best match %, and buttons for **Share**, **Stats** and **Practice**, plus a `Countdown` to the next colour. When the countdown hits 0 on `/`, re-initialise the game for the new puzzle number.
3. **Stats dialog**: four numbers (Played, Win %, Streak, Best) in Unbounded. A horizontal histogram for 1–6 and ✕, with today's bar in the exact-green. Share button and countdown when today is finished.
4. **Help dialog**: the rules in a few lines, with three real `Tile` examples (exact, close, far). Credits Hexcodle and Wordle as the inspiration, with links.
5. **Settings dialog**:
   - Theme: System / Light / Dark (`Segmented`)
   - Hard mode `Toggle` (disabled, with a one-line reason, while today's game is in progress)
   - High contrast tiles
   - Carry over last guess
   - "Reset all data" (confirm first)
   - GitHub link
6. **Practice (`/practice`)**: random colours with unlimited games and a "New colour" button. Stats are kept separately (played, won, distribution) and never affect daily stats. One extra setting only on this page: **live preview** (default off). When it's on, the guess half of the swatch updates as you type.
7. **Archive (`/archive`)**: puzzles #1 to yesterday, newest first, grouped by month with month headers. Each entry is a small tile with the number and date. Unplayed: outlined. Finished (daily or archive): filled with that colour and a `3/6` or `✕` badge. Clicking goes to `/archive/[n]`.
8. **Archive game (`/archive/[n]`)**: the same `GameView` with mode `archive`. If n is today, `goto('/')`. If n is in the future (computed client-side) or less than 1, show "That one isn't out yet". If `daily[n]` exists, show it finished and read-only. Doesn't affect streaks.
9. **Toasts**: top centre, small pill, auto-dismiss after 2 s, `aria-live="polite"`. Never use `alert()`.
10. **Meta**: title `rgbcodle`, description (humanized), `og:image` `/og.png` (1200×630), `theme-color` for both schemes, `manifest.webmanifest` (name, icons, `display: standalone`, neutral background colour) so it's installable. **No service worker** (stale-cache bugs on a daily game are worse than having no offline mode).
11. **404 / error page**: one line plus a link home.

---

## Design spec: "Neutral studio"

Why it looks like this: colour perception shifts with the colours around it, so everything around the swatch has **zero chroma**. The only hues in the UI are the target colour, guess colours, the tile state colours and three tiny channel dots.

### Tokens (`app.css`, `[data-theme=light|dark]` on `<html>`)

```
light: --bg oklch(0.965 0 0)  --surface oklch(0.995 0 0)  --surface-2 oklch(0.925 0 0)
       --line oklch(0.87 0 0)  --text oklch(0.2 0 0)  --text-dim oklch(0.47 0 0)
dark:  --bg oklch(0.18 0 0)   --surface oklch(0.215 0 0)  --surface-2 oklch(0.27 0 0)
       --line oklch(0.32 0 0)  --text oklch(0.95 0 0)  --text-dim oklch(0.68 0 0)
tiles: --exact oklch(0.72 0.17 150)  --close oklch(0.83 0.15 85)
       high contrast: --exact oklch(0.70 0.19 45)  --close oklch(0.62 0.15 245)
channel dots: --ch-r oklch(0.63 0.22 27)  --ch-g oklch(0.70 0.18 145)  --ch-b oklch(0.55 0.20 262)
radii: swatch 16px, tiles 10px, keys 10px, pills 999px.  spacing: 4 8 12 16 24 32.
motion: --ease cubic-bezier(.2,.8,.2,1); durations 120–400ms.
```

Tile text colour comes from `readableText(bg)`: dark text when OKLab L > 0.62, otherwise light. Swatch labels use the same rule.

### Hard bans (anti-slop)

No gradients. No glassmorphism or `backdrop-filter`. No glows or neon. No stacked shadows (one subtle shadow on dialogs only). No purple accent. No emoji in the UI chrome (emoji only appear in share text). No marketing hero, feature grid or footer essay. No dotted or patterned background. No all-caps body text. No random rotations or bouncy springs.

### Layout

- **Mobile first.** Single column, `max-width: 460px`, centred, height `100dvh` as a CSS grid: `header / swatch (1fr, min 96px, max 38dvh) / board / keypad`. It has to fit a 375×667 screen **without scrolling**. Under `max-height: 720px`, shrink tiles to 36px and keys to 44px.
- **Desktop ≥ 900px:** two columns, 48px gap. Left: a square swatch, `min(70vh, 560px)`. Right: board + keypad/result. Vertically centred.
- **Header (52px):** left is the `Logo` (a mark of three overlapping circles in `--ch-r/g/b` with `mix-blend-mode: screen` in dark and `multiply` in light, then the wordmark `rgbcodle` in Unbounded 800 at 20px with -0.02em tracking). Next to it, `#782` in `--text-dim`, or `practice` / `#123 · archive`. Right: icon buttons with 40px hit areas and `aria-label`s: Archive (`Calendar`), Practice (`Shuffle`), Stats (`ChartNoAxesColumn`), Help (`CircleHelp`), Settings (`Settings`).
- **Swatch:** a rounded rect with a 1px `--line` border.
  - Before any guess, the target fills all of it, with a small corner label `today`.
  - After the first guess, the right half slides in (clip-path, 400ms) showing the latest guess, labelled with its `r, g, b`. A 2px `--bg` divider separates the halves.
  - **On a win, the divider fades and the halves merge into one swatch.** That's the win moment, so no confetti.
  - On a loss, the target half's label reveals its values.
- **Board:** columns `28px | R | G | B | 44px`. A header row has the channel letters, each with a 6px channel dot, plus `match`.
  - Always 6 rows while playing. Empty rows are dim outlined tiles. The draft row has solid borders, and its cursor cell gets a 2px `--text` border and a blinking caret.
  - Submitted rows show a 28px mini swatch of the guess, three tiles (value in Outfit 600 at 20px, plus a 14px Lucide icon: `Check`, `ArrowUp`/`ArrowDown`, `ChevronsUp`/`ChevronsDown`), and the match %.
  - Reveal: tiles flip on rotateX, staggered 120ms per channel, then the % fades in.
- **Keypad:** two rows, at least 44px tall.
  - Row 1: `1 2 3 4 5 6 7 8 9 0`
  - Row 2: backspace (wide, Lucide `Delete`), `Minus`, `Plus`, `Enter` (wide, `--text` background with `--bg` text)
  - Keys use `--surface-2` and `scale(.96)` while pressed. `−`/`+` nudge the cursor cell by 1.
- **Dialogs:** native `<dialog>` + `showModal()`. Max width 420px, `--surface` background, 16px radius, close button top right. Closes on Esc and on backdrop click, and focus returns to the opener.
- `Toggle` = `button role="switch" aria-checked`. `Segmented` = radio group.
- **Motion:** with `prefers-reduced-motion: reduce`, turn off the flips, slide, shake and merge. State changes become instant.
- **Favicon:** the three-circle mark as SVG. **og.png:** logo + a row of 5 daily swatches. Make it by screenshotting a temporary route with Playwright, then delete the route.

### Accessibility

- Draft cells: `role="spinbutton"`, `tabindex="0"`, `aria-valuemin=0`, `aria-valuemax=255`, `aria-valuenow`, `aria-label="Red"`.
- Submitted tiles get an `aria-label` like "Red 128, go higher, far off".
- A visually hidden `aria-live` region announces each result: "Guess 2. Red higher, green correct, blue a lot lower. 91% match."
- Text contrast ≥ 4.5:1 in both themes. Visible `:focus-visible` rings.

### SSR / prerender gotchas

- Pages are prerendered at build time. **Never compute today's puzzle, read `localStorage` or call `new Date()` during SSR or at module top level.** Server render shows a skeleton (neutral swatch, empty board). Create the `Game` in `onMount` / behind `browser` from `$app/environment`.
- The theme script in `app.html` runs before paint, so there's no light/dark flash.
- `archive/[n]` is not prerendered, so Vercel serves it from a function. That's fine.
- Dev only (`import { dev } from '$app/environment'`): `?day=N` overrides the daily puzzle number, for manual testing.

---

## Phases (commit after each one, run `pnpm check && pnpm test` before every commit)

0. **Setup.** Create the branch. `git rm -r fonts img index.html script.js style.css` (keep `README.md`, `.gitignore`, `rgbcodle.code-workspace`). Run `pnpm dlx sv create .` (say yes to the non-empty directory prompt). Switch to adapter-vercel, add the fonts, Lucide and tokens in `app.css`, the theme script in `app.html`, and `vercel.json`:
   ```json
   { "$schema": "https://openapi.vercel.sh/vercel.json", "framework": "sveltekit" }
   ```
   Merge `.gitignore` (keep the existing `rgbcodle.code-workspace.json` line, add `e2e/screenshots/`). Done when: `pnpm dev` serves a blank page in the right fonts and colours, and `pnpm build` passes.
1. **Pure logic** (`src/lib/game/*`) with unit tests for every module, including all the test vectors and edge cases above. Done when `pnpm test` is green.
2. **State** (`src/lib/state/*`): storage helpers, Settings, Results, Game, toasts.
3. **Core UI**: layout, Header, Logo, Swatch, Board, rows, Tile, Keypad, keyboard/paste handling, Toasts, daily route. Done when you can play a full daily game with keyboard and keypad and a refresh keeps your progress. **Checkpoint:** take Playwright screenshots at 375×667, 390×844 and 1280×800 in both themes, save them to `e2e/screenshots/`, and stop so Filip can look at them before you go on.
4. **End of game**: ResultPanel, share, Countdown, Stats dialog + Histogram.
5. **Help + Settings dialogs**, theme switching, hard mode rules, high contrast, carry-over, reset.
6. **Practice + Archive** routes.
7. **Polish**: animations and the reduced-motion fallback, the a11y pass, meta/OG/favicon/manifest, error page.
8. **Copy pass**: run the humanize skill on `src/lib/copy.ts` and rewrite `README.md` (what the game is, how to run it, deploy notes, credits to Hexcodle/Wordle, font credits under OFL). Run the skill's grep checks.
9. **E2E + deploy prep** (below). Ask Filip before pushing.

---

## Verification

- `pnpm check`: 0 errors, 0 warnings. `pnpm lint` clean. `pnpm test`: all unit tests green.
- **Playwright e2e** (`e2e/`). Pin time with `page.clock.setFixedTime(new Date('2026-12-08T12:00:00'))` and import `dailyColor(782)` to know the answer:
  - win on the first try with the keyboard → result panel, stats show 1 played / 100% / streak 1, reload keeps the result
  - 6 wrong guesses with the on-screen keypad → loss reveal with the correct `rgb()`
  - empty submit → toast, duplicate guess → toast, no try used up
  - ArrowUp/Down nudge, auto-advance after 3 digits, typing `3` into a cell holding `26` moves to the next cell
  - streak: seed `localStorage` with wins for #780 and #781, win #782 → streak 3
  - archive: open `/archive/700`, play it, `/archive` shows it filled, daily stats unchanged
  - practice: win, then "New colour" gives a fresh board
  - theme setting persists across reload with no flash
  - hard mode toggle is disabled mid-game
- `pnpm build && pnpm preview`, then click through manually at 375px and desktop widths in both themes.
- Lighthouse on the preview: Accessibility ≥ 95, Performance ≥ 90.

## Deploy (Vercel)

1. Ask Filip, then `git push -u origin sveltekit-rewrite`. Vercel builds a **preview** deployment for the branch automatically.
2. Filip should check in the Vercel dashboard (Project → Settings → Build and Deployment) that Framework Preset is **SvelteKit** and Node.js is **22.x or newer**. The old project was set up for plain static files, and `vercel.json`'s `framework` field should override that, but check anyway.
3. Filip tests the preview URL. When he's happy, merge into `main` (PR or fast-forward) and https://rgbcodle.vercel.app updates.

## Notes for Filip (not GLM's job)

- Deleting `fonts/` stops the trial fonts shipping from now on, but they're still in the git history of the public repo. If you want them gone completely: `git filter-repo --path fonts --invert-paths`, then force-push `main`. That rewrites history, so it's your call.
- The daily colours will differ from the current site's, since the seed algorithm changes. Puzzle numbering starts at the original launch date, so today is #782.
