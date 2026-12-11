<script lang="ts">
	import { Check, ArrowUp, ArrowDown, ChevronsUp, ChevronsDown } from '@lucide/svelte';
	import type { ChannelFeedback } from '#lib/game/types';
	import { board, a11y } from '#lib/copy';

	let {
		channel,
		value,
		feedback,
		hard,
		revealed
	}: {
		channel: 'r' | 'g' | 'b';
		value: number | null;
		feedback: ChannelFeedback | null;
		hard: boolean;
		revealed: boolean;
	} = $props();

	const bg = $derived(
		feedback
			? `var(--${feedback.tier === 'exact' ? 'exact' : feedback.tier === 'close' ? 'close' : 'surface-2'})`
			: 'transparent'
	);

	const Icon = $derived.by(() => {
		if (!feedback || feedback.tier === 'exact') return Check;
		if (feedback.direction === 'up') return hard || feedback.tier === 'far' ? ChevronsUp : ArrowUp;
		return hard || feedback.tier === 'far' ? ChevronsDown : ArrowDown;
	});
</script>

<div
	class="tile"
	class:filled={!!feedback}
	class:revealed
	style:background={bg}
	role="spinbutton"
	tabindex="-1"
	aria-valuemin={0}
	aria-valuemax={255}
	aria-valuenow={value ?? undefined}
	aria-label={feedback && value !== null
		? a11y.tileLabel(
				board.channelNames[channel],
				value,
				feedback.tier,
				feedback.direction ?? '',
				feedback.tier === 'far'
			)
		: `${channel} ${value ?? ''}`}
>
	{#if revealed}
		{#key `${channel}${value}`}
			<div class="inner flip">
				<span class="value">{value}</span>
				{#if feedback}
					<span class="icon"><Icon size={14} strokeWidth={2} /></span>
				{/if}
			</div>
		{/key}
	{:else}
		<div class="inner">
			<span class="value">{value}</span>
		</div>
	{/if}
</div>

<style>
	.tile {
		width: 100%;
		height: var(--tile-h);
		border-radius: var(--r-tile);
		border: 1px solid var(--line);
		display: grid;
		place-items: center;
		perspective: 400px;
	}

	.tile.filled {
		border-color: transparent;
		color: rgb(0 0 0 / 0.85);
	}

	.inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1px;
	}

	.value {
		font-weight: 600;
		font-size: 20px;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	.icon {
		color: rgb(0 0 0 / 0.7);
	}

	.flip {
		animation: flip 300ms var(--ease) both;
	}

	@keyframes flip {
		from {
			transform: rotateX(90deg);
		}
		to {
			transform: rotateX(0);
		}
	}
</style>
