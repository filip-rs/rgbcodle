<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { dev } from '$app/env';
	import GameView from '#lib/components/GameView.svelte';
	import GameSkeleton from '#lib/components/GameSkeleton.svelte';
	import { Game } from '#lib/state/game.svelte';
	import { boot } from '#lib/state/boot';
	import { settings } from '#lib/state/settings.svelte';
	import { results } from '#lib/state/results.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { dailyColor } from '#lib/game/puzzle';

	let game = $state<Game | null>(null);

	function puzzleNumber() {
		ui.refreshToday();
		// ?day=N lets you poke at other days locally. Never in production.
		const day = dev ? new URLSearchParams(location.search).get('day') : null;
		return day && /^\d+$/.test(day) ? Number(day) : ui.today;
	}

	function start() {
		const n = puzzleNumber();
		game = new Game({
			mode: 'daily',
			puzzle: n,
			target: dailyColor(n),
			saved: results.daily[n],
			onsave: (result) => results.recordDaily(n, result)
		});
	}

	onMount(() => {
		boot();
		start();
		if (!settings.seenHelp) ui.open('help');

		// Coming back to a tab left open overnight should give you the new colour,
		// unless you're halfway through the old one.
		const onVisible = () => {
			if (document.visibilityState !== 'visible' || !game) return;
			if (puzzleNumber() !== game.puzzle && (game.guesses.length === 0 || game.finished)) start();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => document.removeEventListener('visibilitychange', onVisible);
	});

	// Another tab played today's game: pick up its guesses.
	$effect(() => {
		if (results.version === 0) return;
		untrack(() => {
			const saved = game?.puzzle ? results.daily[game.puzzle] : undefined;
			if (game && saved && saved.guesses.length !== game.guesses.length) start();
		});
	});
</script>

{#if game}
	{#key game}
		<GameView {game} onnextday={start} />
	{/key}
{:else}
	<GameSkeleton />
{/if}
