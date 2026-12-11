import type { RGB } from './types';
import { COLOR_NAMES } from './css-names';

interface Oklab {
	L: number;
	a: number;
	b: number;
}

export function toHex({ r, g, b }: RGB): string {
	const h = (v: number) =>
		Math.max(0, Math.min(255, Math.round(v)))
			.toString(16)
			.padStart(2, '0');
	return `#${h(r)}${h(g)}${h(b)}`;
}

function srgbToLinear(c: number): number {
	return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function toOklab({ r, g, b }: RGB): Oklab {
	const lr = srgbToLinear(r / 255);
	const lg = srgbToLinear(g / 255);
	const lb = srgbToLinear(b / 255);

	const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
	const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
	const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

	return {
		L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
	};
}

export function deltaE(c1: RGB, c2: RGB): number {
	const a = toOklab(c1);
	const b = toOklab(c2);
	return Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b);
}

export function matchPercent(guess: RGB, target: RGB): number {
	if (guess.r === target.r && guess.g === target.g && guess.b === target.b) return 100;
	const d = deltaE(guess, target);
	const t = Math.max(0, Math.min(1, 1 - d / 0.5));
	return Math.min(99, Math.round(100 * t));
}

export function readableText(bg: RGB): 'dark' | 'light' {
	return toOklab(bg).L > 0.62 ? 'dark' : 'light';
}

export function nearestName(c: RGB): string {
	let best = COLOR_NAMES[0];
	let bestD = Infinity;
	for (const name of COLOR_NAMES) {
		const d = deltaE(c, name.rgb);
		if (d < bestD) {
			bestD = d;
			best = name;
		}
	}
	return best.name;
}
