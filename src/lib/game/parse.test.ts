import { describe, expect, it } from 'vitest';
import { parsePasted } from './parse';

describe('parsePasted', () => {
	it('parses rgb() syntax', () => {
		expect(parsePasted('rgb(1, 2, 3)')).toEqual({ r: 1, g: 2, b: 3 });
	});

	it('parses comma-separated', () => {
		expect(parsePasted('1,2,3')).toEqual({ r: 1, g: 2, b: 3 });
	});

	it('parses space-separated', () => {
		expect(parsePasted('1 2 3')).toEqual({ r: 1, g: 2, b: 3 });
	});

	it('rejects junk', () => {
		expect(parsePasted('hello')).toBeNull();
		expect(parsePasted('1,2')).toBeNull();
		expect(parsePasted('1,2,3,4')).toBeNull();
		expect(parsePasted('1,2,999')).toBeNull();
		expect(parsePasted('')).toBeNull();
	});

	it('rejects negatives and decimals', () => {
		expect(parsePasted('-1,2,3')).toBeNull();
		expect(parsePasted('1.5,2,3')).toBeNull();
	});
});
