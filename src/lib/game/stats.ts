import { MAX_GUESSES } from './constants';
import type { Result } from './types';

export interface Stats {
	played: number;
	won: number;
	winPercent: number;
	currentStreak: number;
	maxStreak: number;
	distribution: number[];
}

export function computeStats(daily: Record<number, Result>, todayN: number): Stats {
	const played = Object.values(daily).filter((r) => r.status !== 'playing').length;
	const won = Object.values(daily).filter((r) => r.status === 'won').length;

	const distribution = new Array<number>(MAX_GUESSES + 1).fill(0);
	for (const r of Object.values(daily)) {
		if (r.status === 'won') distribution[r.guesses.length] += 1;
	}

	let currentStreak = 0;
	const today = daily[todayN];
	const start = today && today.status !== 'playing' ? todayN : todayN - 1;
	for (let n = start; ; n--) {
		const r = daily[n];
		if (r && r.status === 'won') currentStreak++;
		else break;
	}

	let maxStreak = 0;
	let run = 0;
	let prev: number | null = null;
	for (const n of Object.keys(daily)
		.map(Number)
		.sort((a, b) => a - b)) {
		if (daily[n].status !== 'won') {
			run = 0;
			prev = n;
			continue;
		}
		run = prev !== null && n === prev + 1 ? run + 1 : 1;
		maxStreak = Math.max(maxStreak, run);
		prev = n;
	}

	return {
		played,
		won,
		winPercent: played === 0 ? 0 : Math.round((won / played) * 100),
		currentStreak,
		maxStreak,
		distribution
	};
}
