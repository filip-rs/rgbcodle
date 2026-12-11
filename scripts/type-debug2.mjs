import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
page.on('console', (m) => console.log('CONSOLE:', m.type(), m.text()));
page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));

await page.goto('http://localhost:5173/');
await page.waitForTimeout(1500);

await page.keyboard.press('1');
await page.keyboard.press('2');
await page.waitForTimeout(300);
let cells = await page.locator('.cell').allTextContents();
console.log('after keyboard 1,2:', JSON.stringify(cells));

await page.getByRole('button', { name: '4', exact: true }).click();
await page.waitForTimeout(300);
cells = await page.locator('.cell').allTextContents();
console.log('after keypad 4:', JSON.stringify(cells));

await browser.close();
