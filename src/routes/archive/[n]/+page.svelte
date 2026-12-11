<script lang="ts">
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	import GameView from '#lib/components/GameView.svelte';
	import GameSkeleton from '#lib/components/GameSkeleton.svelte';
	import { Game } from '#lib/state/game.svelte';
	import { boot } from '#lib/state/boot';
	import { results } from '#lib/state/results.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { dailyColor } from '#lib/game/puzzle';
	import { archivePage } from '#lib/copy';

	let { data }: PageProps = $props();

	let game = $state<Game | null>(null);
	let future = $state(false);

	function open(n: number) {
		boot();
		ui.refreshToday();
		game = null;
		future = n > ui.today;
		if (n === ui.today) {
			void goto(resolve('/'), { replaceState: true });
			return;
		}
		if (future) return;
		const daily = results.daily[n];
		game = new Game({
			mode: 'archive',
			puzzle: n,
			target: dailyColor(n),
			// A finished daily stays as it was. Anything else carries on in the archive.
			saved: daily && daily.status !== 'playing' ? daily : (results.archive[n] ?? daily),
			onsave: (result) => results.recordArchive(n, result)
		});
	}

	$effect(() => {
		const n = data.n;
		untrack(() => open(n));
	});
</script>

<svelte:head>
	<title>#{data.n} · rgbcodle</title>
</svelte:head>

{#if future}
	<div class="not-out">
		<p>{archivePage.notOut}</p>
		<a href={resolve('/')}>{archivePage.notOutLink}</a>
	</div>
{:else if game}
	{#key game}
		<GameView {game} />
	{/key}
{:else}
	<GameSkeleton />
{/if}

<style>
	.not-out {
		margin: auto;
		text-align: center;
		display: flex;
		flex-direction: column;
		gap: var(--sp-2);
		font-size: 18px;
	}

	a {
		color: var(--text-dim);
		font-size: 15px;
		text-underline-offset: 3px;
	}
</style>
