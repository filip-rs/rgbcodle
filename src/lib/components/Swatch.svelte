<script lang="ts">
	import type { RGB } from '#lib/game/types';
	import { readableText } from '#lib/game/color';

	let {
		target,
		guess,
		merged,
		reveal,
		label
	}: {
		target: RGB;
		guess: RGB | null;
		merged: boolean;
		reveal: boolean;
		label: string;
	} = $props();

	const targetText = $derived(readableText(target));
	const guessText = $derived(guess ? readableText(guess) : 'dark');
</script>

<div class="swatch">
	<div
		class="layer target"
		class:split={!!guess && !merged}
		style:background={`rgb(${target.r} ${target.g} ${target.b})`}
	>
		<span class="corner" class:on-colour={targetText === 'dark'}>{label}</span>
		{#if reveal}
			<span class="values" class:on-colour={targetText === 'dark'}>
				{target.r}, {target.g}, {target.b}
			</span>
		{/if}
	</div>
	{#if guess && !merged}
		<div class="divider"></div>
		<div class="layer guess" style:background={`rgb(${guess.r} ${guess.g} ${guess.b})`}>
			<span class="values" class:on-colour={guessText === 'dark'}>
				{guess.r}, {guess.g}, {guess.b}
			</span>
		</div>
	{/if}
</div>

<style>
	.swatch {
		position: relative;
		width: 100%;
		height: 100%;
		border-radius: var(--r-swatch);
		border: 1px solid var(--line);
		overflow: hidden;
	}

	.layer {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: clip-path 400ms var(--ease);
	}

	.layer.target.split {
		clip-path: inset(0 50% 0 0);
	}

	.layer.guess {
		left: 50%;
		width: 50%;
		animation: slide-in 400ms var(--ease);
	}

	@keyframes slide-in {
		from {
			clip-path: inset(0 0 0 100%);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}

	.divider {
		position: absolute;
		left: 50%;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--bg);
		z-index: 1;
	}

	.corner {
		position: absolute;
		top: var(--sp-2);
		left: var(--sp-3);
		font-size: 13px;
		font-weight: 500;
		color: rgb(255 255 255 / 0.85);
	}

	.corner.on-colour {
		color: rgb(0 0 0 / 0.65);
	}

	.values {
		font-weight: 600;
		font-size: 15px;
		color: rgb(255 255 255 / 0.95);
		font-variant-numeric: tabular-nums;
	}

	.values.on-colour {
		color: rgb(0 0 0 / 0.8);
	}
</style>
