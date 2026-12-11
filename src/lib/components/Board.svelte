<script lang="ts">
	import type { Draft, RGB } from '#lib/game/types';
	import { evaluateGuess } from '#lib/game/feedback';
	import { MAX_GUESSES } from '#lib/game/constants';
	import { board } from '#lib/copy';
	import GuessRow from './GuessRow.svelte';
	import DraftRow from './DraftRow.svelte';

	let {
		target,
		guesses,
		hard,
		draft,
		draftError,
		onsetcursor
	}: {
		target: RGB;
		guesses: RGB[];
		hard: boolean;
		draft: Draft;
		draftError: boolean;
		onsetcursor: (i: 0 | 1 | 2) => void;
	} = $props();

	const CHANNELS = ['r', 'g', 'b'] as const;
	const DOT = { r: 'var(--ch-r)', g: 'var(--ch-g)', b: 'var(--ch-b)' } as const;
	const rows = Array.from({ length: MAX_GUESSES }, (_, i) => i);
</script>

<div class="board">
	<div class="head">
		<span></span>
		{#each CHANNELS as c (c)}
			<span class="channel">
				<span class="dot" style:background={DOT[c]}></span>
				{c.toUpperCase()}
			</span>
		{/each}
		<span class="match">{board.match}</span>
	</div>
	{#each rows as i (i)}
		{#if guesses[i]}
			<GuessRow
				guess={guesses[i]}
				feedback={evaluateGuess(guesses[i], target, hard)}
				{hard}
				showMatch={!hard}
				matchPct={evaluateGuess(guesses[i], target, false).match}
			/>
		{:else if i === guesses.length && guesses.length < MAX_GUESSES}
			<DraftRow {draft} error={draftError} {onsetcursor} />
		{:else}
			<div class="empty">
				<span></span>
				{#each CHANNELS as _c (i + _c)}
					<div class="tile"></div>
				{/each}
				<span></span>
			</div>
		{/if}
	{/each}
</div>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: var(--sp-2);
	}

	.head,
	.empty {
		display: grid;
		grid-template-columns: 28px repeat(3, 1fr) 44px;
		gap: var(--sp-2);
		align-items: center;
	}

	.channel {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--sp-1);
		font-size: 12px;
		font-weight: 600;
		color: var(--text-dim);
	}

	.dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
	}

	.match {
		text-align: center;
		font-size: 12px;
		font-weight: 600;
		color: var(--text-dim);
	}

	.empty .tile {
		height: var(--tile-h);
		border-radius: var(--r-tile);
		border: 1px dashed var(--line);
	}
</style>
