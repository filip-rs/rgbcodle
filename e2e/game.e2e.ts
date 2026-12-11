import { test, expect, type Page } from '@playwright/test';
import { dailyColor } from '../src/lib/game/puzzle';
import type { RGB } from '../src/lib/game/types';

// 2026-12-08 is puzzle #782.
const N = 782;
const target = dailyColor(N);
const NOW = new Date('2026-12-08T12:00:00');

type Store = Record<string, unknown>;

async function setup(page: Page, store: Store = {}) {
	await page.clock.setFixedTime(NOW);
	await page.addInitScript(
		(s: Store) => {
			// Only seed once, so reloads see what the app itself saved.
			if (sessionStorage.getItem('seeded')) return;
			sessionStorage.setItem('seeded', '1');
			for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v));
		},
		{
			'rgbcodle:settings': { v: 1, seenHelp: true },
			...store
		}
	);
}

const won = (guesses = 3) => ({
	guesses: Array.from({ length: guesses }, (_, i) => ({ r: i, g: i, b: i })),
	status: 'won',
	hard: false
});

const digits = (c: RGB) =>
	`${c.r}`.padStart(3, '0') + `${c.g}`.padStart(3, '0') + `${c.b}`.padStart(3, '0');

async function typeGuess(page: Page, c: RGB) {
	// Zero-padding makes every channel exactly three digits, so auto-advance is predictable.
	await page.keyboard.type(digits(c));
	await page.keyboard.press('Enter');
}

const cell = (page: Page, channel: 'Red' | 'Green' | 'Blue', guess: number) =>
	page.getByRole('spinbutton', { name: `${channel}, guess ${guess}` });

/** Navigates and waits until the game has mounted and is listening for keys. */
async function open(page: Page, path: string) {
	await page.goto(path);
	await expect(page.getByRole('spinbutton').first()).toBeVisible();
}

test('first visit opens the help', async ({ page }) => {
	await setup(page, { 'rgbcodle:settings': { v: 1 } });
	await page.goto('/');
	await expect(page.getByRole('dialog', { name: 'How to play' })).toBeVisible();
	await page.keyboard.press('Escape');
	await page.reload();
	await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('win on the first try, stats update and survive a reload', async ({ page }) => {
	await setup(page);
	await open(page, '/');
	await typeGuess(page, target);
	await expect(page.getByRole('heading', { name: 'First try. Suspicious.' })).toBeVisible();

	await page.getByRole('button', { name: 'Stats' }).last().click();
	const stats = page.getByRole('dialog', { name: 'Stats' });
	await expect(stats.getByText('Played').locator('..')).toContainText('1');
	await expect(stats.getByText('Win %').locator('..')).toContainText('100');
	await expect(stats.getByText('Best streak').locator('..')).toContainText('1');
	await page.keyboard.press('Escape');

	await page.reload();
	await expect(page.getByRole('heading', { name: 'First try. Suspicious.' })).toBeVisible();
});

test('six misses with the keypad reveals the answer', async ({ page }) => {
	await setup(page);
	await open(page, '/');
	for (let i = 0; i < 6; i++) {
		const guess = { r: (target.r + 20 + i) % 256, g: target.g, b: target.b };
		for (const d of digits(guess)) await page.getByRole('button', { name: d, exact: true }).click();
		await page.getByRole('button', { name: 'Enter' }).click();
	}
	await expect(page.getByRole('heading', { name: 'Not this time.' })).toBeVisible();
	await expect(
		page.getByText(`rgb(${target.r}, ${target.g}, ${target.b})`, { exact: true })
	).toBeVisible();
});

test('empty and duplicate guesses are rejected without using a try', async ({ page }) => {
	await setup(page);
	await open(page, '/');
	await page.keyboard.press('Enter');
	await expect(page.getByText('Fill in all three numbers')).toBeVisible();

	await typeGuess(page, { r: 1, g: 2, b: 3 });
	await expect(cell(page, 'Red', 2)).toBeVisible();
	// The new row is prefilled with the last guess, so Enter tries the same colour again.
	await page.keyboard.press('Enter');
	await expect(page.getByText('You already tried that one')).toBeVisible();
	await expect(cell(page, 'Red', 2)).toBeVisible();
});

test('typing auto-advances and arrow keys nudge', async ({ page }) => {
	await setup(page);
	await open(page, '/');
	await page.keyboard.type('26');
	await expect(cell(page, 'Red', 1)).toHaveAttribute('aria-valuenow', '26');
	// 26x would be over 255, so the next digit lands in green.
	await page.keyboard.type('3');
	await expect(cell(page, 'Green', 1)).toHaveAttribute('aria-valuenow', '3');
	await page.keyboard.press('ArrowUp');
	await expect(cell(page, 'Green', 1)).toHaveAttribute('aria-valuenow', '4');
	await page.keyboard.press('Shift+ArrowUp');
	await expect(cell(page, 'Green', 1)).toHaveAttribute('aria-valuenow', '14');
	await page.keyboard.press('Backspace');
	await page.keyboard.press('Backspace');
	await page.keyboard.press('Backspace');
	await expect(cell(page, 'Red', 1)).toHaveAttribute('aria-valuenow', '2');
});

test('pasting an rgb() string fills the row', async ({ page }) => {
	await setup(page);
	await open(page, '/');
	await page.evaluate(() => {
		const data = new DataTransfer();
		data.setData('text/plain', 'rgb(12, 34, 56)');
		window.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data }));
	});
	await expect(cell(page, 'Blue', 1)).toHaveAttribute('aria-valuenow', '56');
});

