import { describe, expect, it } from 'vitest';
import { dailyColor, randomColor } from './puzzle';

describe('dailyColor', () => {
	it('pins the sequence', () => {
		expect(dailyColor(1)).toEqual({ r: 55, g: 17, b: 110 });
		expect(dailyColor(2)).toEqual({ r: 2, g: 197, b: 24 });
		expect(dailyColor(3)).toEqual({ r: 39, g: 214, b: 72 });
		expect(dailyColor(4)).toEqual({ r: 195, g: 101, b: 64 });
		expect(dailyColor(5)).toEqual({ r: 33, g: 17, b: 210 });
		expect(dailyColor(782)).toEqual({ r: 71, g: 134, b: 53 });
	});
});

describe('randomColor', () => {
	it('stays in range', () => {
		for (let i = 0; i < 100; i++) {
			const c = randomColor();
			expect(c.r).toBeGreaterThanOrEqual(0);
			expect(c.r).toBeLessThanOrEqual(255);
			expect(c.g).toBeGreaterThanOrEqual(0);
			expect(c.g).toBeLessThanOrEqual(255);
			expect(c.b).toBeGreaterThanOrEqual(0);
			expect(c.b).toBeLessThanOrEqual(255);
		}
	});
});
