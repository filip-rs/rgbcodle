import type { Draft, DraftAction, RGB } from './types';

export function emptyDraft(carry: RGB | null = null, startCursor: 0 | 1 | 2 = 0): Draft {
	if (carry) {
		return {
			cells: [String(carry.r), String(carry.g), String(carry.b)],
			cursor: startCursor,
			fresh: [true, true, true]
		};
	}
	return { cells: ['', '', ''], cursor: startCursor, fresh: [false, false, false] };
}

export function draftValue(draft: Draft): RGB | null {
	const n = draft.cells.map((c) => (c === '' ? null : Number(c)));
	if (n.some((v) => v === null)) return null;
	return { r: n[0]!, g: n[1]!, b: n[2]! };
}

function cellValue(cell: string): number {
	return cell === '' ? 0 : Number(cell);
}

function setCell(draft: Draft, i: 0 | 1 | 2, value: string): Draft {
	const cells = [...draft.cells] as [string, string, string];
	const fresh = [...draft.fresh] as [boolean, boolean, boolean];
	cells[i] = value;
	fresh[i] = false;
	return { ...draft, cells, fresh };
}

function nextCursor(draft: Draft): 0 | 1 | 2 {
	return Math.min(2, draft.cursor + 1) as 0 | 1 | 2;
}

function appendDigit(draft: Draft, d: string): Draft {
	const i = draft.cursor;
	const cell = draft.cells[i];
	if (draft.fresh[i]) {
		const next = setCell(draft, i, d);
		return { ...next, cursor: nextCursor(draft) };
	}
	const candidate = cell + d;
	const value = Number(candidate);
	if (candidate.length <= 3 && value <= 255) {
		const next = setCell(draft, i, candidate);
		if (candidate.length === 3 || value * 10 > 255) {
			return { ...next, cursor: nextCursor(next) };
		}
		return next;
	}
	if (cell !== '' && i < 2) {
		const moved = { ...draft, cursor: (i + 1) as 0 | 1 | 2 };
		return appendDigit(moved, d);
	}
	return { ...draft, error: 'range' };
}

function nudge(draft: Draft, amount: number): Draft {
	const i = draft.cursor;
	const value = Math.max(0, Math.min(255, cellValue(draft.cells[i]) + amount));
	return setCell(draft, i, String(value));
}

function clearError(draft: Draft): Draft {
	return 'error' in draft ? { ...draft, error: undefined } : draft;
}

export function reduceDraft(draft: Draft, action: DraftAction): Draft {
	switch (action.type) {
		case 'digit': {
			if (!/^[0-9]$/.test(action.digit ?? '')) return draft;
			return appendDigit(clearError(draft), action.digit!);
		}
		case 'backspace': {
			draft = clearError(draft);
			const i = draft.cursor;
			if (draft.cells[i] !== '') {
				return setCell(draft, i, draft.cells[i].slice(0, -1));
			}
			if (i > 0) {
				const prev = (i - 1) as 0 | 1 | 2;
				return setCell({ ...draft, cursor: prev }, prev, '');
			}
			return draft;
		}
		case 'left':
			return clearError({ ...draft, cursor: Math.max(0, draft.cursor - 1) as 0 | 1 | 2 });
		case 'right':
		case 'tab':
			return clearError({ ...draft, cursor: nextCursor(draft) });
		case 'up':
			return nudge(clearError(draft), action.shift ? 10 : 1);
		case 'down':
			return nudge(clearError(draft), action.shift ? -10 : -1);
		case 'set-cursor':
			return clearError({ ...draft, cursor: action.cursor ?? 0 });
		case 'paste': {
			const v = action.value;
			if (!v) return draft;
			return {
				cells: [String(v.r), String(v.g), String(v.b)],
				cursor: 0,
				fresh: [true, true, true]
			};
		}
		case 'reset':
			return emptyDraft(action.carry ?? null, action.startCursor ?? 0);
	}
	return draft;
}
