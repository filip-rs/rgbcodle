import type { CellIndex, Draft, DraftAction, RGB } from './types';

export function emptyDraft(carry: RGB | null = null, cursor: CellIndex = 0): Draft {
	if (carry) {
		return {
			cells: [String(carry.r), String(carry.g), String(carry.b)],
			cursor,
			fresh: [true, true, true]
		};
	}
	return { cells: ['', '', ''], cursor, fresh: [false, false, false] };
}

export function draftValue(draft: Draft): RGB | null {
	if (draft.cells.some((c) => c === '')) return null;
	const [r, g, b] = draft.cells.map(Number);
	return { r, g, b };
}

function withCell(draft: Draft, i: CellIndex, value: string): Draft {
	const cells = [...draft.cells] as Draft['cells'];
	const fresh = [...draft.fresh] as Draft['fresh'];
	cells[i] = value;
	fresh[i] = false;
	return { cells, fresh, cursor: draft.cursor };
}

function clamp(v: number): number {
	return Math.max(0, Math.min(255, v));
}

// A cell is "done" once another digit can't fit, so the cursor can move on by itself.
function isComplete(cell: string): boolean {
	return cell.length === 3 || Number(cell) * 10 > 255;
}

function typeDigit(draft: Draft, d: string): Draft {
	const i = draft.cursor;
	const cell = draft.fresh[i] ? '' : draft.cells[i];
	const candidate = cell + d;

	if (Number(candidate) <= 255 && candidate.length <= 3) {
		const next = withCell(draft, i, candidate);
		if (isComplete(candidate) && i < 2) next.cursor = (i + 1) as CellIndex;
		return next;
	}

	if (i < 2) {
		// The current number is finished, so this digit starts the next one.
		const j = (i + 1) as CellIndex;
		const next = withCell(draft, j, d);
		next.cursor = j;
		return next;
	}

	return { ...draft, error: 'range' };
}

function backspace(draft: Draft): Draft {
	let i = draft.cursor;
	if (draft.cells[i] === '' && i > 0) i = (i - 1) as CellIndex;
	const cell = draft.cells[i];
	const next = withCell(draft, i, draft.fresh[i] ? '' : cell.slice(0, -1));
	next.cursor = i;
	return next;
}

export function reduceDraft(draft: Draft, action: DraftAction): Draft {
	const d: Draft = { cells: draft.cells, cursor: draft.cursor, fresh: draft.fresh };
	switch (action.type) {
		case 'digit':
			return /^[0-9]$/.test(action.digit) ? typeDigit(d, action.digit) : d;
		case 'backspace':
			return backspace(d);
		case 'delete':
			return withCell(d, d.cursor, '');
		case 'left':
			return { ...d, cursor: Math.max(0, d.cursor - 1) as CellIndex };
		case 'right':
			return { ...d, cursor: Math.min(2, d.cursor + 1) as CellIndex };
		case 'set-cursor':
			return { ...d, cursor: action.cursor };
		case 'nudge': {
			const current = d.cells[d.cursor] === '' ? 0 : Number(d.cells[d.cursor]);
			return withCell(d, d.cursor, String(clamp(current + action.amount)));
		}
		case 'paste':
			return emptyDraft(action.value, 0);
	}
}
