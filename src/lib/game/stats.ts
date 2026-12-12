import { MAX_GUESSES } from './constants';
import type { Result } from './types';

export interface Stats {
	played: number;
	won: number;
	lost: number;
	winPercent: number;
	currentStreak: number;
	maxStreak: number;
	/** distribution[i] = games won in i + 1 guesses */
	distribution: number[];
}

export function computeStats(daily: Record<number, Result>, todayN: number): Stats {
	const distribution = new Array<number>(MAX_GUESSES).fill(0);
	let won = 0;
	let lost = 0;
	for (const r of Object.values(daily)) {
		if (r.status === 'won') {
			won++;
			distribution[r.guesses.length - 1]++;
		} else if (r.status === 'lost') lost++;
	}
	const played = won + lost;

	let currentStreak = 0;
	const today = daily[todayN];
	for (
		let n = today && today.status !== 'playing' ? todayN : todayN - 1;
		daily[n]?.status === 'won';
		n--
	) {
		currentStreak++;
	}

	let maxStreak = 0;
	let run = 0;
	let prev = -Infinity;
	for (const n of Object.keys(daily)
		.map(Number)
		.sort((a, b) => a - b)) {
		if (daily[n].status !== 'won') {
			run = 0;
		} else {
			run = n === prev + 1 ? run + 1 : 1;
			maxStreak = Math.max(maxStreak, run);
		}
		prev = n;
	}

	return {
		played,
		won,
		lost,
		winPercent: played === 0 ? 0 : Math.round((won / played) * 100),
		currentStreak,
		maxStreak,
		distribution
	};
}
