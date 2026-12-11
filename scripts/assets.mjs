// Renders the PNG icons and the social preview image into static/.
// Run with `node scripts/assets.mjs` after changing the logo or og design.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const font = (pkg, file) =>
	`data:font/woff2;base64,${readFileSync(`node_modules/@fontsource-variable/${pkg}/files/${file}`).toString('base64')}`;

const fonts = `
	@font-face { font-family: Unbounded; src: url(${font('unbounded', 'unbounded-latin-wght-normal.woff2')}); font-weight: 200 900; }
	@font-face { font-family: Outfit; src: url(${font('outfit', 'outfit-latin-wght-normal.woff2')}); font-weight: 100 900; }
	* { margin: 0; box-sizing: border-box; }
	html, body { background: transparent; }
`;

const mark = (size) => `
	<svg width="${size}" height="${size}" viewBox="0 0 64 64" style="display:block">
		<g style="isolation:isolate">
			<circle cx="24.5" cy="25" r="14" fill="#f9362f" style="mix-blend-mode:screen"/>
			<circle cx="39.5" cy="25" r="14" fill="#39c34b" style="mix-blend-mode:screen"/>
			<circle cx="32" cy="38.5" r="14" fill="#2669ed" style="mix-blend-mode:screen"/>
		</g>
	</svg>`;

const icon = (size, { radius, inset }) => `
	<div style="width:${size}px;height:${size}px;background:#161616;border-radius:${radius}px;display:grid;place-items:center">
		${mark(size * (1 - inset * 2))}
	</div>`;

// The OG card mimics a game in progress: target on the left, a near miss on the right.
const tile = (v, bg, fg, icon) =>
	`<div style="height:84px;border-radius:16px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;gap:8px;font:600 40px Outfit">${v}<span style="font-size:30px;opacity:.75">${icon}</span></div>`;

const og = `
	<div style="width:1200px;height:630px;background:#f3f3f3;display:flex;align-items:center;gap:72px;padding:0 80px;font-family:Outfit;color:#161616">
		<div style="flex:1;display:flex;flex-direction:column;gap:28px">
			<div style="display:flex;align-items:center;gap:18px">
				<div style="background:#161616;border-radius:20px;padding:6px">${mark(72)}</div>
				<span style="font:800 76px Unbounded;letter-spacing:-0.04em">rgbcodle</span>
			</div>
			<p style="font:500 38px/1.25 Outfit;color:#5c5c5c;max-width:500px">One colour a day.<br>Guess the exact RGB.</p>
			<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:440px">
				${tile(71, '#47c86e', '#10301b', '✓')}
				${tile(128, '#f7c747', '#3a2c05', '↑')}
				${tile(90, '#e4e4e4', '#161616', '↓')}
			</div>
		</div>
		<div style="width:440px;height:440px;border-radius:36px;overflow:hidden;display:flex">
			<div style="flex:1;background:rgb(71 134 53)"></div>
			<div style="width:4px;background:#f3f3f3"></div>
			<div style="flex:1;background:rgb(71 128 90)"></div>
		</div>
	</div>`;

const jobs = [
	['static/favicon.png', 48, icon(48, { radius: 10, inset: 0 })],
	['static/apple-touch-icon.png', 180, icon(180, { radius: 0, inset: 0.08 })],
	['static/icon-192.png', 192, icon(192, { radius: 40, inset: 0.06 })],
	['static/icon-512.png', 512, icon(512, { radius: 108, inset: 0.06 })],
	['static/icon-maskable-512.png', 512, icon(512, { radius: 0, inset: 0.18 })],
	['static/og.png', [1200, 630], og]
];

const browser = await chromium.launch();
for (const [path, size, html] of jobs) {
	const [width, height] = Array.isArray(size) ? size : [size, size];
	const page = await browser.newPage({ viewport: { width, height } });
	await page.setContent(`<style>${fonts}</style>${html}`);
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({ path, omitBackground: true });
	await page.close();
	console.log('wrote', path);
}
await browser.close();
