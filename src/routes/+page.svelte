<script lang="ts">
	import { browser, dev } from '$app/env';
	import { onMount } from 'svelte';
	import GameView from '#lib/components/GameView.svelte';
	import { game } from '#lib/state/game.svelte';
	import { settings } from '#lib/state/settings.svelte';
	import { results } from '#lib/state/results.svelte';
	import { puzzleNumberFor } from '#lib/game/date';
	import { dailyColor } from '#lib/game/puzzle';

	let n = $state(0);
	let ready = $state(false);

	onMount(() => {
		settings.load();
		results.load();
		const params = new URLSearchParams(window.location.search);
		const day = dev ? params.get('day') : null;
		n = day && /^\d+$/.test(day) ? parseInt(day) : puzzleNumberFor(new Date());
		game.init('daily', n, dailyColor(n));
		ready = true;
	});
</script>

{#if ready && browser}
	<GameView />
{:else}
	<div class="skeleton">
		<div class="swatch"></div>
		<div class="rows">
			{#each [0, 1, 2, 3, 4, 5] as i (i)}
				<div class="row"></div>
			{/each}
		</div>
	</div>
{/if}

<style>
	.skeleton {
		display: flex;
		flex-direction: column;
		gap: var(--sp-4);
	}

	.swatch {
		height: clamp(96px, 24dvh, 320px);
		border-radius: var(--r-swatch);
		border: 1px solid var(--line);
		background: var(--surface-2);
	}

	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--sp-2);
	}

	.row {
		height: 56px;
		border-radius: var(--r-tile);
		border: 1px solid var(--line);
	}
</style>
