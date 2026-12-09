import type { RGB } from './types';
import { hash32, mulberry32 } from './rng';

export function dailyColor(n: number): RGB {
	const rand = mulberry32(hash32(`rgbcodle:${n}`));
	return { r: Math.floor(rand() * 256), g: Math.floor(rand() * 256), b: Math.floor(rand() * 256) };
}

export function randomColor(): RGB {
	const buf = new Uint32Array(3);
	crypto.getRandomValues(buf);
	return { r: buf[0] % 256, g: buf[1] % 256, b: buf[2] % 256 };
}
