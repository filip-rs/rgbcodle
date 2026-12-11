import { CLOSE, FAR } from './constants';
import type { Channel, ChannelFeedback, GuessFeedback, RGB } from './types';
import { matchPercent } from './color';

export function evaluateChannel(guess: number, target: number): ChannelFeedback {
	const diff = target - guess;
	const abs = Math.abs(diff);
	const direction = diff > 0 ? 'up' : diff < 0 ? 'down' : null;
	if (abs === 0) return { tier: 'exact', direction: null, diff: 0 };
	if (abs <= CLOSE) return { tier: 'close', direction, diff };
	if (abs <= FAR) return { tier: 'near', direction, diff };
	return { tier: 'far', direction, diff };
}

export function evaluateGuess(guess: RGB, target: RGB, hard = false): GuessFeedback {
	const raw: Record<Channel, ChannelFeedback> = {
		r: evaluateChannel(guess.r, target.r),
		g: evaluateChannel(guess.g, target.g),
		b: evaluateChannel(guess.b, target.b)
	};
	const channels: Record<Channel, ChannelFeedback> = hard
		? {
				r: { ...raw.r, tier: raw.r.tier === 'exact' ? ('exact' as const) : ('near' as const) },
				g: { ...raw.g, tier: raw.g.tier === 'exact' ? ('exact' as const) : ('near' as const) },
				b: { ...raw.b, tier: raw.b.tier === 'exact' ? ('exact' as const) : ('near' as const) }
			}
		: raw;
	// In hard mode the UI hides the match until the game ends, so always compute it.
	const match = matchPercent(guess, target);
	return { channels, match };
}

export function isWin(guess: RGB, target: RGB): boolean {
	return guess.r === target.r && guess.g === target.g && guess.b === target.b;
}

export function sameColor(a: RGB, b: RGB): boolean {
	return a.r === b.r && a.g === b.g && a.b === b.b;
}

export function isRGB(v: unknown): v is RGB {
	if (typeof v !== 'object' || v === null) return false;
	const { r, g, b } = v as Record<string, unknown>;
	return (
		Number.isInteger(r) &&
		Number.isInteger(g) &&
		Number.isInteger(b) &&
		(r as number) >= 0 &&
		(r as number) <= 255 &&
		(g as number) >= 0 &&
		(g as number) <= 255 &&
		(b as number) >= 0 &&
		(b as number) <= 255
	);
}

export const CHANNELS: readonly Channel[] = ['r', 'g', 'b'];
