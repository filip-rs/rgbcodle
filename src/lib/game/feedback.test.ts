import { describe, expect, it } from 'vitest';
import { evaluateGuess, isWin, sameColor, isRGB } from './feedback';
import { matchPercent } from './color';

describe('evaluateChannel tiers', () => {
	it('exact', () => {
		const fb = evaluateGuess({ r: 10, g: 200, b: 30 }, { r: 10, g: 200, b: 30 });
		expect(fb.channels.r.tier).toBe('exact');
		expect(fb.channels.g.tier).toBe('exact');
		expect(fb.channels.b.tier).toBe('exact');
		expect(fb.match).toBe(100);
	});

	it('close', () => {
		const fb = evaluateGuess({ r: 5, g: 5, b: 5 }, { r: 10, g: 5, b: 5 });
		expect(fb.channels.r.tier).toBe('close');
		expect(fb.channels.r.direction).toBe('up');
	});

	it('near', () => {
		const fb = evaluateGuess({ r: 0, g: 5, b: 5 }, { r: 40, g: 5, b: 5 });
		expect(fb.channels.r.tier).toBe('near');
		expect(fb.channels.r.direction).toBe('up');
	});

	it('far', () => {
		const fb = evaluateGuess({ r: 0, g: 5, b: 5 }, { r: 100, g: 5, b: 5 });
		expect(fb.channels.r.tier).toBe('far');
		expect(fb.channels.r.direction).toBe('up');
	});

	it('points down when target is lower', () => {
		const fb = evaluateGuess({ r: 200, g: 5, b: 5 }, { r: 100, g: 5, b: 5 });
		expect(fb.channels.r.direction).toBe('down');
	});
});

describe('hard mode', () => {
	it('collapses tiers to near', () => {
		const fb = evaluateGuess({ r: 0, g: 0, b: 3 }, { r: 100, g: 10, b: 3 }, true);
		expect(fb.channels.r.tier).toBe('near');
		expect(fb.channels.g.tier).toBe('near');
		expect(fb.channels.b.tier).toBe('exact');
		expect(fb.channels.r.direction).toBe('up');
	});
});

describe('isWin / sameColor / isRGB', () => {
	it('works', () => {
		expect(isWin({ r: 1, g: 2, b: 3 }, { r: 1, g: 2, b: 3 })).toBe(true);
		expect(isWin({ r: 1, g: 2, b: 3 }, { r: 1, g: 2, b: 4 })).toBe(false);
		expect(sameColor({ r: 1, g: 2, b: 3 }, { r: 1, g: 2, b: 3 })).toBe(true);
		expect(isRGB({ r: 0, g: 255, b: 128 })).toBe(true);
		expect(isRGB({ r: 256, g: 0, b: 0 })).toBe(false);
		expect(isRGB({ r: 1.5, g: 0, b: 0 })).toBe(false);
		expect(isRGB(null)).toBe(false);
		expect(matchPercent({ r: 1, g: 1, b: 1 }, { r: 2, g: 1, b: 1 })).toBeLessThan(100);
	});
});