test('a streak builds on previous days', async ({ page }) => {
	await setup(page, {
		'rgbcodle:results': { v: 1, daily: { 780: won(), 781: won() }, archive: {} }
	});
	await open(page, '/');
	await typeGuess(page, target);
	await page.getByRole('button', { name: 'Stats' }).last().click();
	await expect(page.getByText('Streak', { exact: true }).locator('..')).toContainText('3');
});

test('archive games are playable and do not touch daily stats', async ({ page }) => {
	await setup(page);
	await open(page, '/archive/700');
	await typeGuess(page, dailyColor(700));
	await expect(page.getByRole('heading', { name: 'First try. Suspicious.' })).toBeVisible();

	await page.getByRole('link', { name: 'Archive' }).last().click();
	await expect(page.getByRole('link', { name: /#700, .*solved in 1/ })).toBeVisible();

	await page.getByRole('button', { name: 'Stats' }).click();
	await expect(page.getByText('Played').locator('..')).toContainText('0');
});

test('future archive puzzles are not out yet', async ({ page }) => {
	await setup(page);
	await page.goto('/archive/900');
	await expect(page.getByText('That one isn’t out yet.')).toBeVisible();
});

test('practice gives a new colour after a game', async ({ page }) => {
	await setup(page);
	await open(page, '/practice');
	const saved = await page.evaluate(() => localStorage.getItem('rgbcodle:practice'));
	const practiceTarget = (JSON.parse(saved!) as { current: { target: RGB } }).current.target;
	await typeGuess(page, practiceTarget);
	await expect(page.getByRole('heading', { name: 'First try. Suspicious.' })).toBeVisible();
	await page.getByRole('button', { name: 'New colour' }).click();
	await expect(cell(page, 'Red', 1)).toBeVisible();
});

test('the theme setting sticks', async ({ page }) => {
	await setup(page);
	await page.emulateMedia({ colorScheme: 'light' });
	await open(page, '/');
	await page.getByRole('button', { name: 'Settings' }).click();
	await page.getByRole('radio', { name: 'Dark' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('hard mode is locked in the middle of a game', async ({ page }) => {
	await setup(page);
	await open(page, '/');
	await typeGuess(page, { r: 1, g: 2, b: 3 });
	await page.getByRole('button', { name: 'Settings' }).click();
	await expect(page.getByRole('switch', { name: 'Hard mode' })).toBeDisabled();
});
