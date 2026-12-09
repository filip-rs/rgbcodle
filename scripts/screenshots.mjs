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
const sizes = [
	{ name: 'mobile-375', width: 375, height: 667 },
	{ name: 'mobile-390', width: 390, height: 844 },
	{ name: 'desktop-1280', width: 1280, height: 800 }
];

for (const theme of ['light', 'dark']) {
	for (const size of sizes) {
		const context = await browser.newContext({
			viewport: { width: size.width, height: size.height },
			colorScheme: theme
		});
		const page = await context.newPage();
		await page.goto('http://localhost:4173/');
		await page.waitForTimeout(500);
		await page.screenshot({ path: `${outDir}/${size.name}-${theme}.png` });
		await context.close();
	}
}

await browser.close();
server.kill();
console.log('done');
