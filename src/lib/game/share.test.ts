import { describe, expect, it } from 'vitest';
import { buildShareText } from './share';
import type { Result, RGB } from './types';

const target: RGB = { r: 71, g: 134, b: 53 };
const site = 'rgbcodle.vercel.app';

function feedbackOf(guesses: RGB[], status: Result['status'], hard = false): Result {
	return { guesses, status, hard };
}

describe('buildShareText', () => {
	it('builds a win share', () => {
		const result = feedbackOf(
			[{ r: 71, g: 140, b: 120 }, { r: 71, g: 134, b: 40 }, { r: 71, g: 134, b: 45 }, target],
			'won'
		);
		expect(buildShareText({ puzzle: 782, mode: 'daily', result, target, site })).toBe(
			['RGBcodle #782 4/6', '🟩🟨⏬ 83%', '🟩🟩⬆️ 98%', '🟩🟩🟨 98%', '🟩🟩🟩', site].join('\n')
		);
	});

	it('builds a loss share with best %', () => {
		const result = feedbackOf([{ r: 10, g: 10, b: 10 }], 'lost');
		const text = buildShareText({ puzzle: 782, mode: 'daily', result, target, site });
		expect(text.startsWith('RGBcodle #782 X/6\n')).toBe(true);
		expect(text).toContain(`best ${text.match(/best (\d+)%/)![1]}%`);
		expect(text.endsWith(site)).toBe(true);
	});

	it('marks hard mode', () => {
		const result = feedbackOf([target], 'won', true);
		const text = buildShareText({ puzzle: 5, mode: 'daily', result, target, site });
		expect(text.startsWith('RGBcodle #5 1/6*')).toBe(true);
		expect(text).toContain('🟩🟩🟩');
	});

	it('uses archive and practice headers', () => {
		const result = feedbackOf([target], 'won');
		expect(
			buildShareText({ puzzle: 123, mode: 'archive', result, target, site }).split('\n')[0]
		).toBe('RGBcodle #123 (archive) 1/6');
		expect(
			buildShareText({ puzzle: null, mode: 'practice', result, target, site }).split('\n')[0]
		).toBe('RGBcodle practice 1/6');
	});

	it('shows far tiles', () => {
		const result = feedbackOf([{ r: 0, g: 255, b: 200 }], 'lost');
		const text = buildShareText({ puzzle: 1, mode: 'daily', result, target, site });
		expect(text.split('\n')[1]).toMatch(/⏫|⏬/);
	});

	it('high contrast swaps tile colours', () => {
		const result = feedbackOf([{ r: 71, g: 140, b: 50 }], 'lost');
		const text = buildShareText({
			puzzle: 1,
			mode: 'daily',
			result,
			target,
			site,
			highContrast: true
		});
		expect(text.split('\n')[1]).toContain('🟧');
	});

	it('marks a hard mode loss too', () => {
		const result = feedbackOf([{ r: 0, g: 0, b: 0 }], 'lost', true);
		const text = buildShareText({ puzzle: 5, mode: 'daily', result, target, site });
		expect(text.split('\n')[0]).toBe('RGBcodle #5 X/6*');
		expect(text.split('\n')[1]).toMatch(/^⬆️⬆️⬆️ \d+%$/);
	});
});
