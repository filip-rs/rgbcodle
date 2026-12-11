import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const outDir = 'e2e/screenshots';
mkdirSync(outDir, { recursive: true });

const server = spawn('pnpm', ['exec', 'vite', 'preview', '--port', '4173'], { stdio: 'pipe' });
await new Promise((resolve) => {
	server.stdout.on('data', (d) => {
		if (String(d).includes('4173')) resolve(null);
	});
});

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
await page.goto('http://localhost:4173/');
await page.waitForTimeout(500);

// two guesses so the swatch split is visible
await page.keyboard.type('100100100');
await page.keyboard.press('Enter');
await page.waitForTimeout(800);
await page.keyboard.type('18060200');
await page.keyboard.press('Enter');
await page.waitForTimeout(800);

await page.screenshot({ path: `${outDir}/mobile-390-midgame.png` });
await context.close();
await browser.close();
server.kill();
console.log('done');
