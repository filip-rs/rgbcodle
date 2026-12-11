<script lang="ts">
	import type { Draft } from '#lib/game/types';
	import { board } from '#lib/copy';

	let {
		draft,
		error,
		onsetcursor
	}: {
		draft: Draft;
		error: boolean;
		onsetcursor: (i: 0 | 1 | 2) => void;
	} = $props();

	const CHANNELS = ['r', 'g', 'b'] as const;
</script>

<div class="row" class:shake={error}>
	<span class="lead"></span>
	{#each CHANNELS as c, i (c)}
		<button
			type="button"
			class="cell"
			class:cursor={draft.cursor === i}
			aria-label={board.channelNames[c]}
			onclick={() => onsetcursor(i as 0 | 1 | 2)}
		>
			{#if draft.cells[i]}
				<span class="value">{draft.cells[i]}</span>
			{:else if draft.cursor === i}
				<span class="caret"></span>
			{:else}
				<span class="placeholder"></span>
			{/if}
		</button>
	{/each}
	<span class="match-hint"></span>
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: 28px repeat(3, 1fr) 44px;
		gap: var(--sp-2);
		align-items: center;
	}

	.lead {
		width: 6px;
		justify-self: center;
	}

	.cell {
		height: var(--tile-h);
		border-radius: var(--r-tile);
		border: 1px solid var(--text-dim);
		display: grid;
		place-items: center;
		font-weight: 600;
		font-size: 20px;
		font-variant-numeric: tabular-nums;
		transition: border-color 120ms var(--ease);
	}

	.cell.cursor {
		border: 2px solid var(--text);
	}

	.caret {
		width: 1px;
		height: 22px;
		background: var(--text);
		animation: blink 1s step-end infinite;
	}

	.placeholder {
		width: 1px;
		height: 22px;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	.shake {
		animation: shake 300ms var(--ease);
	}

	@keyframes shake {
		25% {
			transform: translateX(-4px);
		}
		75% {
			transform: translateX(4px);
		}
	}
</style>
