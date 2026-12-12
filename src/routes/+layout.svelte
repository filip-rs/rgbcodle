<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';
	import Header from '#lib/components/Header.svelte';
	import Toasts from '#lib/components/Toasts.svelte';
	import HelpDialog from '#lib/components/dialogs/HelpDialog.svelte';
	import StatsDialog from '#lib/components/dialogs/StatsDialog.svelte';
	import SettingsDialog from '#lib/components/dialogs/SettingsDialog.svelte';
	import ShareDialog from '#lib/components/dialogs/ShareDialog.svelte';
	import { boot } from '#lib/state/boot';
	import { settings } from '#lib/state/settings.svelte';
	import { results, RESULTS_KEY, PRACTICE_KEY } from '#lib/state/results.svelte';
	import { SETTINGS_KEY } from '#lib/state/settings.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { meta } from '#lib/copy';
	import { SITE } from '#lib/game/constants';

	let { children }: LayoutProps = $props();

	let systemDark = $state(false);

	onMount(() => {
		boot();
		const mq = matchMedia('(prefers-color-scheme: dark)');
		systemDark = mq.matches;
		const onScheme = () => (systemDark = mq.matches);
		mq.addEventListener('change', onScheme);

		const onStorage = (e: StorageEvent) => {
			if (e.key === RESULTS_KEY || e.key === PRACTICE_KEY) results.reloadFromOtherTab();
			if (e.key === SETTINGS_KEY) settings.load();
		};
		addEventListener('storage', onStorage);

		return () => {
			mq.removeEventListener('change', onScheme);
			removeEventListener('storage', onStorage);
		};
	});

	$effect(() => {
		if (!ui.ready) return;
		const root = document.documentElement;
		const dark = settings.theme === 'dark' || (settings.theme === 'system' && systemDark);
		root.dataset.theme = dark ? 'dark' : 'light';
		root.dataset.highContrast = String(settings.highContrast);
	});
</script>

<svelte:head>
	<title>{meta.title}</title>
	<meta name="description" content={meta.description} />
	<meta property="og:title" content={meta.title} />
	<meta property="og:description" content={meta.description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://{SITE}" />
	<meta property="og:image" content="https://{SITE}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="app">
	<Header />
	<main>
		{@render children()}
	</main>
</div>

<HelpDialog />
<StatsDialog />
<SettingsDialog />
<ShareDialog />
<Toasts />

<style>
	.app {
		min-height: 100dvh;
		max-width: 460px;
		margin: 0 auto;
		padding: 0 var(--sp-4);
		display: flex;
		flex-direction: column;
	}

	main {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: var(--sp-1) 0 max(var(--sp-4), env(safe-area-inset-bottom));
	}

	@media (min-width: 900px) {
		.app {
			max-width: 1080px;
			padding: 0 var(--sp-6);
		}
	}
</style>
