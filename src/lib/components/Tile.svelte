<script lang="ts">
	import { Check, ArrowUp, ArrowDown, ChevronsUp, ChevronsDown } from '@lucide/svelte';
	import type { ChannelFeedback } from '#lib/game/types';
	import { a11y } from '#lib/copy';

	let {
		value,
		feedback,
		hard = false,
		delay = 0,
		animate = false,
		label = ''
	}: {
		value: number;
		feedback: ChannelFeedback;
		hard?: boolean;
		/** Stagger for the flip, in ms. */
		delay?: number;
		animate?: boolean;
		/** Channel name for screen readers. */
		label?: string;
	} = $props();

	const Icon = $derived.by(() => {
		const { tier, direction } = feedback;
		if (tier === 'exact') return Check;
		const far = tier === 'far' && !hard;
		if (direction === 'up') return far ? ChevronsUp : ArrowUp;
		return far ? ChevronsDown : ArrowDown;
	});
</script>

<div class="tile {feedback.tier}" class:flip={animate} style:animation-delay="{delay}ms">
	<span class="value">{value}</span>
	<span class="icon" aria-hidden="true"><Icon size={15} strokeWidth={2.25} /></span>
	<span class="sr-only">{label} {a11y.tile(feedback.direction, feedback.tier, hard)}</span>
</div>

<style>
	.tile {
		height: var(--tile-h);
		border-radius: var(--r-tile);
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 3px;
		background: var(--surface-2);
		color: var(--text);
	}

	.exact {
		background: var(--exact);
		color: var(--on-exact);
	}

	.close {
		background: var(--close);
		color: var(--on-close);
	}

	.near .icon,
	.far .icon {
		color: var(--text-dim);
	}

	.value {
		font-weight: 600;
		font-size: var(--tile-font);
		line-height: 1;
	}

	.icon {
		display: grid;
	}

	.flip {
		animation: flip 320ms var(--ease) both;
	}

	@keyframes flip {
		from {
			transform: rotateX(90deg);
			background: var(--surface);
			color: transparent;
		}
		50% {
			transform: rotateX(-12deg);
		}
	}
</style>
