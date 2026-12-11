<script lang="ts">
	import { Share2 } from '@lucide/svelte';
	import Dialog from '../Dialog.svelte';
	import Countdown from '../Countdown.svelte';
	import { results } from '#lib/state/results.svelte';
	import { settings } from '#lib/state/settings.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { shareResult } from '#lib/state/share';
	import { computeStats } from '#lib/game/stats';
	import { buildShareText } from '#lib/game/share';
	import { dailyColor } from '#lib/game/puzzle';
	import { SITE } from '#lib/game/constants';
	import { statsDialog as copy, result as resultCopy } from '#lib/copy';

	const stats = $derived(computeStats(results.daily, ui.today));
	const today = $derived(results.daily[ui.today]);
	const todayDone = $derived(today !== undefined && today.status !== 'playing');
	const todayRow = $derived(
		today?.status === 'won' ? today.guesses.length - 1 : today?.status === 'lost' ? 'lost' : null
	);
	const peak = $derived(Math.max(1, stats.lost, ...stats.distribution));

	const numbers = $derived([
		{ value: stats.played, label: copy.played },
		{ value: stats.winPercent, label: copy.winPercent },
		{ value: stats.currentStreak, label: copy.streak },
		{ value: stats.maxStreak, label: copy.best }
	]);

	const rows = $derived<{ key: number | 'lost'; label: string; count: number }[]>([
		...stats.distribution.map((count, i) => ({ key: i, label: String(i + 1), count })),
		{ key: 'lost', label: copy.lostRow, count: stats.lost }
	]);

	function share() {
		if (!today) return;
		void shareResult(
			buildShareText({
				puzzle: ui.today,
				mode: 'daily',
				result: today,
				target: dailyColor(ui.today),
				site: SITE,
				highContrast: settings.highContrast
			})
		);
	}
</script>

<Dialog open={ui.dialog === 'stats'} title={copy.title} onclose={() => ui.close()}>
	<div class="numbers">
		{#each numbers as n (n.label)}
			<div class="number">
				<span class="value">{n.value}</span>
				<span class="label">{n.label}</span>
			</div>
		{/each}
	</div>

	<h3>{copy.distribution}</h3>
	{#if stats.played === 0}
		<p class="empty">{copy.empty}</p>
	{:else}
		<div class="bars">
			{#each rows as row (row.key)}
				<div class="bar-row">
					<span class="bar-label">{row.label}</span>
					<div class="track">
						<div
							class="bar"
							class:today={row.key === todayRow}
							style:width="{(row.count / peak) * 100}%"
						>
							{row.count}
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}

	{#if todayDone}
		<div class="footer">
			<p class="next">{resultCopy.nextIn} <Countdown /></p>
			<button type="button" class="share" onclick={share}>
				<Share2 size={18} strokeWidth={2} />{resultCopy.share}
			</button>
		</div>
	{/if}
	<p class="note">{copy.archiveNote}</p>
</Dialog>

<style>
	.numbers {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--sp-2);
		margin-bottom: var(--sp-5);
	}

	.number {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		text-align: center;
	}

	.value {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 28px;
		line-height: 1;
		letter-spacing: -0.03em;
	}

	.label {
		font-size: 12px;
		color: var(--text-dim);
		line-height: 1.2;
	}

	h3 {
		font-size: 13px;
		font-weight: 600;
		color: var(--text-dim);
		margin-bottom: var(--sp-2);
	}

	.empty {
		color: var(--text-dim);
		font-size: 14px;
	}

	.bars {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.bar-row {
		display: grid;
		grid-template-columns: 16px 1fr;
		gap: var(--sp-2);
		align-items: center;
	}

	.bar-label {
		font-size: 14px;
		font-weight: 600;
		text-align: center;
		color: var(--text-dim);
	}

	.bar {
		min-width: 26px;
		height: 24px;
		padding: 0 8px;
		border-radius: 6px;
		background: var(--surface-3);
		font-size: 13px;
		font-weight: 600;
		line-height: 24px;
		text-align: right;
	}

	.bar.today {
		background: var(--exact);
		color: var(--on-exact);
	}

	.footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--sp-3);
		margin-top: var(--sp-5);
		padding-top: var(--sp-4);
		border-top: 1px solid var(--line);
	}

	.next {
		font-size: 14px;
		color: var(--text-dim);
		display: flex;
		flex-direction: column;
	}

	.next :global(.countdown) {
		font-size: 20px;
		color: var(--text);
	}

	.share {
		height: 46px;
		padding: 0 var(--sp-5);
		display: inline-flex;
		align-items: center;
		gap: var(--sp-2);
		border-radius: var(--r-key);
		background: var(--text);
		color: var(--bg);
		font-weight: 600;
	}

	.note {
		margin-top: var(--sp-4);
		font-size: 12px;
		color: var(--text-dim);
	}
</style>
