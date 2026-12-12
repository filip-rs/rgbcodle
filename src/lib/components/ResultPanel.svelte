<script lang="ts">
	import { resolve } from '$app/paths';
	import { Share2, ChartNoAxesColumn, RefreshCw, Calendar } from '@lucide/svelte';
	import type { Game } from '#lib/state/game.svelte';
	import { settings } from '#lib/state/settings.svelte';
	import { results } from '#lib/state/results.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { shareResult } from '#lib/state/share';
	import { buildShareText } from '#lib/game/share';
	import { nearestName, toHex } from '#lib/game/color';
	import { SITE } from '#lib/game/constants';
	import { result as copy } from '#lib/copy';
	import Countdown from './Countdown.svelte';

	let {
		game,
		animate,
		onnew,
		onnextday
	}: {
		game: Game;
		/** Wait for the last row to flip before showing up. */
		animate: boolean;
		onnew?: () => void;
		onnextday?: () => void;
	} = $props();

	const t = $derived(game.target);
	const won = $derived(game.status === 'won');
	const practiceTally = $derived(
		results.practice.played === 0
			? ''
			: copy.practiceTally(
					results.practice.played,
					Math.round((results.practice.won / results.practice.played) * 100)
				)
	);

	let nextDayReady = $state(false);

	function share() {
		void shareResult(
			buildShareText({
				puzzle: game.puzzle,
				mode: game.mode,
				result: game.result,
				target: game.target,
				site: SITE,
				highContrast: settings.highContrast
			})
		);
	}
</script>

<section class="result" class:animate aria-live="polite">
	<h2>{won ? copy.win(game.guesses.length) : copy.loss}</h2>

	<p class="answer">
		{#if !won}<span class="dim">{copy.itWas}</span>{/if}
		<span class="chip" style:background="rgb({t.r} {t.g} {t.b})"></span>
		<strong>rgb({t.r}, {t.g}, {t.b})</strong>
		<span class="dim">{toHex(t)}</span>
	</p>
	<p class="meta">
		{copy.closestName}: <span class="name">{nearestName(t)}</span>
		{#if !won}<br />{copy.best(game.bestMatch)}{/if}
	</p>

	<div class="actions">
		{#if game.mode === 'practice'}
			<button type="button" class="btn primary" onclick={onnew}>
				<RefreshCw size={18} strokeWidth={2} />{copy.newColour}
			</button>
			<button type="button" class="btn" onclick={share}>
				<Share2 size={18} strokeWidth={2} />{copy.share}
			</button>
		{:else}
			<button type="button" class="btn primary" onclick={share}>
				<Share2 size={18} strokeWidth={2} />{copy.share}
			</button>
			{#if game.mode === 'daily'}
				<button type="button" class="btn" onclick={() => ui.open('stats')}>
					<ChartNoAxesColumn size={18} strokeWidth={2} />{copy.stats}
				</button>
			{:else}
				<a class="btn" href={resolve('/archive')}>
					<Calendar size={18} strokeWidth={2} />{copy.backToArchive}
				</a>
			{/if}
		{/if}
	</div>

	{#if game.mode === 'daily'}
		<p class="next">
			{#if nextDayReady}
				{copy.newOne}
				<button type="button" class="link" onclick={onnextday}>{copy.playNew}</button>
			{:else}
				{copy.nextIn} <Countdown ondone={() => (nextDayReady = true)} />
			{/if}
		</p>
	{:else if game.mode === 'practice' && practiceTally}
		<p class="next">{practiceTally}</p>
	{/if}
</section>

<style>
	.result {
		display: flex;
		flex-direction: column;
		gap: var(--sp-2);
		padding: var(--sp-4) var(--sp-1) 0;
	}

	.animate {
		animation: rise 360ms var(--ease) 700ms both;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}

	h2 {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 24px;
		letter-spacing: -0.02em;
		line-height: 1.1;
	}

	.answer {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 4px 8px;
		font-size: 17px;
	}

	.answer strong {
		font-weight: 600;
	}

	.chip {
		width: 16px;
		height: 16px;
		border-radius: 5px;
		box-shadow: inset 0 0 0 1px oklch(0 0 0 / 0.12);
	}

	.dim,
	.meta {
		color: var(--text-dim);
	}

	.meta {
		font-size: 14px;
	}

	.name {
		color: var(--text);
		font-weight: 500;
	}

	.actions {
		display: flex;
		gap: var(--sp-2);
		margin-top: var(--sp-2);
	}

	.btn {
		flex: 1;
		height: 48px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--sp-2);
		border-radius: var(--r-key);
		background: var(--surface-2);
		font-weight: 600;
		text-decoration: none;
		transition: transform 80ms var(--ease);
	}

	.btn:active {
		transform: scale(0.97);
	}

	.btn.primary {
		background: var(--text);
		color: var(--bg);
	}

	.next {
		margin-top: var(--sp-2);
		color: var(--text-dim);
		font-size: 14px;
	}

	.next :global(.countdown) {
		color: var(--text);
	}

	@media (max-height: 720px) {
		.result {
			gap: 6px;
			padding-top: var(--sp-2);
		}

		h2 {
			font-size: 21px;
		}

		.btn {
			height: 44px;
		}

		.next,
		.actions {
			margin-top: 2px;
		}
	}

	.link {
		color: var(--text);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
