// Screenshots of the main screens for eyeballing the design. Needs a build first (`pnpm build`).
// Output goes to e2e/screenshots/, which is gitignored.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const out = 'e2e/screenshots';
mkdirSync(out, { recursive: true });

const server = spawn('pnpm', ['exec', 'vite', 'preview', '--port', '4173', '--strictPort'], {
	stdio: 'pipe'
});
await new Promise((resolve) => server.stdout.on('data', (d) => String(d).includes('4173') && resolve()));

// Puzzle #782, target rgb(71, 134, 53).
const NOW = new Date('2026-12-08T15:00:00');
const g = (r, gg, b) => ({ r, g: gg, b });
const guesses = {
	mid: [g(128, 128, 128), g(80, 140, 60), g(71, 134, 60)],
	won: [g(128, 128, 128), g(80, 140, 60), g(71, 134, 60), g(71, 134, 53)],
	lost: [g(128, 128, 128), g(80, 140, 60), g(60, 130, 70), g(75, 136, 50), g(70, 133, 55), g(72, 135, 54)]
};

function storage({ daily = {}, archive = {}, settings = {} } = {}) {
	const days = { 775: 'won', 776: 'won', 777: 'lost', 778: 'won', 779: 'won', 780: 'won', 781: 'won' };
	const history = Object.fromEntries(
		Object.entries(days).map(([n, status]) => [
			n,
			{ guesses: (status === 'won' ? guesses.won : guesses.lost).slice(0, 3 + (n % 3)), status, hard: false }
		])
	);
	return {
		'rgbcodle:settings': { v: 1, seenHelp: true, ...settings },
		'rgbcodle:results': { v: 1, daily: { ...history, ...daily }, archive }
	};
}

const shots = [
	{ name: 'fresh', path: '/', store: storage() },
	{ name: 'help', path: '/', store: { 'rgbcodle:settings': { v: 1 } } },
	{ name: 'mid', path: '/', store: storage({ daily: { 782: { guesses: guesses.mid, status: 'playing', hard: false } } }) },
	{ name: 'won', path: '/', store: storage({ daily: { 782: { guesses: guesses.won, status: 'won', hard: false } } }) },
	{ name: 'lost', path: '/', store: storage({ daily: { 782: { guesses: guesses.lost, status: 'lost', hard: false } } }) },
	{
		name: 'stats',
		path: '/',
		store: storage({ daily: { 782: { guesses: guesses.won, status: 'won', hard: false } } }),
		after: (p) => p.getByRole('button', { name: 'Stats' }).first().click()
	},
	{ name: 'settings', path: '/', store: storage(), after: (p) => p.getByRole('button', { name: 'Settings' }).click() },
	{ name: 'archive', path: '/archive', store: storage({ archive: { 700: { guesses: guesses.won, status: 'won', hard: false } } }) },
	{ name: 'practice', path: '/practice', store: storage() },
	{ name: 'hc-mid', path: '/', store: storage({ settings: { highContrast: true }, daily: { 782: { guesses: guesses.mid, status: 'playing', hard: false } } }) }
];

const sizes = [
	{ name: '375', width: 375, height: 667 },
	{ name: '390', width: 390, height: 844 },
	{ name: '1280', width: 1280, height: 800 }
];

const only = process.argv[2];
const browser = await chromium.launch();
for (const theme of ['light', 'dark']) {
	for (const size of sizes) {
		for (const shot of shots) {
			if (only && !shot.name.startsWith(only)) continue;
			const context = await browser.newContext({
				viewport: { width: size.width, height: size.height },
				colorScheme: theme,
				deviceScaleFactor: 1
			});
			await context.clock.setFixedTime(NOW);
			await context.addInitScript((store) => {
				for (const [k, v] of Object.entries(store)) localStorage.setItem(k, JSON.stringify(v));
			}, shot.store);
			const page = await context.newPage();
			await page.goto(`http://localhost:4173${shot.path}`);
			await page.waitForTimeout(400);
			if (shot.after) await shot.after(page);
			await page.waitForTimeout(1200);
			await page.screenshot({ path: `${out}/${shot.name}-${size.name}-${theme}.png` });
			await context.close();
		}
	}
}
await browser.close();
server.kill();
console.log('done');
