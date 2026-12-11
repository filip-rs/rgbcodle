import { emptyDraft, draftValue, reduceDraft } from '../game/input';
import { CHANNELS, evaluateGuess, isWin, sameColor } from '../game/feedback';
import { MAX_GUESSES } from '../game/constants';
import type { CellIndex, Draft, DraftAction, Mode, RGB, Result, Status } from '../game/types';
import { settings } from './settings.svelte';

export type SubmitOutcome = 'ok' | 'empty' | 'duplicate' | 'done';

export interface GameOptions {
	mode: Mode;
	/** Puzzle number, or null in practice. */
	puzzle: number | null;
	target: RGB;
	saved?: Result;
	/** Called after every guess with the result so far. */
	onsave: (result: Result) => void;
}

export class Game {
	readonly mode: Mode;
	readonly puzzle: number | null;
	readonly target: RGB;
	/** Guesses that were already there when the game opened. Those rows don't replay the flip. */
	readonly restoredCount: number;

	guesses = $state<RGB[]>([]);
	status = $state<Status>('playing');
	draft = $state<Draft>(emptyDraft());
	#lockedHard = $state(false);
	#onsave: (result: Result) => void;

	/** Hard mode follows the setting until the first guess, then it's fixed for this game. */
	hard = $derived(this.guesses.length === 0 ? settings.hard : this.#lockedHard);
	feedback = $derived(this.guesses.map((g) => evaluateGuess(g, this.target, this.hard)));
	lastGuess = $derived(this.guesses.at(-1) ?? null);
	bestMatch = $derived(Math.max(0, ...this.feedback.map((f) => f.match)));
	finished = $derived(this.status !== 'playing');

	constructor(options: GameOptions) {
		this.mode = options.mode;
		this.puzzle = options.puzzle;
		this.target = options.target;
		this.#onsave = options.onsave;
		if (options.saved) {
			this.guesses = options.saved.guesses.map((g) => ({ ...g }));
			this.status = options.saved.status;
			this.#lockedHard = options.saved.hard;
		}
		this.restoredCount = this.guesses.length;
		this.draft = this.#nextDraft();
	}

	get result(): Result {
		return { guesses: this.guesses, status: this.status, hard: this.hard };
	}

	dispatch(action: DraftAction): Draft['error'] {
		if (this.finished) return;
		this.draft = reduceDraft(this.draft, action);
		return this.draft.error;
	}

	submit(): SubmitOutcome {
		if (this.finished) return 'done';
		const value = draftValue(this.draft);
		if (!value) return 'empty';
		if (this.guesses.some((g) => sameColor(g, value))) return 'duplicate';

		if (this.guesses.length === 0) this.#lockedHard = settings.hard;
		this.guesses.push(value);
		if (isWin(value, this.target)) this.status = 'won';
		else if (this.guesses.length >= MAX_GUESSES) this.status = 'lost';

		this.draft = this.#nextDraft();
		this.#onsave(this.result);
		return 'ok';
	}

	#nextDraft(): Draft {
		const last = this.guesses.at(-1);
		if (!last || this.finished || !settings.carryOver) return emptyDraft();
		const fb = evaluateGuess(last, this.target, false);
		const first = CHANNELS.findIndex((c) => fb.channels[c].tier !== 'exact');
		return emptyDraft(last, Math.max(0, first) as CellIndex);
	}
}
