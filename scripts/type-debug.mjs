import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';

const server = spawn('pnpm', ['exec', 'vite', 'dev', '--port', '5199'], { stdio: 'pipe' });
await new Promise((resolve) => {
	server.stdout.on('data', (d) => {
		if (String(d).includes('5199')) resolve(null);
	});
});

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
page.on('console', (m) => console.log('CONSOLE:', m.type(), m.text()));
page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));

await page.goto('http://localhost:5199/');
await page.waitForTimeout(1000);

// top row digits
await page.keyboard.press('1');
await page.keyboard.press('2');
await page.waitForTimeout(200);
let cells = await page.locator('.cell').allTextContents();
console.log('after keyboard 1,2:', JSON.stringify(cells));

// numpad digit (code Numpad1, key '1')
await page.keyboard.press('3');
await page.waitForTimeout(200);
cells = await page.locator('.cell').allTextContents();
console.log('after 3:', JSON.stringify(cells));

// on-screen keypad click
await page.getByRole('button', { name: '4', exact: true }).click();
await page.waitForTimeout(200);
cells = await page.locator('.cell').allTextContents();
console.log('after keypad 4:', JSON.stringify(cells));

// click a cell then type
await page.locator('.cell').first().click();
await page.keyboard.press('9');
await page.waitForTimeout(200);
cells = await page.locator('.cell').allTextContents();
console.log('after click cell + 9:', JSON.stringify(cells));

await browser.close();
server.kill();
