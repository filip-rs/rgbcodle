<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Calendar, Shuffle, ChartNoAxesColumn, CircleHelp, Settings } from '@lucide/svelte';
	import Logo from './Logo.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { header } from '#lib/copy';
</script>

<header>
	<a class="brand" href={resolve('/')} aria-label={header.home}>
		<Logo />
		<span class="wordmark">rgbcodle</span>
	</a>

	<nav>
		<a
			href={resolve('/archive')}
			aria-label={header.archive}
			title={header.archive}
			aria-current={page.route.id?.startsWith('/archive') ? 'page' : undefined}
		>
			<Calendar size={20} strokeWidth={1.75} />
		</a>
		<a
			href={resolve('/practice')}
			aria-label={header.practice}
			title={header.practice}
			aria-current={page.route.id === '/practice' ? 'page' : undefined}
		>
			<Shuffle size={20} strokeWidth={1.75} />
		</a>
		<button
			type="button"
			aria-label={header.stats}
			title={header.stats}
			onclick={() => ui.open('stats')}
		>
			<ChartNoAxesColumn size={20} strokeWidth={1.75} />
		</button>
		<button
			type="button"
			aria-label={header.help}
			title={header.help}
			onclick={() => ui.open('help')}
		>
			<CircleHelp size={20} strokeWidth={1.75} />
		</button>
		<button
			type="button"
			aria-label={header.settings}
			title={header.settings}
			onclick={() => ui.open('settings')}
		>
			<Settings size={20} strokeWidth={1.75} />
		</button>
	</nav>
</header>

<style>
	header {
		height: 56px;
		display: flex;
		align-items: center;
		gap: var(--sp-2);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 7px;
		color: inherit;
		text-decoration: none;
		border-radius: 6px;
	}

	.wordmark {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 19px;
		letter-spacing: -0.035em;
		line-height: 1;
		padding-bottom: 2px;
	}

	nav {
		display: flex;
		margin-left: auto;
		margin-right: -8px;
	}

	nav a,
	nav button {
		width: 38px;
		height: 40px;
		display: grid;
		place-items: center;
		border-radius: var(--r-key);
		color: var(--text-dim);
		transition:
			color 120ms var(--ease),
			background-color 120ms var(--ease);
	}

	nav [aria-current='page'] {
		color: var(--text);
	}

	@media (hover: hover) {
		nav a:hover,
		nav button:hover {
			color: var(--text);
			background: var(--surface-2);
		}
	}

	@media (max-width: 360px) {
		nav a,
		nav button {
			width: 34px;
		}
	}
</style>
