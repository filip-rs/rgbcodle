import { EPOCH } from './constants';

const DAY = 86_400_000;

export function puzzleNumberFor(d: Date): number {
	return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / DAY) + 1;
}

export function dateForPuzzle(n: number): Date {
	return new Date(EPOCH + (n - 1) * DAY);
}

export function msUntilNextPuzzle(now: Date): number {
	return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
}
