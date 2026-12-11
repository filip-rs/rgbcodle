<script lang="ts">
	import type { GuessFeedback, RGB } from '#lib/game/types';
	import Tile from './Tile.svelte';

	let {
		guess,
		feedback,
		hard,
		showMatch,
		matchPct
	}: {
		guess: RGB;
		feedback: GuessFeedback;
		hard: boolean;
		showMatch: boolean;
		matchPct: number;
	} = $props();

	const CHANNELS = ['r', 'g', 'b'] as const;
</script>

<div class="row">
	<div class="swatch" style:background={`rgb(${guess.r} ${guess.g} ${guess.b})`}></div>
	{#each CHANNELS as c (c)}
		<Tile channel={c} value={guess[c]} feedback={feedback.channels[c]} {hard} revealed={true} />
	{/each}
	<div class="match" class:shown={showMatch}>
		{#if showMatch}
			{#key matchPct}
				<span class="pct">{matchPct}%</span>
			{/key}
		{/if}
	</div>
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: 28px repeat(3, 1fr) 44px;
		gap: var(--sp-2);
		align-items: center;
	}

	.row :global(.tile) {
		width: 100%;
		height: var(--tile-h);
	}

	.swatch {
		width: 28px;
		height: 28px;
		border-radius: 6px;
		border: 1px solid var(--line);
		justify-self: center;
	}

	.match {
		text-align: center;
		font-weight: 600;
		font-size: 14px;
		color: var(--text-dim);
		font-variant-numeric: tabular-nums;
		opacity: 0;
	}

	.match.shown {
		animation: fade-in 300ms var(--ease) 350ms both;
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
</style>
