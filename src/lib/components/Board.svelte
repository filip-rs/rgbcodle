<script lang="ts">
	import type { CellIndex } from '#lib/game/types';
	import type { Game } from '#lib/state/game.svelte';
	import { CHANNELS } from '#lib/game/feedback';
	import { MAX_GUESSES } from '#lib/game/constants';
	import { board } from '#lib/copy';
	import Tile from './Tile.svelte';
	import DraftRow from './DraftRow.svelte';

	let {
		game,
		shake,
		onsetcursor
	}: {
		game: Game;
		shake: number;
		onsetcursor: (i: CellIndex) => void;
	} = $props();

	const rows = Array.from({ length: MAX_GUESSES }, (_, i) => i);
	const css = (c: { r: number; g: number; b: number }) => `rgb(${c.r} ${c.g} ${c.b})`;
	const showMatch = $derived(!game.hard || game.finished);
</script>

<div class="board" class:finished={game.finished}>
	<div class="head" aria-hidden="true">
		<span></span>
		{#each CHANNELS as c (c)}
			<span class="channel"><span class="dot {c}"></span>{c.toUpperCase()}</span>
		{/each}
		<span class="match-head">{showMatch ? board.match : ''}</span>
	</div>

	{#each rows as i (i)}
		{@const guess = game.guesses[i]}
		{@const fb = game.feedback[i]}
		{#if guess && fb}
			{@const animate = i >= game.restoredCount}
			<div class="row">
				<span class="mini" style:background={css(guess)} aria-hidden="true"></span>
				{#each CHANNELS as c, j (c)}
					<Tile
						value={guess[c]}
						feedback={fb.channels[c]}
						hard={game.hard}
						{animate}
						delay={j * 120}
						label={board.channelNames[c]}
					/>
				{/each}
				<span class="match" class:animate>{showMatch ? `${fb.match}%` : ''}</span>
			</div>
		{:else if i === game.guesses.length && !game.finished}
			<DraftRow draft={game.draft} guessNumber={i + 1} {shake} {onsetcursor} />
		{:else if !game.finished}
			<div class="row empty" aria-hidden="true">
				<span></span>
				<span class="slot"></span>
				<span class="slot"></span>
				<span class="slot"></span>
				<span></span>
			</div>
		{/if}
	{/each}
</div>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: var(--board-gap);
	}

	.head,
	.row {
		display: grid;
		grid-template-columns: var(--board-cols);
		gap: var(--board-gap);
		align-items: center;
	}

	.channel {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 5px;
		font-size: 12px;
		font-weight: 600;
		color: var(--text-dim);
	}

	.dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
	}

	.dot.r {
		background: var(--ch-r);
	}

	.dot.g {
		background: var(--ch-g);
	}

	.dot.b {
		background: var(--ch-b);
	}

	.match-head {
		text-align: center;
		font-size: 12px;
		font-weight: 600;
		color: var(--text-dim);
	}

	.mini {
		width: 26px;
		height: 26px;
		border-radius: 7px;
		justify-self: center;
		box-shadow: inset 0 0 0 1px oklch(0 0 0 / 0.1);
	}

	.match {
		text-align: center;
		font-size: 14px;
		font-weight: 600;
		color: var(--text-dim);
	}

	.match.animate {
		animation: fade 300ms var(--ease) 500ms both;
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	.slot {
		height: var(--tile-h);
		border-radius: var(--r-tile);
		border: 1.5px dashed var(--line);
	}
</style>
