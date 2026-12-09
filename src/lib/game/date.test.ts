import { describe, expect, it } from 'vitest';
import { puzzleNumberFor, dateForPuzzle, msUntilNextPuzzle } from './date';

describe('puzzleNumberFor', () => {
	it('pins the epoch', () => {
		expect(puzzleNumberFor(new Date(2024, 9, 18))).toBe(1);
	});

	it('pins a far-future date', () => {
		expect(puzzleNumberFor(new Date(2026, 11, 8))).toBe(782);
	});

	it('is stable across EU DST', () => {
		expect(puzzleNumberFor(new Date(2025, 2, 30)) - puzzleNumberFor(new Date(2025, 2, 29))).toBe(1);
	});

	it('is stable across US DST', () => {
		expect(puzzleNumberFor(new Date(2025, 2, 9)) - puzzleNumberFor(new Date(2025, 2, 8))).toBe(1);
	});
});

describe('dateForPuzzle', () => {
	it('round-trips via the local calendar date', () => {
		for (let n = 1; n < 800; n += 37) {
			const utc = dateForPuzzle(n);
			const local = new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
			expect(puzzleNumberFor(local)).toBe(n);
		}
	});
});

describe('msUntilNextPuzzle', () => {
	it('counts to local midnight', () => {
		const now = new Date(2026, 11, 8, 23, 0, 0);
		expect(msUntilNextPuzzle(now)).toBe(60 * 60 * 1000);
	});

	it('handles a full day', () => {
		const now = new Date(2026, 11, 8, 0, 0, 0, 1);
		expect(msUntilNextPuzzle(now)).toBe(86_399_999);
	});
});
