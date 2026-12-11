import { EPOCH } from './constants';

const DAY = 86_400_000;

// Day maths runs on UTC timestamps built from the local calendar date, so DST can't shift it.
export function puzzleNumberFor(d: Date): number {
	return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / DAY) + 1;
}

/** Local midnight on the day puzzle `n` was the daily. */
export function dateForPuzzle(n: number): Date {
	const epoch = new Date(EPOCH);
	return new Date(epoch.getUTCFullYear(), epoch.getUTCMonth(), epoch.getUTCDate() + n - 1);
}

export function msUntilNextPuzzle(now: Date): number {
	return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
}

export function formatCountdown(ms: number): string {
	const s = Math.max(0, Math.ceil(ms / 1000));
	const pad = (v: number) => String(v).padStart(2, '0');
	return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
