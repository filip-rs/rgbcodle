export const meta = {
	title: 'rgbcodle',
	description:
		'A daily colour guessing game. See the colour, guess its red, green and blue values in six tries.'
};

export const header = {
	archive: 'Archive',
	practice: 'Practice',
	stats: 'Stats',
	help: 'Help',
	settings: 'Settings',
	puzzle: (n: number) => `#${n}`,
	practiceLabel: 'practice',
	archiveLabel: (n: number) => `#${n} · archive`
};

export const board = {
	match: 'match',
	channelNames: { r: 'Red', g: 'Green', b: 'Blue' } as const
};

export const toasts = {
	fillAll: 'Fill in all three numbers',
	duplicate: 'You already tried that one',
	copied: 'Copied',
	shareFailed: 'Sharing did not work'
};

export const result = {
	win: (n: number) => (n === 1 ? 'First try. Suspicious.' : `Got it in ${n}.`),
	loss: 'Not this time.',
	bestMatch: 'closest',
	share: 'Share',
	stats: 'Stats',
	practice: 'Practice',
	nextIn: 'Next colour in'
};

export const statsDialog = {
	title: 'Stats',
	played: 'Played',
	winPercent: 'Win %',
	streak: 'Streak',
	best: 'Best',
	distribution: 'Guesses',
	lost: 'Lost'
};

export const helpDialog = {
	title: 'How to play',
	intro: 'You get one colour a day. Guess its exact red, green and blue values in six tries.',
	exampleTitle: 'Examples',
	exampleExact: {
		value: [212, 87, 140] as [number, number, number],
		text: 'R is exactly right. The tick means spot on.'
	},
	exampleClose: {
		value: [140, 60, 90] as [number, number, number],
		text: 'G is within 10 of the answer. The arrow points the way to go.'
	},
	exampleFar: {
		value: [30, 200, 10] as [number, number, number],
		text: 'B is more than 50 away. Double arrows, long way off.'
	},
	keys: 'Type numbers, use the arrow keys to nudge a value by one (shift for ten), or paste an rgb() string anywhere.',
	credit: 'Inspired by Hexcodle and Wordle.'
};

export const settingsDialog = {
	title: 'Settings',
	theme: 'Theme',
	themes: { system: 'System', light: 'Light', dark: 'Dark' } as const,
	hardMode: 'Hard mode',
	hardModeHint: 'No match %, no tier colours, only arrows.',
	hardModeLocked: "Finish today's game to change this.",
	highContrast: 'High contrast tiles',
	carryOver: 'Carry over last guess',
	reset: 'Reset all data',
	resetConfirm: 'This wipes your stats, streaks and archive progress. Sure?',
	yes: 'Yes, wipe it',
	no: 'Keep it',
	github: 'GitHub'
};

export const practice = {
	title: 'Practice',
	newColour: 'New colour',
	livePreview: 'Live preview',
	played: 'Played',
	won: 'Won',
	winPercent: 'Win %'
};

export const archive = {
	title: 'Archive',
	notOut: "That one isn't out yet",
	solved: (n: number) => `${n}/6`,
	lost: 'Lost',
	empty: 'Nothing here yet'
};

export const errorPage = {
	title: '404',
	text: "That page doesn't exist.",
	home: 'Back to the game'
};

export const a11y = {
	cellLabel: (name: string) => name,
	tileLabel: (name: string, value: number, tier: string, direction: string, far: boolean) => {
		const tierText =
			tier === 'exact'
				? 'correct'
				: direction === 'up'
					? far
						? 'a lot higher'
						: 'higher'
					: far
						? 'a lot lower'
						: 'lower';
		return `${name} ${value}, ${tierText}`;
	},
	guessAnnouncement: (n: number, parts: string[], match: number) =>
		`Guess ${n}. ${parts.join(', ')}. ${match}% match.`
};
