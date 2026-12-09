<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		open = $bindable(false),
		title,
		onclose,
		children
	}: {
		open?: boolean;
		title: string;
		onclose?: () => void;
		children: Snippet;
	} = $props();

	let dialogEl: HTMLDialogElement | undefined = $state();

	$effect(() => {
		if (!dialogEl) return;
		if (open && !dialogEl.open) {
			const opener = document.activeElement as HTMLElement | null;
			dialogEl.showModal();
			return () => opener?.focus();
		}
		if (!open && dialogEl.open) {
			dialogEl.close();
		}
	});

	function handleCancel(e: Event) {
		e.preventDefault();
		open = false;
		onclose?.();
	}

	function onclick(e: MouseEvent) {
		if (e.target === dialogEl) {
			open = false;
			onclose?.();
		}
	}
</script>

<dialog bind:this={dialogEl} {onclick} onclose={handleCancel}>
	<div class="box">
		<header>
			<h2>{title}</h2>
			<button
				type="button"
				class="close"
				aria-label="Close"
				onclick={() => {
					open = false;
					onclose?.();
				}}
			>
				✕
			</button>
		</header>
		{@render children()}
	</div>
</dialog>

<style>
	dialog {
		max-width: 420px;
		width: calc(100vw - 32px);
		border: 1px solid var(--line);
		border-radius: 16px;
		background: var(--surface);
		color: var(--text);
		padding: 0;
		box-shadow: 0 8px 32px oklch(0 0 0 / 0.2);
	}

	dialog::backdrop {
		background: oklch(0 0 0 / 0.4);
	}

	.box {
		padding: var(--sp-5);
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
		font-size: 18px;
		letter-spacing: -0.01em;
	}

	.close {
		width: 32px;
		height: 32px;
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
