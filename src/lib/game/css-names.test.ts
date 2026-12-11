import { describe, expect, it } from 'vitest';
import { COLOR_NAMES } from './css-names';

describe('COLOR_NAMES', () => {
	it('has 141 entries (148 CSS keywords minus the 7 grey spelling duplicates)', () => {
		expect(COLOR_NAMES.length).toBe(141);
	});

	it('has valid rgb values and unique names', () => {
		const names = new Set<string>();
		for (const { name, rgb } of COLOR_NAMES) {
			expect(names.has(name)).toBe(false);
			names.add(name);
			expect(rgb.r).toBeGreaterThanOrEqual(0);
			expect(rgb.r).toBeLessThanOrEqual(255);
			expect(rgb.g).toBeGreaterThanOrEqual(0);
			expect(rgb.g).toBeLessThanOrEqual(255);
			expect(rgb.b).toBeGreaterThanOrEqual(0);
			expect(rgb.b).toBeLessThanOrEqual(255);
		}
	});

	it('has no grey spelling duplicates', () => {
		expect(COLOR_NAMES.some((c) => c.name.includes('grey'))).toBe(false);
	});
});
