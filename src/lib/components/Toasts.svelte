<script lang="ts">
	import { toasts } from '#lib/state/toasts.svelte';
</script>

<div class="toasts" aria-live="polite">
	{#each toasts.list as toast (toast.id)}
		<div class="toast">{toast.text}</div>
	{/each}
</div>

<style>
	.toasts {
		position: fixed;
		top: var(--sp-4);
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--sp-2);
		pointer-events: none;
		z-index: 100;
	}

	.toast {
		background: var(--surface-2);
		color: var(--text);
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: var(--sp-2) var(--sp-4);
		font-size: 14px;
		box-shadow: 0 4px 16px oklch(0 0 0 / 0.12);
		animation: pop 120ms var(--ease);
	}

	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
	}
</style>
