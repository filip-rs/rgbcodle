<script lang="ts">
	import { onMount } from 'svelte';
	import GameView from '#lib/components/GameView.svelte';
	import GameSkeleton from '#lib/components/GameSkeleton.svelte';
	import { Game } from '#lib/state/game.svelte';
	import { boot } from '#lib/state/boot';
	import { results } from '#lib/state/results.svelte';
	import { randomColor } from '#lib/game/puzzle';
	import type { RGB } from '#lib/game/types';
	import { practicePage } from '#lib/copy';

	let game = $state<Game | null>(null);

	function make(target: RGB, saved?: Game['result']) {
		game = new Game({
			mode: 'practice',
			puzzle: null,
			target,
			saved,
			onsave: (result) =>
				result.status === 'playing'
					? results.savePracticeGame(target, result)
					: results.finishPracticeGame(target, result)
		});
	}

	function fresh() {
		const target = randomColor();
		make(target);
		results.savePracticeGame(target, game!.result);
	}

	onMount(() => {
		boot();
		const current = results.practice.current;
		if (current) make(current.target, current.result);
		else fresh();
	});
</script>

<svelte:head>
	<title>{practicePage.title} · rgbcodle</title>
</svelte:head>

{#if game}
	{#key game}
		<GameView {game} onnew={fresh} />
	{/key}
{:else}
	<GameSkeleton />
{/if}
