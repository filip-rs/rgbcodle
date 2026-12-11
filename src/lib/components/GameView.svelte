<script lang="ts">
	import Swatch from './Swatch.svelte';
	import Board from './Board.svelte';
	import Keypad from './Keypad.svelte';
	import { game } from '#lib/state/game.svelte';
	import { toasts } from '#lib/state/toasts.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { parsePasted } from '#lib/game/parse';
	import { board, toasts as copyToasts } from '#lib/copy';
	import type { DraftAction } from '#lib/game/types';

	let draftError = $state(false);
	let announcement = $state('');

	const lastGuess = $derived(
		game.result.guesses.length > 0 ? game.result.guesses[game.result.guesses.length - 1] : null
	);
	const finished = $derived(game.result.status !== 'playing');

	$effect(() => {
		if (draftError) {
			const t = setTimeout(() => (draftError = false), 350);
			return () => clearTimeout(t);
		}
	});

	function dispatch(action: DraftAction) {
		game.dispatch(action);
	}

	function submit() {
		const outcome = game.submit();
		if (outcome === 'empty') {
			toasts.show(copyToasts.fillAll);
		} else if (outcome === 'duplicate') {
			toasts.show(copyToasts.duplicate);
		} else if (outcome === 'ok') {
			draftError = game.draft.error === 'range';
			announce();
		} else {
			draftError = game.draft.error === 'range';
		}
	}

	function announce() {
		const n = game.result.guesses.length;
		const fb = game.feedbackFor(n - 1);
		if (!fb) return;
		const parts = (['r', 'g', 'b'] as const).map((c) => {
			const f = fb.channels[c];
			const name = board.channelNames[c];
			if (f.tier === 'exact') return `${name} correct`;
			const dir = f.direction === 'up' ? 'higher' : 'lower';
			return f.tier === 'far' ? `${name} a lot ${dir}` : `${name} ${dir}`;
		});
		announcement = `Guess ${n}. ${parts.join(', ')}. ${fb.match}% match.`;
	}

	function onkeydown(e: KeyboardEvent) {
		if (ui.activeDialog || e.ctrlKey || e.metaKey || e.altKey) return;
		if (finished) return;
		if (/^[0-9]$/.test(e.key)) {
			e.preventDefault();
			dispatch({ type: 'digit', digit: e.key });
		} else if (e.key === 'Backspace') {
			e.preventDefault();
			dispatch({ type: 'backspace' });
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			dispatch({ type: 'left' });
		} else if (e.key === 'ArrowRight' || e.key === 'Tab') {
			e.preventDefault();
			dispatch({ type: 'right' });
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			dispatch({ type: 'up', shift: e.shiftKey });
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			dispatch({ type: 'down', shift: e.shiftKey });
		} else if (e.key === 'Enter') {
			e.preventDefault();
			submit();
		}
	}

	function onpaste(e: ClipboardEvent) {
		if (ui.activeDialog || finished) return;
		const text = e.clipboardData?.getData('text');
		if (!text) return;
		const rgb = parsePasted(text);
		if (rgb) {
			e.preventDefault();
			dispatch({ type: 'paste', value: rgb });
		}
	}
</script>

<svelte:window {onkeydown} {onpaste} />

<div aria-live="polite" class="sr-only">{announcement}</div>

<div class="game">
	<div class="swatch-area">
		<Swatch
			target={game.target}
			guess={lastGuess}
			merged={game.result.status === 'won'}
			reveal={game.result.status === 'lost'}
			label={game.mode === 'daily'
				? 'today'
				: game.mode === 'practice'
					? 'practice'
					: `#${game.puzzle}`}
		/>
	</div>

	<div class="board-and-input">
		<Board
			target={game.target}
			guesses={game.result.guesses}
			hard={game.result.hard}
			draft={game.draft}
			{draftError}
			onsetcursor={(i: 0 | 1 | 2) => dispatch({ type: 'set-cursor', cursor: i })}
		/>

		{#if !finished}
			<Keypad
				ondigit={(d: string) => dispatch({ type: 'digit', digit: d })}
				onbackspace={() => dispatch({ type: 'backspace' })}
				onnudge={(dir: 1 | -1) => dispatch({ type: dir === 1 ? 'up' : 'down' })}
				onsubmit={submit}
			/>
		{:else}
			<div class="finished">
				<p>{game.result.status === 'won' ? 'Solved.' : 'Out of guesses.'}</p>
				<p class="target">rgb({game.target.r}, {game.target.g}, {game.target.b})</p>
			</div>
		{/if}
	</div>
</div>

<style>
	.game {
		display: flex;
		flex-direction: column;
		gap: var(--sp-4);
		width: 100%;
		margin: 0 auto;
	}

	.board-and-input {
		display: flex;
		flex-direction: column;
		gap: var(--sp-4);
		width: 100%;
	}

	.swatch-area {
		height: clamp(96px, 24dvh, 320px);
	}

	@media (max-height: 720px) {
		.swatch-area {
			height: clamp(72px, 16dvh, 200px);
		}
	}

	@media (min-width: 900px) {
		.game {
			flex-direction: row;
			align-items: center;
			gap: 48px;
			max-width: 1080px;
			margin: 0 auto;
			flex: 1;
		}

		.swatch-area {
			width: min(70vh, 560px);
			flex: none;
			height: auto;
			aspect-ratio: 1;
		}

		.board-and-input {
			flex: 1;
			max-width: 460px;
		}
	}

	.finished {
		display: flex;
		flex-direction: column;
		gap: var(--sp-1);
		align-items: center;
		padding: var(--sp-4);
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
