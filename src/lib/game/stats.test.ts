import { describe, expect, it } from 'vitest';
import { computeStats } from './stats';
import type { Result, RGB } from './types';

const rgb = (): RGB => ({ r: 1, g: 2, b: 3 });

function won(guesses: number): Result {
	return { guesses: Array.from({ length: guesses }, rgb), status: 'won', hard: false };
}

function lost(): Result {
	return { guesses: Array.from({ length: 6 }, rgb), status: 'lost', hard: false };
}

function playing(guesses: number): Result {
	return { guesses: Array.from({ length: guesses }, rgb), status: 'playing', hard: false };
}

describe('computeStats', () => {
	it('handles empty history', () => {
		const s = computeStats({}, 10);
		expect(s.played).toBe(0);
		expect(s.winPercent).toBe(0);
		expect(s.currentStreak).toBe(0);
		expect(s.maxStreak).toBe(0);
		expect(s.distribution).toEqual([0, 0, 0, 0, 0, 0]);
	});

	it('ignores a game still in progress', () => {
		const s = computeStats({ 10: playing(2) }, 10);
		expect(s.played).toBe(0);
		expect(s.currentStreak).toBe(0);
	});

	it('counts a win today', () => {
		const s = computeStats({ 10: won(3) }, 10);
		expect(s.played).toBe(1);
		expect(s.winPercent).toBe(100);
		expect(s.currentStreak).toBe(1);
		expect(s.distribution[2]).toBe(1);
	});

	it('walks back from yesterday when today is unplayed', () => {
		const s = computeStats({ 8: won(2), 9: won(4) }, 10);
		expect(s.currentStreak).toBe(2);
	});

	it('walks back from yesterday when today is still playing', () => {
		const s = computeStats({ 8: won(2), 9: won(4), 10: playing(1) }, 10);
		expect(s.currentStreak).toBe(2);
	});

	it('stops at a gap day', () => {
		const s = computeStats({ 6: won(2), 8: won(4) }, 9);
		expect(s.currentStreak).toBe(1);
	});

	it('a loss resets the streak', () => {
		const s = computeStats({ 8: won(2), 9: lost(), 10: won(1) }, 10);
		expect(s.currentStreak).toBe(1);
	});

	it('tracks max streak over runs', () => {
		const s = computeStats({ 1: won(1), 2: won(2), 3: lost(), 5: won(3), 6: won(1), 7: won(2) }, 7);
		expect(s.maxStreak).toBe(3);
		expect(s.currentStreak).toBe(3);
	});

	it('handles a single win', () => {
		const s = computeStats({ 5: won(6) }, 5);
		expect(s.played).toBe(1);
		expect(s.currentStreak).toBe(1);
		expect(s.maxStreak).toBe(1);
	});

	it('counts losses separately from the distribution', () => {
		const s = computeStats({ 1: won(6), 2: lost(), 3: lost() }, 3);
		expect(s.lost).toBe(2);
		expect(s.won).toBe(1);
		expect(s.winPercent).toBe(33);
		expect(s.distribution).toEqual([0, 0, 0, 0, 0, 1]);
	});

	it('a playing day in the middle breaks the max streak', () => {
		const s = computeStats({ 1: won(1), 2: playing(2), 3: won(1) }, 4);
		expect(s.maxStreak).toBe(1);
	});
});
