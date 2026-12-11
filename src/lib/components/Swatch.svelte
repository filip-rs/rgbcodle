<script lang="ts">
	import type { RGB } from '#lib/game/types';
	import { readableText } from '#lib/game/color';
	import { swatch } from '#lib/copy';

	let {
		target,
		guess,
		label,
		guessLabel = swatch.you,
		merged = false,
		reveal = false,
		animate = true
	}: {
		target: RGB | null;
		guess: RGB | null;
		label: string;
		guessLabel?: string;
		/** Win state: the divider goes away and both halves read as one colour. */
		merged?: boolean;
		/** Loss state: show the target's numbers. */
		reveal?: boolean;
		animate?: boolean;
	} = $props();

	const css = (c: RGB) => `rgb(${c.r} ${c.g} ${c.b})`;
	const nums = (c: RGB) => `${c.r}, ${c.g}, ${c.b}`;
	const targetTone = $derived(target ? readableText(target) : 'dark');
	const guessTone = $derived(guess ? readableText(guess) : 'dark');
</script>

<div class="swatch" class:empty={!target} class:animate>
	{#if target}
		<div class="half target" class:split={guess && !merged} style:background={css(target)}>
			<span class="label top {targetTone}">{label}</span>
			{#if merged || reveal}
				<span class="label bottom values {targetTone}">{nums(target)}</span>
			{/if}
		</div>

		{#if guess}
			<div class="half guess" class:merged style:background={css(guess)}>
				<span class="label top {guessTone}">{guessLabel}</span>
				<span class="label bottom values {guessTone}">{nums(guess)}</span>
			</div>
			<div class="divider" class:merged></div>
		{/if}
	{/if}
</div>

<style>
	.swatch {
		position: relative;
		width: 100%;
		height: 100%;
		border-radius: var(--r-swatch);
		overflow: hidden;
		/* inset ring instead of a border so light colours still have an edge */
		box-shadow: inset 0 0 0 1px oklch(0 0 0 / 0.08);
	}

	.swatch.empty {
		background: var(--surface-2);
	}

	.half {
		position: absolute;
		inset: 0;
	}

	.target {
		transition: clip-path 450ms var(--ease);
	}

	.target.split {
		clip-path: inset(0 50% 0 0);
	}

	.guess {
		clip-path: inset(0 0 0 50%);
		transition:
			background-color 300ms var(--ease),
			opacity 400ms var(--ease) 650ms;
	}

	.animate .guess {
		animation: slide-in 450ms var(--ease);
	}

	.guess.merged {
		opacity: 0;
	}

	@keyframes slide-in {
		from {
			clip-path: inset(0 0 0 100%);
		}
	}

	.divider {
		position: absolute;
		top: 0;
		bottom: 0;
		left: calc(50% - 1px);
		width: 2px;
		background: var(--bg);
		transition: transform 400ms var(--ease) 650ms;
	}

	.divider.merged {
		transform: scaleY(0);
	}

	.label {
		position: absolute;
		font-size: 13px;
		font-weight: 500;
		line-height: 1;
		white-space: nowrap;
	}

	.label.dark {
		color: oklch(0 0 0 / 0.62);
	}

	.label.light {
		color: oklch(1 0 0 / 0.82);
	}

	.top {
		top: var(--sp-3);
		left: var(--sp-3);
	}

	.guess .top {
		left: calc(50% + var(--sp-3));
	}

	.bottom {
		bottom: var(--sp-3);
		left: var(--sp-3);
	}

	.guess .bottom {
		left: calc(50% + var(--sp-3));
	}

	.values {
		font-size: 15px;
		font-weight: 600;
		letter-spacing: 0.01em;
	}

	.target .values {
		animation: fade 300ms var(--ease) 700ms both;
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}
</style>
