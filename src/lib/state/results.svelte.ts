import { browser } from '$app/env';
import type { RGB, Result } from '../game/types';
import { isRGB } from '../game/feedback';
import { isRecord, loadJSON, saveJSON } from './storage';

const KEY = 'rgbcodle:results';

interface ResultsData {
	v: number;
	daily: Record<number, Result>;
	archive: Record<number, Result>;
}

export interface PracticeState {
	current: { target: RGB; guesses: RGB[]; status: 'playing' | 'won' | 'lost' } | null;
	played: number;
	won: number;
	dist: number[];
}

interface PracticeData extends PracticeState {
	v: number;
}

function validateResult(v: unknown): Result | null {
	if (!isRecord(v)) return null;
	if (v.status !== 'playing' && v.status !== 'won' && v.status !== 'lost') return null;
	if (typeof v.hard !== 'boolean') return null;
	if (!Array.isArray(v.guesses) || v.guesses.some((g) => !isRGB(g))) return null;
	const guesses: RGB[] = [];
	for (const g of v.guesses) if (isRGB(g)) guesses.push(g);
	return { guesses, status: v.status, hard: v.hard };
}

function validateResults(v: unknown): ResultsData | null {
	if (!isRecord(v) || v.v !== 1) return null;
	const daily: Record<number, Result> = {};
	const archive: Record<number, Result> = {};
	if (isRecord(v.daily)) {
		for (const [k, r] of Object.entries(v.daily)) {
			const n = Number(k);
			const result = validateResult(r);
			if (Number.isInteger(n) && n > 0 && result) daily[n] = result;
		}
	}
	if (isRecord(v.archive)) {
		for (const [k, r] of Object.entries(v.archive)) {
			const n = Number(k);
			const result = validateResult(r);
			if (Number.isInteger(n) && n > 0 && result) archive[n] = result;
		}
	}
	return { v: 1, daily, archive };
}

function validatePractice(v: unknown): PracticeData | null {
	if (!isRecord(v) || v.v !== 1) return null;
	const dist = Array.isArray(v.dist) ? v.dist.map((d) => (typeof d === 'number' ? d : 0)) : [];
	while (dist.length < 7) dist.push(0);
	let current: PracticeState['current'] = null;
	if (
		isRecord(v.current) &&
		isRGB(v.current.target) &&
		Array.isArray(v.current.guesses) &&
		v.current.guesses.every((g) => isRGB(g)) &&
		(v.current.status === 'playing' || v.current.status === 'won' || v.current.status === 'lost')
	) {
		current = { target: v.current.target, guesses: v.current.guesses, status: v.current.status };
	}
	return {
		v: 1,
		current,
		played: typeof v.played === 'number' ? v.played : 0,
		won: typeof v.won === 'number' ? v.won : 0,
		dist
	};
}

class Results {
	daily = $state<Record<number, Result>>({});
	archive = $state<Record<number, Result>>({});
	practice = $state<PracticeState>({
		current: null,
		played: 0,
		won: 0,
		dist: [0, 0, 0, 0, 0, 0, 0]
	});

	#loaded = false;

	load() {
		if (this.#loaded) return;
		this.#loaded = true;
		if (!browser) return;
		const data = loadJSON(KEY, validateResults);
		if (data) {
			this.daily = data.daily;
			this.archive = data.archive;
		}
		const practice = loadJSON('rgbcodle:practice', validatePractice);
		if (practice) {
			this.practice = {
				current: practice.current,
				played: practice.played,
				won: practice.won,
				dist: practice.dist
			};
		}
	}

	#save() {
		if (!browser) return;
		const data: ResultsData = { v: 1, daily: this.daily, archive: this.archive };
		saveJSON(KEY, data);
	}

	#savePractice() {
		if (!browser) return;
		saveJSON('rgbcodle:practice', { v: 1, ...this.practice });
	}

	recordDaily(n: number, result: Result) {
		this.daily[n] = result;
		this.#save();
	}

	recordArchive(n: number, result: Result) {
		this.archive[n] = result;
		this.#save();
	}

	getResult(n: number, todayN: number): Result | undefined {
		if (n === todayN) return this.daily[n];
		return this.daily[n] ?? this.archive[n];
	}

	isFinished(n: number, todayN: number): boolean {
		const r = this.getResult(n, todayN);
		return r !== undefined && r.status !== 'playing';
	}

	resetAll() {
		this.daily = {};
		this.archive = {};
		this.practice = { current: null, played: 0, won: 0, dist: [0, 0, 0, 0, 0, 0, 0] };
		this.#save();
		this.#savePractice();
	}

	startPractice(target: RGB) {
		this.practice.current = { target, guesses: [], status: 'playing' };
		this.savePractice();
	}

	finishPractice(target: RGB, guesses: RGB[], status: 'won' | 'lost') {
		this.practice.current = { target, guesses, status };
		this.practice.played++;
		if (status === 'won') this.practice.won++;
		this.practice.dist[status === 'won' ? guesses.length : 0] += 1;
		this.savePractice();
	}

	savePractice() {
		this.#savePractice();
	}

	clearPractice() {
		this.practice.current = null;
		this.#savePractice();
	}
}

export const results = new Results();
