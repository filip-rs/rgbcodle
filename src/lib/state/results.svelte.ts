import { browser } from '$app/env';
import { MAX_GUESSES } from '../game/constants';
import { isRGB } from '../game/feedback';
import type { RGB, Result, Status } from '../game/types';
import { isRecord, loadJSON, saveJSON } from './storage';

export const RESULTS_KEY = 'rgbcodle:results';
export const PRACTICE_KEY = 'rgbcodle:practice';

export interface PracticeState {
	current: { target: RGB; result: Result } | null;
	played: number;
	won: number;
	/** dist[i] = practice games won in i + 1 guesses */
	dist: number[];
}

function isStatus(v: unknown): v is Status {
	return v === 'playing' || v === 'won' || v === 'lost';
}

function validateResult(v: unknown): Result | null {
	if (!isRecord(v) || !isStatus(v.status) || typeof v.hard !== 'boolean') return null;
	if (!Array.isArray(v.guesses) || !v.guesses.every(isRGB)) return null;
	if (v.guesses.length > MAX_GUESSES) return null;
	return { guesses: v.guesses, status: v.status, hard: v.hard };
}

function validateMap(v: unknown): Record<number, Result> {
	const out: Record<number, Result> = {};
	if (!isRecord(v)) return out;
	for (const [k, r] of Object.entries(v)) {
		const n = Number(k);
		const result = validateResult(r);
		if (Number.isInteger(n) && n > 0 && result) out[n] = result;
	}
	return out;
}

function validateResults(v: unknown) {
	if (!isRecord(v) || v.v !== 1) return null;
	return { daily: validateMap(v.daily), archive: validateMap(v.archive) };
}

function emptyPractice(): PracticeState {
	return { current: null, played: 0, won: 0, dist: new Array<number>(MAX_GUESSES).fill(0) };
}

function count(v: unknown): number {
	return typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : 0;
}

function validatePractice(v: unknown): PracticeState | null {
	if (!isRecord(v) || v.v !== 1) return null;
	const practice = emptyPractice();
	if (Array.isArray(v.dist))
		v.dist.slice(0, MAX_GUESSES).forEach((d, i) => (practice.dist[i] = count(d)));
	practice.played = count(v.played);
	practice.won = count(v.won);
	if (isRecord(v.current) && isRGB(v.current.target)) {
		const result = validateResult(v.current.result);
		if (result) practice.current = { target: v.current.target, result };
	}
	return practice;
}

class Results {
	daily = $state<Record<number, Result>>({});
	archive = $state<Record<number, Result>>({});
	practice = $state<PracticeState>(emptyPractice());
	/** Bumps whenever another tab changes saved results. */
	version = $state(0);

	load() {
		if (!browser) return;
		const data = loadJSON(RESULTS_KEY, validateResults);
		this.daily = data?.daily ?? {};
		this.archive = data?.archive ?? {};
		this.practice = loadJSON(PRACTICE_KEY, validatePractice) ?? emptyPractice();
	}

	reloadFromOtherTab() {
		this.load();
		this.version++;
	}

	/** Played on its own day: counts towards stats and streaks. */
	recordDaily(n: number, result: Result) {
		this.daily[n] = snapshot(result);
		this.#save();
	}

	recordArchive(n: number, result: Result) {
		this.archive[n] = snapshot(result);
		this.#save();
	}

	/** What the player did on puzzle n, from either the day itself or the archive. */
	resultFor(n: number): Result | undefined {
		return this.daily[n] ?? this.archive[n];
	}

	savePracticeGame(target: RGB, result: Result) {
		this.practice.current = { target, result: snapshot(result) };
		this.#savePractice();
	}

	finishPracticeGame(target: RGB, result: Result) {
		this.practice.played++;
		if (result.status === 'won') {
			this.practice.won++;
			this.practice.dist[result.guesses.length - 1]++;
		}
		this.savePracticeGame(target, result);
	}

	resetAll() {
		this.daily = {};
		this.archive = {};
		this.practice = emptyPractice();
		this.#save(false);
		this.#savePractice();
	}

	#save(merge = true) {
		if (!browser) return;
		// Merge with whatever is on disk so a second tab's results don't get dropped.
		const disk = merge ? loadJSON(RESULTS_KEY, validateResults) : null;
		saveJSON(RESULTS_KEY, {
			v: 1,
			daily: { ...disk?.daily, ...$state.snapshot(this.daily) },
			archive: { ...disk?.archive, ...$state.snapshot(this.archive) }
		});
	}

	#savePractice() {
		if (!browser) return;
		saveJSON(PRACTICE_KEY, { v: 1, ...$state.snapshot(this.practice) });
	}
}

function snapshot(result: Result): Result {
	return {
		guesses: result.guesses.map(({ r, g, b }) => ({ r, g, b })),
		status: result.status,
		hard: result.hard
	};
}

export const results = new Results();
