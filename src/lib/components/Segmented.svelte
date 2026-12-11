<script lang="ts" generics="T extends string">
	let {
		value,
		options,
		label,
		onchange
	}: {
		value: T;
		options: { value: T; label: string }[];
		label: string;
		onchange: (value: T) => void;
	} = $props();

	const uid = $props.id();
</script>

<div class="segmented">
	<span id="{uid}-label" class="label">{label}</span>
	<div class="options" role="radiogroup" aria-labelledby="{uid}-label">
		{#each options as o (o.value)}
			<button
				type="button"
				role="radio"
				aria-checked={o.value === value}
				onclick={() => onchange(o.value)}
			>
				{o.label}
			</button>
		{/each}
	</div>
</div>

<style>
	.segmented {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--sp-4);
	}

	.label {
		font-weight: 500;
	}

	.options {
		display: flex;
		padding: 3px;
		border-radius: var(--r-key);
		background: var(--surface-2);
	}

	button {
		padding: 6px 12px;
		border-radius: 7px;
		font-size: 14px;
		font-weight: 500;
		color: var(--text-dim);
	}

	button[aria-checked='true'] {
		background: var(--surface);
		color: var(--text);
		box-shadow: 0 1px 2px oklch(0 0 0 / 0.12);
	}
</style>
