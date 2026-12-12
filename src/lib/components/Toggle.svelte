<script lang="ts">
	let {
		checked,
		label,
		hint = '',
		disabled = false,
		onchange
	}: {
		checked: boolean;
		label: string;
		hint?: string;
		disabled?: boolean;
		onchange: (value: boolean) => void;
	} = $props();

	const uid = $props.id();
</script>

<div class="toggle" class:disabled>
	<div class="text">
		<span id="{uid}-label" class="label">{label}</span>
		{#if hint}<span id="{uid}-hint" class="hint">{hint}</span>{/if}
	</div>
	<button
		type="button"
		role="switch"
		aria-checked={checked}
		aria-labelledby="{uid}-label"
		aria-describedby={hint ? `${uid}-hint` : undefined}
		{disabled}
		onclick={() => onchange(!checked)}
	>
		<span class="knob"></span>
	</button>
</div>

<style>
	.toggle {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--sp-4);
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.label {
		font-weight: 500;
	}

	.hint {
		font-size: 13px;
		color: var(--text-dim);
		line-height: 1.35;
	}

	button {
		flex: none;
		width: 44px;
		height: 26px;
		border-radius: 999px;
		background: var(--surface-3);
		padding: 3px;
		transition: background-color 160ms var(--ease);
	}

	button[aria-checked='true'] {
		background: var(--text);
	}

	.knob {
		display: block;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: var(--surface);
		transition: transform 160ms var(--ease);
	}

	button[aria-checked='true'] .knob {
		transform: translateX(18px);
	}

	.disabled .label,
	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>
