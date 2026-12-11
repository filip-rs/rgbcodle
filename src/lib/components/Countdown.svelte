<script lang="ts">
	import { formatCountdown, msUntilNextPuzzle, puzzleNumberFor } from '#lib/game/date';

	let { ondone }: { ondone?: () => void } = $props();

	let ms = $state(msUntilNextPuzzle(new Date()));

	$effect(() => {
		const day = puzzleNumberFor(new Date());
		const id = setInterval(() => {
			const now = new Date();
			ms = msUntilNextPuzzle(now);
			if (puzzleNumberFor(now) !== day) {
				clearInterval(id);
				ondone?.();
			}
		}, 1000);
		return () => clearInterval(id);
	});

	const chars = $derived([...formatCountdown(ms)]);
</script>

<span class="countdown" role="timer">
	{#each chars as ch, i (i)}<span class:digit={ch !== ':'}>{ch}</span>{/each}
</span>

<style>
	.countdown {
		font-weight: 600;
		white-space: nowrap;
	}

	/* Outfit's digits are proportional, so pin each one to stop the timer from wobbling. */
	.digit {
		display: inline-block;
		width: 0.6em;
		text-align: center;
	}
</style>
