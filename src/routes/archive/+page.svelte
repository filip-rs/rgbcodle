<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { boot } from '#lib/state/boot';
	import { results } from '#lib/state/results.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { dateForPuzzle, puzzleNumberFor } from '#lib/game/date';
	import { dailyColor } from '#lib/game/puzzle';
	import { readableText } from '#lib/game/color';
	import { archivePage as copy } from '#lib/copy';

	interface Cell {
		n: number;
		day: number;
		date: Date;
	}

	interface Month {
		key: string;
		title: string;
		/** Empty slots before the 1st so weekdays line up, Monday first. */
		offset: number;
		cells: (Cell | null)[];
	}

	onMount(boot);

	const months = $derived.by(() => {
		if (!ui.today) return [];
		const byMonth: Month[] = [];
		const monthFmt = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });
		const first = dateForPuzzle(1);
		const last = dateForPuzzle(ui.today);

		for (
			let m = new Date(last.getFullYear(), last.getMonth(), 1);
			m >= new Date(first.getFullYear(), first.getMonth(), 1);
			m = new Date(m.getFullYear(), m.getMonth() - 1, 1)
		) {
			const daysInMonth = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
			const cells: (Cell | null)[] = [];
			for (let day = 1; day <= daysInMonth; day++) {
				const date = new Date(m.getFullYear(), m.getMonth(), day);
				const n = puzzleNumberFor(date);
				if (n > ui.today) break;
				cells.push(n >= 1 ? { n, day, date } : null);
			}
			byMonth.push({
				key: `${m.getFullYear()}-${m.getMonth()}`,
				title: monthFmt.format(m),
				offset: (m.getDay() + 6) % 7,
				cells
			});
		}
		return byMonth;
	});

	const weekdays = $derived.by(() => {
		const fmt = new Intl.DateTimeFormat(undefined, { weekday: 'narrow' });
		// 2024-01-01 was a Monday.
		return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 1 + i)));
	});

	const dateFmt = new Intl.DateTimeFormat(undefined, {
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	});

	function describe(cell: Cell) {
		const r = results.resultFor(cell.n);
		const state =
			cell.n === ui.today && !r
				? copy.today
				: r?.status === 'won'
					? copy.won(r.guesses.length)
					: r?.status === 'lost'
						? copy.lost
						: r?.guesses.length
							? copy.playing
							: '';
		return copy.cell(cell.n, dateFmt.format(cell.date), state);
	}
</script>

<svelte:head>
	<title>{copy.title} · rgbcodle</title>
</svelte:head>

<div class="archive">
	<h1>{copy.title}</h1>
	<p class="intro">{copy.intro}</p>

	{#each months as month (month.key)}
		<section>
			<h2>{month.title}</h2>
			<div class="grid">
				{#each weekdays as w, i (i)}<span class="weekday" aria-hidden="true">{w}</span>{/each}
				{#each { length: month.offset }, i (i)}<span></span>{/each}
				{#each month.cells as cell, i (i)}
					{#if cell}
						{@const r = results.resultFor(cell.n)}
						{@const done = r && r.status !== 'playing'}
						{@const colour = done ? dailyColor(cell.n) : null}
						<a
							class="cell"
							class:done
							class:started={r?.status === 'playing' && r.guesses.length > 0}
							class:today={cell.n === ui.today}
							class:on-light={colour && readableText(colour) === 'dark'}
							style:background={colour ? `rgb(${colour.r} ${colour.g} ${colour.b})` : undefined}
							href={cell.n === ui.today
								? resolve('/')
								: resolve('/archive/[n]', { n: String(cell.n) })}
							aria-label={describe(cell)}
							title={describe(cell)}
						>
							<span class="day">{cell.day}</span>
							{#if done}
								<span class="badge">{r.status === 'won' ? r.guesses.length : '✕'}</span>
							{/if}
						</a>
					{:else}
						<span class="blank"></span>
					{/if}
				{/each}
			</div>
		</section>
	{/each}
</div>

<style>
	.archive {
		padding: var(--sp-2) 0 var(--sp-6);
		max-width: 460px;
		width: 100%;
		margin: 0 auto;
	}

	h1 {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 26px;
		letter-spacing: -0.03em;
	}

	.intro {
		color: var(--text-dim);
		margin: var(--sp-1) 0 var(--sp-5);
	}

	section + section {
		margin-top: var(--sp-5);
	}

	h2 {
		font-size: 15px;
		font-weight: 600;
		margin-bottom: var(--sp-2);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 5px;
	}

	.weekday {
		text-align: center;
		font-size: 11px;
		font-weight: 600;
		color: var(--text-dim);
		padding-bottom: 2px;
	}

	.cell,
	.blank {
		aspect-ratio: 1;
		border-radius: 9px;
	}

	.cell {
		position: relative;
		display: flex;
		align-items: flex-start;
		justify-content: flex-start;
		padding: 5px 7px;
		border: 1.5px solid var(--line);
		text-decoration: none;
		color: var(--text-dim);
		font-size: 13px;
		font-weight: 500;
		transition: transform 100ms var(--ease);
	}

	@media (hover: hover) {
		.cell:hover {
			transform: scale(1.06);
			border-color: var(--line-strong);
		}
	}

	.cell.started {
		border-style: dashed;
		border-color: var(--line-strong);
		color: var(--text);
	}

	.cell.today {
		border: 2px solid var(--text);
		color: var(--text);
	}

	.cell.done {
		border-color: transparent;
		color: oklch(1 0 0 / 0.85);
	}

	.cell.done.on-light {
		color: oklch(0 0 0 / 0.65);
	}

	.badge {
		position: absolute;
		right: 6px;
		bottom: 4px;
		font-weight: 700;
		font-size: 13px;
	}
</style>
