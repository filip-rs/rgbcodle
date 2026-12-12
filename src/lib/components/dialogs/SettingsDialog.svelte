<script lang="ts">
	import Dialog from '../Dialog.svelte';
	import Toggle from '../Toggle.svelte';
	import Segmented from '../Segmented.svelte';
	import { settings, type Theme } from '#lib/state/settings.svelte';
	import { results } from '#lib/state/results.svelte';
	import { toasts } from '#lib/state/toasts.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { settingsDialog as copy } from '#lib/copy';

	const themes = (['system', 'light', 'dark'] as const).map((value) => ({
		value,
		label: copy.themes[value]
	}));

	const today = $derived(results.daily[ui.today]);
	const hardLocked = $derived(today?.status === 'playing' && today.guesses.length > 0);

	let confirming = $state(false);

	function reset() {
		results.resetAll();
		settings.reset();
		confirming = false;
		toasts.show(copy.resetDone);
		// Easiest way to get every open game back to a clean slate.
		setTimeout(() => location.reload(), 600);
	}
</script>

<Dialog
	open={ui.dialog === 'settings'}
	title={copy.title}
	onclose={() => {
		confirming = false;
		ui.close();
	}}
>
	<div class="list">
		<Segmented
			label={copy.theme}
			value={settings.theme}
			options={themes}
			onchange={(v: Theme) => settings.set('theme', v)}
		/>
		<Toggle
			label={copy.hardMode}
			hint={hardLocked ? copy.hardModeLocked : copy.hardModeHint}
			checked={settings.hard}
			disabled={hardLocked}
			onchange={(v: boolean) => settings.set('hard', v)}
		/>
		<Toggle
			label={copy.highContrast}
			hint={copy.highContrastHint}
			checked={settings.highContrast}
			onchange={(v: boolean) => settings.set('highContrast', v)}
		/>
		<Toggle
			label={copy.carryOver}
			hint={copy.carryOverHint}
			checked={settings.carryOver}
			onchange={(v: boolean) => settings.set('carryOver', v)}
		/>
		<Toggle
			label={copy.livePreview}
			hint={copy.livePreviewHint}
			checked={settings.livePreview}
			onchange={(v: boolean) => settings.set('livePreview', v)}
		/>
	</div>

	<div class="danger">
		{#if confirming}
			<p>{copy.resetConfirm}</p>
			<div class="row">
				<button type="button" class="btn" onclick={() => (confirming = false)}>
					{copy.resetNo}
				</button>
				<button type="button" class="btn red" onclick={reset}>{copy.resetYes}</button>
			</div>
		{:else}
			<button type="button" class="btn" onclick={() => (confirming = true)}>{copy.reset}</button>
		{/if}
	</div>

	<p class="foot">
		<a href="https://github.com/filip-rs/rgbcodle" target="_blank" rel="noreferrer">
			{copy.source}
		</a>
	</p>
</Dialog>

<style>
	.list {
		display: flex;
		flex-direction: column;
		gap: var(--sp-4);
	}

	.danger {
		margin-top: var(--sp-5);
		padding-top: var(--sp-4);
		border-top: 1px solid var(--line);
		display: flex;
		flex-direction: column;
		gap: var(--sp-3);
	}

	.danger p {
		font-size: 14px;
	}

	.row {
		display: flex;
		gap: var(--sp-2);
	}

	.row .btn {
		flex: 1;
	}

	.btn {
		height: 42px;
		border-radius: var(--r-key);
		background: var(--surface-2);
		font-weight: 500;
	}

	.btn.red {
		background: oklch(0.58 0.2 25);
		color: white;
	}

	.foot {
		margin-top: var(--sp-4);
		font-size: 14px;
	}

	a {
		color: var(--text-dim);
		text-underline-offset: 3px;
	}
</style>
