import { describe, expect, it } from 'vitest';
import { reduceDraft, emptyDraft, draftValue } from './input';
import type { Draft, DraftAction } from './types';

function run(d: Draft, ...actions: DraftAction[]): Draft {
	return actions.reduce(reduceDraft, d);
}

function type(d: Draft, digits: string): Draft {
	return run(d, ...[...digits].map((digit): DraftAction => ({ type: 'digit', digit })));
}

describe('typing', () => {
	it('appends digits', () => {
		const d = type(emptyDraft(), '12');
		expect(d.cells).toEqual(['12', '', '']);
		expect(d.cursor).toBe(0);
	});

	it('replaces a carried-over cell and stays on it', () => {
		let d = emptyDraft({ r: 128, g: 64, b: 32 });
		d = type(d, '1');
		expect(d.cells).toEqual(['1', '64', '32']);
		expect(d.cursor).toBe(0);
		d = type(d, '50');
		expect(d.cells[0]).toBe('150');
		expect(d.cursor).toBe(1);
	});

	it('auto-advances after 3 digits', () => {
		expect(type(emptyDraft(), '123').cursor).toBe(1);
	});

	it('auto-advances when another digit would overflow', () => {
		const d = type(emptyDraft(), '26');
		expect(d.cells[0]).toBe('26');
		expect(d.cursor).toBe(1);
	});

	it('stays on 25 since 250-255 are still possible', () => {
		expect(type(emptyDraft(), '25').cursor).toBe(0);
	});

	it('starts the next number when a digit does not fit', () => {
		const d = type(emptyDraft(), '256');
		expect(d.cells).toEqual(['25', '6', '']);
		expect(d.cursor).toBe(1);
	});

	it('types a full colour in one go', () => {
		const d = type(emptyDraft(), '71134' + '53');
		expect(d.cells).toEqual(['71', '134', '53']);
	});

	it('treats zero-padded input as three digits', () => {
		const d = type(emptyDraft(), '007012255');
		expect(d.cells).toEqual(['007', '012', '255']);
		expect(draftValue(d)).toEqual({ r: 7, g: 12, b: 255 });
	});

	it('flags an overflow on the last cell', () => {
		const d = run(
			{ cells: ['12', '34', '56'], cursor: 2, fresh: [false, false, false] },
			{ type: 'digit', digit: '9' }
		);
		expect(d.error).toBe('range');
		expect(d.cells[2]).toBe('56');
	});

	it('clears the error on the next action', () => {
		let d = run(
			{ cells: ['12', '34', '56'], cursor: 2, fresh: [false, false, false] },
			{ type: 'digit', digit: '9' }
		);
		d = run(d, { type: 'left' });
		expect(d.error).toBeUndefined();
	});
});

describe('backspace', () => {
	it('deletes the last char', () => {
		expect(run(type(emptyDraft(), '12'), { type: 'backspace' }).cells[0]).toBe('1');
	});

	it('moves left and deletes there when the cell is empty', () => {
		const d = run(type(emptyDraft(), '12'), { type: 'right' }, { type: 'backspace' });
		expect(d.cells[0]).toBe('1');
		expect(d.cursor).toBe(0);
	});

	it('clears a carried-over cell in one go', () => {
		const d = run(emptyDraft({ r: 128, g: 64, b: 32 }, 1), { type: 'backspace' });
		expect(d.cells).toEqual(['128', '', '32']);
	});

	it('does nothing at the very start', () => {
		const d = run(emptyDraft(), { type: 'backspace' });
		expect(d.cells).toEqual(['', '', '']);
		expect(d.cursor).toBe(0);
	});
});

describe('cursor', () => {
	it('moves left and right within bounds', () => {
		let d = run(emptyDraft(), { type: 'left' });
		expect(d.cursor).toBe(0);
		d = run(d, { type: 'right' }, { type: 'right' }, { type: 'right' });
		expect(d.cursor).toBe(2);
	});

	it('can be set directly', () => {
		expect(run(emptyDraft(), { type: 'set-cursor', cursor: 2 }).cursor).toBe(2);
	});
});

describe('nudge', () => {
	it('adds and subtracts', () => {
		let d = type(emptyDraft(), '1');
		d = run(d, { type: 'nudge', amount: 1 });
		expect(d.cells[0]).toBe('2');
		d = run(d, { type: 'nudge', amount: 10 });
		expect(d.cells[0]).toBe('12');
	});

	it('treats an empty cell as 0 and clamps', () => {
		let d = run(emptyDraft(), { type: 'nudge', amount: -1 });
		expect(d.cells[0]).toBe('0');
		d = run(emptyDraft({ r: 250, g: 0, b: 0 }), { type: 'nudge', amount: 10 });
		expect(d.cells[0]).toBe('255');
	});

	it('keeps the rest of a carried-over row intact', () => {
		const d = run(emptyDraft({ r: 10, g: 20, b: 30 }), { type: 'nudge', amount: 1 });
		expect(d.cells).toEqual(['11', '20', '30']);
		expect(d.fresh).toEqual([false, true, true]);
	});
});

describe('carry-over and paste', () => {
	it('prefills and starts on the given cell', () => {
		const d = emptyDraft({ r: 10, g: 20, b: 30 }, 1);
		expect(d.cells).toEqual(['10', '20', '30']);
		expect(d.fresh).toEqual([true, true, true]);
		expect(d.cursor).toBe(1);
	});

	it('paste fills every cell', () => {
		const d = run(emptyDraft(), { type: 'paste', value: { r: 1, g: 2, b: 3 } });
		expect(d.cells).toEqual(['1', '2', '3']);
		expect(d.cursor).toBe(0);
	});
});

describe('draftValue', () => {
	it('returns null with empty cells', () => {
		expect(draftValue(type(emptyDraft(), '5'))).toBeNull();
	});

	it('returns the colour when complete', () => {
		expect(draftValue(emptyDraft({ r: 1, g: 22, b: 255 }))).toEqual({ r: 1, g: 22, b: 255 });
	});
});
