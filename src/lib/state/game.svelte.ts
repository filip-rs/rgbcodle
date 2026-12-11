import { emptyDraft, draftValue, reduceDraft } from '../game/input';
import { isWin, evaluateGuess } from '../game/feedback';
import { MAX_GUESSES } from '../game/constants';
import type { Draft, DraftAction, Mode, RGB, Result } from '../game/types';
import { settings } from './settings.svelte';
import { results } from './results.svelte';

export type SubmitOutcome = 'ok' | 'empty' | 'duplicate' | 'done';

class Game {
	mode = $state<Mode>('daily');
	puzzle = $state(0);
	target = $state<RGB>({ r: 0, g: 0, b: 0 });
	result = $state<Result>({ guesses: [], status: 'playing', hard: false });
	draft = $state<Draft>(emptyDraft());

	init(mode: Mode, puzzle: number, target: RGB) {
		this.mode = mode;
		this.puzzle = puzzle;
		this.target = target;
		this.draft = emptyDraft();

		let existing: Result | undefined;
		if (mode === 'daily') existing = results.daily[puzzle];
		else if (mode === 'archive') existing = results.archive[puzzle];
		else
			existing = results.practice.current
				? {
						guesses: results.practice.current.guesses,
						status: results.practice.current.status,
						hard: settings.hard
					}
				: undefined;

		if (existing) {
			this.result = existing;
		} else {
			this.result = { guesses: [], status: 'playing', hard: settings.hard };
		}
	}

	#record() {
		if (this.mode === 'daily') results.recordDaily(this.puzzle, { ...this.result });
		else if (this.mode === 'archive') results.recordArchive(this.puzzle, { ...this.result });
	}
	feedbackFor(i: number) {
		const guess = this.result.guesses[i];
		if (!guess) return null;
		return evaluateGuess(guess, this.target, this.result.hard);
	}

	bestMatch(): number {
		if (this.result.guesses.length === 0) return 0;
		return Math.max(...this.result.guesses.map((g) => evaluateGuess(g, this.target, false).match));
	}

	dispatch(action: DraftAction) {
		if (this.result.status !== 'playing') return;
		this.draft = reduceDraft(this.draft, action);
	}

	#firstNonExact(): 0 | 1 | 2 {
		if (this.result.guesses.length === 0) return 0;
		const last = this.result.guesses[this.result.guesses.length - 1];
		const fb = evaluateGuess(last, this.target, this.result.hard);
		const i = (['r', 'g', 'b'] as const).findIndex((c) => fb.channels[c].tier !== 'exact');
		return (i === -1 ? 0 : i) as 0 | 1 | 2;
	}

	submit(): SubmitOutcome {
		if (this.result.status !== 'playing') return 'done';
		const value = draftValue(this.draft);
		if (!value) return 'empty';
		if (this.result.guesses.some((g) => isWin(g, value))) return 'duplicate';

		this.result.guesses.push(value);
		if (isWin(value, this.target)) {
			this.result.status = 'won';
		} else if (this.result.guesses.length >= MAX_GUESSES) {
			this.result.status = 'lost';
		}
		if (this.mode === 'practice') {
			if (this.result.status === 'playing') {
				results.practice.current = {
					target: this.target,
					guesses: [...this.result.guesses],
					status: 'playing'
				};
				results.savePractice();
			} else {
				results.finishPractice(this.target, [...this.result.guesses], this.result.status);
			}
		} else {
			this.#record();
		}

		if (this.result.status === 'playing' && settings.carryOver) {
			this.draft = emptyDraft(value, this.#firstNonExact());
		} else {
			this.draft = emptyDraft();
		}
		return 'ok';
	}

	newPractice(target: RGB) {
		results.startPractice(target);
		this.result = { guesses: [], status: 'playing', hard: this.result.hard };
		this.draft = emptyDraft();
	}
}

export const game = new Game();
