import { describe, expect, it } from 'vitest';
import { toHex, toOklab, deltaE, matchPercent, readableText, nearestName } from './color';

describe('toHex', () => {
	it('formats', () => {
		expect(toHex({ r: 0, g: 128, b: 255 })).toBe('#0080ff');
		expect(toHex({ r: 255, g: 255, b: 255 })).toBe('#ffffff');
	});
});

describe('toOklab', () => {
	it('matches reference values from bottosson', () => {
		const lab = toOklab({ r: 255, g: 0, b: 0 });
		expect(lab.L).toBeCloseTo(0.6279, 3);
		expect(lab.a).toBeCloseTo(0.2249, 3);
		expect(lab.b).toBeCloseTo(0.1258, 3);
	});
});

describe('deltaE', () => {
	it('is 0 for identical colours', () => {
		expect(deltaE({ r: 10, g: 200, b: 30 }, { r: 10, g: 200, b: 30 })).toBe(0);
	});

	it('is larger for black vs white than for similar greys', () => {
		const bw = deltaE({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 });
		const grey = deltaE({ r: 128, g: 128, b: 128 }, { r: 130, g: 130, b: 130 });
		expect(bw).toBeGreaterThan(grey);
	});
});

describe('matchPercent', () => {
	it('gives 100 only for an exact match', () => {
		expect(matchPercent({ r: 5, g: 6, b: 7 }, { r: 5, g: 6, b: 7 })).toBe(100);
	});

	it('never gives 100 for a non-exact guess', () => {
		expect(matchPercent({ r: 5, g: 6, b: 7 }, { r: 5, g: 6, b: 8 })).toBeLessThan(100);
	});

	it('caps non-exact matches at 99', () => {
		expect(matchPercent({ r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 1 })).toBeLessThanOrEqual(99);
	});

	it('black vs white is 0', () => {
		expect(matchPercent({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBe(0);
	});
});

describe('readableText', () => {
	it('picks dark text on light backgrounds', () => {
		expect(readableText({ r: 255, g: 255, b: 0 })).toBe('dark');
		expect(readableText({ r: 0, g: 0, b: 0 })).toBe('light');
	});
});

describe('nearestName', () => {
	it('finds exact names', () => {
		expect(nearestName({ r: 255, g: 0, b: 0 })).toBe('red');
		expect(nearestName({ r: 102, g: 51, b: 153 })).toBe('rebeccapurple');
	});

	it('finds close names', () => {
		expect(nearestName({ r: 250, g: 0, b: 5 })).toBe('red');
	});
});
