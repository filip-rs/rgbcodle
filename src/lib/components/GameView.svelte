<script lang="ts">
	import Swatch from './Swatch.svelte';
	import Board from './Board.svelte';
	import Keypad from './Keypad.svelte';
	import ResultPanel from './ResultPanel.svelte';
	import type { Game } from '#lib/state/game.svelte';
	import { settings } from '#lib/state/settings.svelte';
	import { toasts } from '#lib/state/toasts.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { parsePasted } from '#lib/game/parse';
	import { draftValue } from '#lib/game/input';
	import { CHANNELS } from '#lib/game/feedback';
	import type { CellIndex, DraftAction } from '#lib/game/types';
	import { a11y, board, swatch, toasts as copy } from '#lib/copy';

	let {
		game,
		onnew,
		onnextday
	}: {
		game: Game;
		onnew?: () => void;
		onnextday?: () => void;
	} = $props();

	let shake = $state(0);
	let announcement = $state('');
	// Only animate the result panel if the game ended while it was on screen.
	const finishedOnLoad = $derived(
		game.restoredCount > 0 && game.finished && game.guesses.length === game.restoredCount
	);

	const label = $derived(
		game.mode === 'practice'
			? swatch.practice
			: game.mode === 'daily'
				? swatch.daily(game.puzzle ?? 0)
				: swatch.archive(game.puzzle ?? 0)
	);

	const preview = $derived(
		game.mode === 'practice' && settings.livePreview && !game.finished
			? draftValue(game.draft)
			: null
	);

	function dispatch(action: DraftAction) {
		if (game.dispatch(action) === 'range') {
			shake++;
			toasts.show(copy.range);
		}
	}

	function submit() {
		const outcome = game.submit();
		if (outcome === 'empty') {
			shake++;
			toasts.show(copy.fillAll);
		} else if (outcome === 'duplicate') {
			shake++;
			toasts.show(copy.duplicate);
		} else if (outcome === 'ok') {
			announce();
		}
	}

	function announce() {
		const n = game.guesses.length;
		const fb = game.feedback[n - 1];
		const parts = CHANNELS.map(
			(c) =>
				`${board.channelNames[c]} ${a11y.tile(fb.channels[c].direction, fb.channels[c].tier, game.hard)}`
		);
		const t = game.target;
		announcement =
			a11y.guess(n, parts, game.hard ? null : fb.match) +
			(game.status === 'won'
				? ` ${a11y.won(n)}`
				: game.status === 'lost'
					? ` ${a11y.lost(`rgb(${t.r}, ${t.g}, ${t.b})`)}`
					: '');
	}

	function isTyping(el: EventTarget | null) {
		return el instanceof HTMLElement && el.closest('input, textarea, select, [contenteditable]');
	}

	function onkeydown(e: KeyboardEvent) {
		if (ui.dialog || game.finished || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) {
			return;
		}
		const key = e.key;
		let action: DraftAction | null = null;
		if (/^[0-9]$/.test(key)) action = { type: 'digit', digit: key };
		else if (key === 'Backspace') action = { type: 'backspace' };
		else if (key === 'Delete') action = { type: 'delete' };
		else if (key === 'ArrowLeft') action = { type: 'left' };
		else if (key === 'ArrowRight') action = { type: 'right' };
		else if (key === 'ArrowUp') action = { type: 'nudge', amount: e.shiftKey ? 10 : 1 };
		else if (key === 'ArrowDown') action = { type: 'nudge', amount: e.shiftKey ? -10 : -1 };
		else if (key === 'Enter') {
			// Let Enter on a focused button or link do its own thing.
			const el = e.target as HTMLElement | null;
			if (el?.closest('a, button') || e.repeat) return;
			e.preventDefault();
			submit();
			return;
		}
		if (action) {
			e.preventDefault();
			dispatch(action);
		}
	}

	function onpaste(e: ClipboardEvent) {
		if (ui.dialog || game.finished || isTyping(e.target)) return;
		const rgb = parsePasted(e.clipboardData?.getData('text') ?? '');
		if (rgb) {
			e.preventDefault();
			dispatch({ type: 'paste', value: rgb });
		}
	}
</script>

<svelte:window {onkeydown} {onpaste} />

<div class="sr-only" aria-live="polite">{announcement}</div>

<div class="game" class:finished={game.finished}>
	<div class="swatch-area">
		<Swatch
			target={game.target}
			guess={preview ?? game.lastGuess}
			guessLabel={preview ? swatch.preview : swatch.you}
			{label}
			merged={game.status === 'won'}
			reveal={game.status === 'lost'}
			animate={!finishedOnLoad}
		/>
	</div>

	<div class="side">
		<Board
			{game}
			{shake}
			onsetcursor={(cursor: CellIndex) => dispatch({ type: 'set-cursor', cursor })}
		/>

		{#if game.finished}
			<ResultPanel {game} animate={!finishedOnLoad} {onnew} {onnextday} />
		{:else}
			<Keypad
				ondigit={(digit: string) => dispatch({ type: 'digit', digit })}
				onbackspace={() => dispatch({ type: 'backspace' })}
				onnudge={(amount: number) => dispatch({ type: 'nudge', amount })}
				onsubmit={submit}
			/>
		{/if}
	</div>
</div>

<style>
	.game {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--sp-4);
		min-height: 0;
	}

	.swatch-area {
		flex: 1 1 0;
		min-height: 110px;
	}

	.finished .swatch-area {
		min-height: 84px;
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: var(--sp-4);
	}

	@media (min-width: 900px) {
		.game {
			flex: none;
			flex-direction: row;
			align-items: center;
			justify-content: center;
			gap: 56px;
			margin: auto 0;
		}

		.swatch-area {
			flex: none;
			width: min(68dvh, 540px);
			aspect-ratio: 1;
		}

		.side {
			width: 420px;
			flex: none;
		}
	}
</style>
