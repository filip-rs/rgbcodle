export type Channel = 'r' | 'g' | 'b';

export interface RGB {
	r: number;
	g: number;
	b: number;
}

export type Tier = 'exact' | 'close' | 'near' | 'far';

export interface ChannelFeedback {
	tier: Tier;
	direction: 'up' | 'down' | null;
	diff: number;
}

export interface GuessFeedback {
	channels: Record<Channel, ChannelFeedback>;
	match: number;
}

export type Status = 'playing' | 'won' | 'lost';

export type Mode = 'daily' | 'archive' | 'practice';

export interface Result {
	guesses: RGB[];
	status: Status;
	hard: boolean;
}

export interface Draft {
	cells: [string, string, string];
	cursor: 0 | 1 | 2;
	fresh: [boolean, boolean, boolean];
	error?: 'range';
}

export interface DraftAction {
	type:
		| 'digit'
		| 'backspace'
		| 'left'
		| 'right'
		| 'tab'
		| 'up'
		| 'down'
		| 'set-cursor'
		| 'paste'
		| 'reset';
	digit?: string;
	amount?: number;
	shift?: boolean;
	cursor?: 0 | 1 | 2;
	value?: RGB;
	carry?: RGB | null;
	startCursor?: 0 | 1 | 2;
}
