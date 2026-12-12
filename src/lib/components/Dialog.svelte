<script lang="ts">
	import type { Snippet } from 'svelte';
	import { X } from '@lucide/svelte';

	let {
		open,
		title,
		onclose,
		children
	}: {
		open: boolean;
		title: string;
		onclose: () => void;
		children: Snippet;
	} = $props();

	const uid = $props.id();
	let dialog: HTMLDialogElement | undefined = $state();
	let opener: HTMLElement | null = null;

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) {
			opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
			dialog.showModal();
		} else if (!open && dialog.open) {
			dialog.close();
		}
	});

	// Fires for Esc, the close button and programmatic closes alike.
	function handleClose() {
		opener?.focus();
		opener = null;
		if (open) onclose();
	}

	function onclick(e: MouseEvent) {
		if (e.target === dialog) dialog.close();
	}
</script>

<dialog bind:this={dialog} onclose={handleClose} {onclick} aria-labelledby="{uid}-title">
	<div class="box" tabindex="-1" autofocus>
		<header>
			<h2 id="{uid}-title">{title}</h2>
			<button type="button" class="close" aria-label="Close" onclick={() => dialog?.close()}>
				<X size={20} strokeWidth={1.75} />
			</button>
		</header>
		{@render children()}
	</div>
</dialog>

<style>
	dialog {
		width: min(420px, calc(100vw - 24px));
		max-height: calc(100dvh - 48px);
		margin: auto;
		padding: 0;
		border: 1px solid var(--line);
		border-radius: 18px;
		background: var(--surface);
		color: var(--text);
		box-shadow: 0 24px 64px oklch(0 0 0 / 0.25);
	}

	dialog[open] {
		animation: pop 200ms var(--ease);
	}

	dialog::backdrop {
		background: oklch(0 0 0 / 0.45);
	}

	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(8px) scale(0.98);
		}
	}

	.box {
		padding: var(--sp-4) var(--sp-5) var(--sp-5);
	}

	.box:focus {
		outline: none;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: var(--sp-4);
	}

	h2 {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 19px;
		letter-spacing: -0.02em;
	}

	.close {
		width: 36px;
		height: 36px;
		margin-right: -8px;
		display: grid;
		place-items: center;
		border-radius: var(--r-key);
		color: var(--text-dim);
	}

	.close:hover {
		background: var(--surface-2);
		color: var(--text);
	}
</style>
