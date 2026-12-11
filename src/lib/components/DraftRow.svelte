<script lang="ts">
	import type { CellIndex, Draft } from '#lib/game/types';
	import { CHANNELS } from '#lib/game/feedback';
	import { a11y, board } from '#lib/copy';

	let {
		draft,
		guessNumber,
		shake,
		onsetcursor
	}: {
		draft: Draft;
		guessNumber: number;
		shake: number;
		onsetcursor: (i: CellIndex) => void;
	} = $props();

	let cells: HTMLElement[] = $state([]);
	let row: HTMLElement | undefined = $state();

	$effect(() => {
		if (shake === 0 || !row) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		row.animate(
			[0, -5, 5, -5, 5, 0].map((x) => ({ transform: `translateX(${x}px)` })),
			{ duration: 280, easing: 'ease-out' }
		);
	});

	// If a cell has keyboard focus, keep focus on whichever cell the cursor moved to.
	$effect(() => {
		const target = cells[draft.cursor];
		if (target && cells.includes(document.activeElement as HTMLElement)) target.focus();
	});
</script>

<div class="row" bind:this={row}>
	<span class="lead" aria-hidden="true"></span>
	{#each CHANNELS as c, i (c)}
		<div
			bind:this={cells[i]}
			class="cell"
			class:cursor={draft.cursor === i}
			class:fresh={draft.fresh[i]}
			role="spinbutton"
			tabindex="0"
			aria-label={a11y.cell(board.channelNames[c], guessNumber)}
			aria-valuemin={0}
			aria-valuemax={255}
			aria-valuenow={draft.cells[i] === '' ? undefined : Number(draft.cells[i])}
			onfocus={() => onsetcursor(i as CellIndex)}
			onpointerdown={() => onsetcursor(i as CellIndex)}
		>
			<span class="value">{draft.cells[i]}</span>
			{#if draft.cursor === i && !draft.fresh[i]}
				<span class="caret" aria-hidden="true"></span>
			{/if}
		</div>
	{/each}
	<span aria-hidden="true"></span>
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: var(--board-cols);
		gap: var(--board-gap);
		align-items: center;
	}

	.lead {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--text);
		justify-self: center;
	}

	.cell {
		height: var(--tile-h);
		border-radius: var(--r-tile);
		border: 1.5px solid var(--line-strong);
		background: var(--surface);
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 600;
		font-size: var(--tile-font);
		line-height: 1;
		cursor: pointer;
		user-select: none;
		touch-action: manipulation;
		transition: border-color 120ms var(--ease);
	}

	.cell:focus-visible {
		outline: none;
	}

	.cell.cursor {
		border: 2px solid var(--text);
	}

	.cell.fresh .value {
		color: var(--text-dim);
	}

	.cell.fresh.cursor .value {
		color: var(--text);
		background: var(--surface-2);
		border-radius: 4px;
		padding: 2px 4px;
	}

	.caret {
		width: 2px;
		height: 1.1em;
		margin-left: 1px;
		background: var(--text);
		animation: blink 1.1s steps(1) infinite;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
</style>
