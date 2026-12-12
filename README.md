# rgbcodle

A daily colour guessing game. You get shown a colour and have to guess its exact RGB value, three numbers from 0 to 255, in six tries. I made it after getting hooked on [Hexcodle](https://hexcodle.com). I wanted more focus on actually seeing the colour and less on translating it to hex.

Play it at [rgbcodle.vercel.app](https://rgbcodle.vercel.app).

## How it works

After each guess every channel gets a tile:

- green tick: spot on
- yellow with an arrow: within 10, go that way
- grey with an arrow: within 50
- grey with a double arrow: more than 50 off

There's also a match % per guess, which is how close the whole colour looks. It's the distance in OKLab, which should roughly match what your eyes see.

Other stuff in there:

- one colour per day for everyone, it flips at your local midnight
- stats, streaks and a guess distribution, all saved in your browser
- share your result as emoji, Wordle style
- archive of every past colour, laid out as a calendar
- practice mode with unlimited random colours
- hard mode, high contrast tiles, light and dark theme
- works with the keyboard (type numbers, arrow keys nudge, paste `rgb(…)`) or the on-screen keypad

There's no backend. Everything lives in `localStorage`.

## Running it

Needs Node 22.17 or newer and pnpm.

```sh
pnpm install
pnpm dev
```

`?day=123` on the daily page jumps to another puzzle, but only in dev.

Checks and tests:

```sh
pnpm check       # svelte-check
pnpm lint        # prettier + eslint
pnpm test:unit   # vitest, game logic in src/lib/game
pnpm test:e2e    # playwright, builds and runs the real app
```

Two helper scripts in `scripts/`:

- `node scripts/screenshots.mjs` takes screenshots of every screen in both themes (run `pnpm build` first). They land in `e2e/screenshots/`.
- `node scripts/assets.mjs` re-renders the favicon PNGs, app icons and `og.png` in `static/`.

## Layout

- `src/lib/game/` is the pure game logic: daily colour, feedback, input handling, stats, share text. No Svelte in there, all unit tested.
- `src/lib/state/` holds the Svelte 5 state classes (settings, saved results, the current game).
- `src/lib/components/` is the UI.
- `src/lib/copy.ts` has every bit of text that shows up on screen.

## Deploying

It's on Vercel with `@sveltejs/adapter-vercel`. Every page is prerendered except `/archive/[n]`, which runs as a small function since a new puzzle shows up each day. `vercel.json` sets the framework to SvelteKit, so the old static-site project settings don't get in the way.

## Credits

All credit for the idea goes to Hexcodle and the original Wordle. This is just a spinoff I made for fun.

- Fonts: [Unbounded](https://github.com/googlefonts/unbounded) and [Outfit](https://github.com/Outfitio/Outfit-Fonts), both SIL Open Font License, self-hosted through Fontsource
- Icons: [Lucide](https://lucide.dev) (ISC)
- Thanks to ChatGPT, Claude and W3Schools for help along the way
