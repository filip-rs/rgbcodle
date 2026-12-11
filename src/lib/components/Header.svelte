<script lang="ts">
	import { Calendar, Shuffle, ChartNoAxesColumn, CircleHelp, Settings } from '@lucide/svelte';
	import Logo from './Logo.svelte';
	import { header } from '#lib/copy';

	let {
		label,
		onarchive,
		onpractice,
		onstats,
		onhelp,
		onsettings
	}: {
		label: string;
		onarchive: () => void;
		onpractice: () => void;
		onstats: () => void;
		onhelp: () => void;
		onsettings: () => void;
	} = $props();
</script>

<header>
	<div class="brand">
		<Logo />
		<span class="wordmark">rgbcodle</span>
		<span class="puzzle">{label}</span>
	</div>
	<nav>
		<button onclick={onarchive} aria-label={header.archive}>
			<Calendar size={20} strokeWidth={1.75} />
		</button>
		<button onclick={onpractice} aria-label={header.practice}>
			<Shuffle size={20} strokeWidth={1.75} />
		</button>
		<button onclick={onstats} aria-label={header.stats}>
			<ChartNoAxesColumn size={20} strokeWidth={1.75} />
		</button>
		<button onclick={onhelp} aria-label={header.help}>
			<CircleHelp size={20} strokeWidth={1.75} />
		</button>
		<button onclick={onsettings} aria-label={header.settings}>
			<Settings size={20} strokeWidth={1.75} />
		</button>
	</nav>
</header>

<style>
	header {
		height: 52px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 var(--sp-4);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: var(--sp-1);
		min-width: 0;
	}

	.wordmark {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 17px;
		letter-spacing: -0.02em;
	}

	.puzzle {
		color: var(--text-dim);
		font-size: 13px;
		white-space: nowrap;
	}

	nav {
		display: flex;
		align-items: center;
		gap: 0;
	}

	nav button {
		width: 34px;
		height: 34px;
		display: grid;
		place-items: center;
		border-radius: var(--r-key);
		color: var(--text-dim);
		flex: none;
	}

	nav button:hover {
		color: var(--text);
		background: var(--surface-2);
	}

	.brand :global(svg) {
		align-self: center;
	}
</style>
