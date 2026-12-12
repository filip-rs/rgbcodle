import { describe, expect, it } from 'vitest';
import { puzzleNumberFor, dateForPuzzle, msUntilNextPuzzle, formatCountdown } from './date';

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
	it('gives local midnight of the puzzle day', () => {
		expect(dateForPuzzle(1)).toEqual(new Date(2024, 9, 18));
		expect(dateForPuzzle(782)).toEqual(new Date(2026, 11, 8));
	});

	it('round-trips with puzzleNumberFor', () => {
		for (let n = 1; n < 900; n += 7) expect(puzzleNumberFor(dateForPuzzle(n))).toBe(n);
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

describe('formatCountdown', () => {
	it('pads hours, minutes and seconds', () => {
		expect(formatCountdown(4 * 3600_000 + 12 * 60_000 + 9_000)).toBe('04:12:09');
	});

	it('rounds up partial seconds and never goes negative', () => {
		expect(formatCountdown(1)).toBe('00:00:01');
		expect(formatCountdown(-5)).toBe('00:00:00');
	});
});
