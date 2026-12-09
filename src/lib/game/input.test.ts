import { describe, expect, it } from 'vitest';
import { reduceDraft, emptyDraft, draftValue } from './input';

describe('typing', () => {
	it('appends digits', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'digit', digit: '1' });
		d = reduceDraft(d, { type: 'digit', digit: '2' });
		expect(d.cells).toEqual(['12', '', '']);
		expect(d.cursor).toBe(0);
	});

	it('replaces a fresh carried cell', () => {
		let d = emptyDraft({ r: 128, g: 64, b: 32 });
		expect(d.fresh).toEqual([true, true, true]);
		d = reduceDraft(d, { type: 'digit', digit: '5' });
		expect(d.cells[0]).toBe('5');
		expect(d.cursor).toBe(1);
	});

	it('auto-advances after 3 digits', () => {
		let d = emptyDraft();
		for (const digit of ['1', '2', '3']) d = reduceDraft(d, { type: 'digit', digit });
		expect(d.cursor).toBe(1);
	});

	it('auto-advances when the next digit would overflow', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'digit', digit: '2' });
		d = reduceDraft(d, { type: 'digit', digit: '6' });
		expect(d.cursor).toBe(1);
	});

	it('typing into a full cell moves right', () => {
		let d = emptyDraft();
		for (const digit of ['2', '5', '5']) d = reduceDraft(d, { type: 'digit', digit });
		d = reduceDraft(d, { type: 'digit', digit: '3' });
		expect(d.cells).toEqual(['255', '3', '']);
	});

	it('errors on the last full cell', () => {
		const d = reduceDraft(
			{ cells: ['12', '34', '56'], cursor: 2, fresh: [false, false, false] },
			{ type: 'digit', digit: '9' }
		);
		expect(d.error).toBe('range');
	});
});

describe('backspace', () => {
	it('deletes the last char', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'digit', digit: '1' });
		d = reduceDraft(d, { type: 'backspace' });
		expect(d.cells[0]).toBe('');
	});

	it('moves left when empty', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'digit', digit: '1' });
		d = reduceDraft(d, { type: 'tab' });
		d = reduceDraft(d, { type: 'backspace' });
		expect(d.cells[0]).toBe('');
		expect(d.cursor).toBe(0);
	});
});

describe('cursor', () => {
	it('moves with arrows and tab', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'tab' });
		expect(d.cursor).toBe(1);
		d = reduceDraft(d, { type: 'left' });
		expect(d.cursor).toBe(0);
	});

	it('does not go past the ends', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'left' });
		expect(d.cursor).toBe(0);
		d = reduceDraft(d, { type: 'right' });
		d = reduceDraft(d, { type: 'right' });
		d = reduceDraft(d, { type: 'right' });
		expect(d.cursor).toBe(2);
	});
});

describe('nudging', () => {
	it('ArrowUp adds 1, Shift adds 10', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'digit', digit: '1' });
		d = reduceDraft(d, { type: 'up' });
		expect(d.cells[0]).toBe('2');
		d = reduceDraft(d, { type: 'up', shift: true });
		expect(d.cells[0]).toBe('12');
	});

	it('ArrowDown subtracts and clamps', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'down' });
		expect(d.cells[0]).toBe('0');
		d = reduceDraft(d, { type: 'up', shift: true });
		d = reduceDraft(d, { type: 'up', shift: true });
		expect(d.cells[0]).toBe('20');
		d = reduceDraft(d, { type: 'down', shift: true });
		d = reduceDraft(d, { type: 'down', shift: true });
		d = reduceDraft(d, { type: 'down' });
		expect(d.cells[0]).toBe('0');
	});

	it('clamps at 255', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'paste', value: { r: 250, g: 0, b: 0 } });
		d = reduceDraft(d, { type: 'up', shift: true });
		expect(d.cells[0]).toBe('255');
	});
});

describe('carry-over', () => {
	it('prefills and starts on the first non-exact channel', () => {
		const d = emptyDraft({ r: 10, g: 20, b: 30 }, 1);
		expect(d.cells).toEqual(['10', '20', '30']);
		expect(d.fresh).toEqual([true, true, true]);
		expect(d.cursor).toBe(1);
	});

	it('reset clears the draft', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'digit', digit: '9' });
		d = reduceDraft(d, { type: 'reset' });
		expect(d.cells).toEqual(['', '', '']);
		expect(d.fresh).toEqual([false, false, false]);
	});
});

describe('draftValue', () => {
	it('returns null with empty cells', () => {
		let d = emptyDraft();
		d = reduceDraft(d, { type: 'digit', digit: '5' });
		expect(draftValue(d)).toBeNull();
	});

	it('returns the colour when complete', () => {
		const d = emptyDraft({ r: 1, g: 22, b: 255 });
		expect(draftValue(d)).toEqual({ r: 1, g: 22, b: 255 });
	});
});
