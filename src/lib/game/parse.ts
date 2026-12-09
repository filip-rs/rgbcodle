import type { RGB } from './types';

export function parsePasted(text: string): RGB | null {
	const cleaned = text.toLowerCase().replace(/rgb|\(|\)/g, ' ');
	if (/[-.]/.test(cleaned)) return null;
	const nums = cleaned
		.split(/[^0-9]+/)
		.filter((s) => s.length > 0 && s.length <= 3)
		.map(Number);
	if (nums.length !== 3) return null;
	if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
	return { r: nums[0], g: nums[1], b: nums[2] };
}
