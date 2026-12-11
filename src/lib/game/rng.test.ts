import { describe, expect, it } from 'vitest';
import { hash32, mulberry32 } from './rng';

describe('hash32', () => {
	it('is deterministic', () => {
		expect(hash32('rgbcodle:1')).toBe(hash32('rgbcodle:1'));
	});

	it('differs for different inputs', () => {
		expect(hash32('rgbcodle:1')).not.toBe(hash32('rgbcodle:2'));
	});

	it('is unsigned', () => {
		for (let i = 0; i < 100; i++) {
			expect(hash32(`test:${i}`)).toBeLessThanOrEqual(0xffffffff);
			expect(hash32(`test:${i}`)).toBeGreaterThanOrEqual(0);
		}
	});
});

describe('mulberry32', () => {
	it('is deterministic', () => {
		const a = mulberry32(hash32('x'));
		const b = mulberry32(hash32('x'));
		for (let i = 0; i < 10; i++) expect(a()).toBe(b());
	});

	it('stays in [0, 1)', () => {
		const rand = mulberry32(1);
		for (let i = 0; i < 1000; i++) {
			const v = rand();
			expect(v).toBeGreaterThanOrEqual(0);
			expect(v).toBeLessThan(1);
		}
	});
});
