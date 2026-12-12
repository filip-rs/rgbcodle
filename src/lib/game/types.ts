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

export type CellIndex = 0 | 1 | 2;

export interface Draft {
	cells: [string, string, string];
	cursor: CellIndex;
	fresh: [boolean, boolean, boolean];
	error?: 'range';
}

export type DraftAction =
	| { type: 'digit'; digit: string }
	| { type: 'backspace' }
	| { type: 'delete' }
	| { type: 'left' }
	| { type: 'right' }
	| { type: 'nudge'; amount: number }
	| { type: 'set-cursor'; cursor: CellIndex }
	| { type: 'paste'; value: RGB };
