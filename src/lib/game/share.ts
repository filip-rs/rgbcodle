import { evaluateGuess, isWin, CHANNELS } from './feedback';
import { MAX_GUESSES } from './constants';
import type { ChannelFeedback, Mode, Result, RGB } from './types';

export interface ShareInput {
	puzzle: number | null;
	mode: Mode;
	result: Result;
	target: RGB;
	site: string;
	highContrast?: boolean;
}

function tileChar({ tier, direction }: ChannelFeedback, hc: boolean): string {
	if (tier === 'exact') return hc ? '🟧' : '🟩';
	if (tier === 'close') return hc ? '🟦' : '🟨';
	if (tier === 'far') return direction === 'up' ? '⏫' : '⏬';
	return direction === 'up' ? '⬆️' : '⬇️';
}

export function buildShareText(input: ShareInput): string {
	const { mode, result, target, site, highContrast = false } = input;
	const won = result.status === 'won';
	const score = `${won ? result.guesses.length : 'X'}/${MAX_GUESSES}${result.hard ? '*' : ''}`;

	const header =
		mode === 'practice'
			? `RGBcodle practice ${score}`
			: `RGBcodle #${input.puzzle}${mode === 'archive' ? ' (archive)' : ''} ${score}`;

	const lines = [header];
	let best = 0;
	for (const guess of result.guesses) {
		const fb = evaluateGuess(guess, target, result.hard);
		best = Math.max(best, fb.match);
		let line = CHANNELS.map((c) => tileChar(fb.channels[c], highContrast)).join('');
		if (!isWin(guess, target)) line += ` ${fb.match}%`;
		lines.push(line);
	}

	if (!won) lines.push(`best ${best}%`);
	lines.push(site);
	return lines.join('\n');
}
