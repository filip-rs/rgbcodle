<script lang="ts">
	import '../app.css';
	import type { LayoutProps } from './$types';
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Header from '#lib/components/Header.svelte';
	import Toasts from '#lib/components/Toasts.svelte';
	import { settings } from '#lib/state/settings.svelte';
	import { results } from '#lib/state/results.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { header, meta } from '#lib/copy';
	import { puzzleNumberFor } from '#lib/game/date';

	let { children }: LayoutProps = $props();

	const puzzleLabel = $derived.by(() => {
		const path = page.url.pathname;
		if (path === '/') {
			results.load();
			return header.puzzle(puzzleNumberFor(new Date()));
		}
		if (path.startsWith('/practice')) return header.practiceLabel;
		if (path.startsWith('/archive')) {
			const n = parseInt(path.split('/')[2] ?? '');
			return Number.isInteger(n) ? header.archiveLabel(n) : '';
		}
		return '';
	});

	$effect(() => {
		if (!browser) return;
		document.documentElement.dataset.theme =
			settings.theme === 'system'
				? window.matchMedia('(prefers-color-scheme: dark)').matches
					? 'dark'
					: 'light'
				: settings.theme;
		document.documentElement.dataset.highContrast = String(settings.highContrast);
	});
</script>

<svelte:head>
	<title>{meta.title}</title>
	<meta name="description" content={meta.description} />
	<meta name="theme-color" media="(prefers-color-scheme: light)" content="oklch(0.965 0 0)" />
	<meta name="theme-color" media="(prefers-color-scheme: dark)" content="oklch(0.18 0 0)" />
</svelte:head>

<div class="app">
	<Header
		label={puzzleLabel}
		onarchive={() => goto(resolve('/archive'))}
		onpractice={() => goto(resolve('/practice'))}
		onstats={() => ui.open('stats')}
		onhelp={() => ui.open('help')}
		onsettings={() => ui.open('settings')}
	/>
	<main>
		{@render children()}
	</main>
</div>

<Toasts />

<style>
	.app {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
		max-width: 460px;
		margin: 0 auto;
	}

	main {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: var(--sp-3) var(--sp-4) var(--sp-4);
	}

	@media (min-width: 900px) {
		.app {
			max-width: none;
		}

		main {
			justify-content: center;
		}
	}
</style>
