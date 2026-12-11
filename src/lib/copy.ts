import type { Channel } from './game/types';

export const meta = {
	title: 'rgbcodle',
	description:
		'A daily colour guessing game. You see the colour, you guess the exact RGB. Six tries.'
};

export const header = {
	home: 'rgbcodle, back to today',
	archive: 'Archive',
	practice: 'Practice',
	stats: 'Stats',
	help: 'How to play',
	settings: 'Settings'
};

export const swatch = {
	daily: (n: number) => `#${n}`,
	practice: 'practice',
	archive: (n: number) => `#${n} from the archive`,
	you: 'you',
	preview: 'preview'
};

export const board = {
	match: 'match',
	channelNames: { r: 'Red', g: 'Green', b: 'Blue' } satisfies Record<Channel, string>
};

export const keypad = {
	backspace: 'Backspace',
	minus: 'Minus one',
	plus: 'Plus one',
	enter: 'Enter'
};

export const toasts = {
	fillAll: 'Fill in all three numbers',
	duplicate: 'You already tried that one',
	range: 'That only goes up to 255',
	copied: 'Copied',
	shared: 'Shared'
};

export const result = {
	win: (n: number) => (n === 1 ? 'First try. Suspicious.' : `Got it in ${n}.`),
	loss: 'Not this time.',
	itWas: 'It was',
	closestName: 'closest CSS name',
	best: (pct: number) => `Best guess was ${pct}% there.`,
	share: 'Share',
	stats: 'Stats',
	practice: 'Practice',
	newColour: 'New colour',
	backToArchive: 'Archive',
	nextIn: 'Next colour in',
	newOne: 'A new colour’s out.',
	playNew: 'Play it',
	practiceTally: (played: number, pct: number) => `${played} practice games, ${pct}% won`
};

export const statsDialog = {
	title: 'Stats',
	played: 'Played',
	winPercent: 'Win %',
	streak: 'Streak',
	best: 'Best streak',
	distribution: 'Guesses',
	lostRow: '✕',
	empty: 'Nothing yet. Play today’s colour and it shows up here.',
	archiveNote: 'Archive and practice games don’t count here.'
};

export const shareDialog = {
	title: 'Share',
	text: 'Copying didn’t work, so here it is. Select it and copy it yourself.'
};

export const helpDialog = {
	title: 'How to play',
	intro: [
		'There’s one new colour every day. You have to guess its exact RGB value, so three numbers from 0 to 255.',
		'You get six tries. After each one, every channel tells you how far off you are.'
	],
	examples: [
		{ value: 128, diff: 0, text: 'Spot on.' },
		{ value: 90, diff: 6, text: 'Within 10. Go up a bit.' },
		{ value: 140, diff: -30, text: 'Lower, but you’re within 50.' },
		{ value: 20, diff: 120, text: 'More than 50 off. Way higher.' }
	],
	match:
		'The % on the right is how close the whole colour looks to your eye, not just the numbers.',
	keys: 'Type on the keypad or your keyboard. Arrow keys nudge a value by 1 (hold shift for 10). You can also paste something like rgb(12, 34, 56).',
	hard: 'Hard mode drops the yellow tiles, the double arrows and the %. You just get higher or lower.',
	creditBefore: 'Heavily inspired by ',
	creditAnd: ' and ',
	creditAfter: '. Go play those too.'
};

export const settingsDialog = {
	title: 'Settings',
	theme: 'Theme',
	themes: { system: 'System', light: 'Light', dark: 'Dark' },
	hardMode: 'Hard mode',
	hardModeHint: 'Only higher or lower. No yellow, no double arrows, no %.',
	hardModeLocked: 'You can switch this once today’s game is done.',
	highContrast: 'High contrast tiles',
	highContrastHint: 'Orange and blue instead of green and yellow.',
	carryOver: 'Start from your last guess',
	carryOverHint: 'Fills each new row with your previous guess, so you only change what’s off.',
	livePreview: 'Live preview in practice',
	livePreviewHint: 'Shows your guess as you type. Practice only, it’d be too easy otherwise.',
	reset: 'Reset all data',
	resetConfirm: 'This wipes your stats, streaks and archive. Sure?',
	resetYes: 'Wipe it',
	resetNo: 'Never mind',
	resetDone: 'Everything’s gone',
	source: 'Source on GitHub'
};

export const practicePage = {
	title: 'Practice'
};

export const archivePage = {
	title: 'Archive',
	intro: 'Every colour so far. These don’t count towards your streak.',
	notOut: 'That one isn’t out yet.',
	notOutLink: 'Back to today',
	cell: (n: number, date: string, state: string) => `#${n}, ${date}${state ? `, ${state}` : ''}`,
	won: (g: number) => `solved in ${g}`,
	lost: 'not solved',
	playing: 'in progress',
	today: 'today'
};

export const errorPage = {
	notFound: 'Nothing here.',
	other: 'Something broke.',
	home: 'Back to the game'
};

export const a11y = {
	cell: (channel: string, guessNumber: number) => `${channel}, guess ${guessNumber}`,
	tile: (direction: 'up' | 'down' | null, tier: string, hard: boolean) => {
		if (tier === 'exact') return 'correct';
		const dir = direction === 'up' ? 'higher' : 'lower';
		if (hard) return dir;
		if (tier === 'close') return `${dir}, within 10`;
		if (tier === 'far') return `a lot ${dir}`;
		return dir;
	},
	guess: (n: number, parts: string[], match: number | null) =>
		`Guess ${n}. ${parts.join(', ')}.${match === null ? '' : ` ${match}% match.`}`,
	won: (n: number) => `Solved in ${n}.`,
	lost: (rgb: string) => `Out of guesses. It was ${rgb}.`
};
