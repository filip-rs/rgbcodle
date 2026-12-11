<script lang="ts">
	import { Delete, Minus, Plus, CornerDownLeft } from '@lucide/svelte';

	let {
		ondigit,
		onbackspace,
		onnudge,
		onsubmit
	}: {
		ondigit: (d: string) => void;
		onbackspace: () => void;
		onnudge: (dir: 1 | -1) => void;
		onsubmit: () => void;
	} = $props();

	const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
</script>

<div class="keypad">
	<div class="row">
		{#each digits as d (d)}
			<button type="button" class="key" onclick={() => ondigit(d)}>{d}</button>
		{/each}
	</div>
	<div class="row">
		<button type="button" class="key" aria-label="Backspace" onclick={onbackspace}>
			<Delete size={20} strokeWidth={1.75} />
		</button>
		<button type="button" class="key" aria-label="Minus" onclick={() => onnudge(-1)}>
			<Minus size={18} strokeWidth={2} />
		</button>
		<button type="button" class="key" aria-label="Plus" onclick={() => onnudge(1)}>
			<Plus size={18} strokeWidth={2} />
		</button>
		<button type="button" class="key enter" aria-label="Submit" onclick={onsubmit}>
			<CornerDownLeft size={20} strokeWidth={1.75} />
		</button>
	</div>
</div>

<style>
	.keypad {
		display: flex;
		flex-direction: column;
		gap: var(--sp-2);
	}

	.row {
		display: grid;
		grid-template-columns: repeat(10, 1fr);
		gap: var(--sp-1);
	}

	.row:last-child {
		grid-template-columns: 3fr 1.5fr 1.5fr 4fr;
	}

	.key {
		min-height: 44px;
		border-radius: var(--r-key);
		background: var(--surface-2);
		font-weight: 600;
		font-size: 16px;
		display: grid;
		place-items: center;
		transition: transform 80ms var(--ease);
		user-select: none;
		touch-action: manipulation;
	}

	.key:active {
		transform: scale(0.96);
	}

	.row:first-child .key {
		grid-column: auto;
	}

	.enter {
		background: var(--text);
		color: var(--bg);
	}
</style>
