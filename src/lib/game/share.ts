import { evaluateGuess, CHANNELS } from './feedback';
import { matchPercent } from './color';
import type { Result, RGB } from './types';

export interface ShareInput {
	puzzle: number | null;
	mode: 'daily' | 'archive' | 'practice';
	result: Result;
	target: RGB;
	site: string;
	highContrast?: boolean;
}

function tileChar(tier: string, direction: string | null, hard: boolean, hc: boolean): string {
	if (tier === 'exact') return hc ? '🟧' : '🟩';
	if (hard) return direction === 'up' ? '⬆️' : '⬇️';
	if (tier === 'close') return hc ? '🟦' : '🟨';
	if (tier === 'far') return direction === 'up' ? '⏫' : '⏬';
	return direction === 'up' ? '⬆️' : '⬇️';
}

export function buildShareText(input: ShareInput): string {
	const { mode, result, target, site, highContrast = false } = input;
	const hard = result.hard;
	const won = result.status === 'won';
	const tries = won ? `${result.guesses.length}/6${hard ? '*' : ''}` : 'X/6';

	let header: string;
	if (mode === 'daily') header = `RGBcodle #${input.puzzle} ${tries}`;
	else if (mode === 'archive') header = `RGBcodle #${input.puzzle} (archive) ${tries}`;
	else header = `RGBcodle practice ${tries}`;

	const lines = [header];
	for (const guess of result.guesses) {
		const fb = evaluateGuess(guess, target, hard);
		const exact = guess.r === target.r && guess.g === target.g && guess.b === target.b;
		let line = CHANNELS.map((c) =>
			tileChar(fb.channels[c].tier, fb.channels[c].direction, hard, highContrast)
		).join('');
		if (!hard && !exact) line += ` ${fb.match}%`;
		lines.push(line);
	}

	if (!won) {
		const best = Math.max(...result.guesses.map((g) => matchPercent(g, target)));
		lines.push(`best ${best}%`);
	}
	lines.push(site);
	return lines.join('\n');
}
