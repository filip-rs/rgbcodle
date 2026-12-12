<script lang="ts">
	import { Delete, Minus, Plus } from '@lucide/svelte';
	import { keypad } from '#lib/copy';

	let {
		ondigit,
		onbackspace,
		onnudge,
		onsubmit
	}: {
		ondigit: (d: string) => void;
		onbackspace: () => void;
		onnudge: (amount: number) => void;
		onsubmit: () => void;
	} = $props();

	const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

	// Holding − or + keeps nudging, a bit like a real spin box.
	let hold: ReturnType<typeof setTimeout> | undefined;

	function startNudge(e: PointerEvent, amount: number) {
		if (e.button !== 0) return;
		onnudge(amount);
		const repeat = () => {
			onnudge(amount);
			hold = setTimeout(repeat, 60);
		};
		hold = setTimeout(repeat, 380);
	}

	function stopNudge() {
		clearTimeout(hold);
	}
</script>

<!-- The keys never take focus, so a physical Enter always submits the guess. -->
<div class="keypad" role="group" aria-label="Keypad">
	<div class="digits">
		{#each digits as d (d)}
			<button
				type="button"
				class="key"
				tabindex="-1"
				onmousedown={(e) => e.preventDefault()}
				onclick={() => ondigit(d)}
			>
				{d}
			</button>
		{/each}
	</div>
	<div class="actions">
		<button
			type="button"
			class="key"
			tabindex="-1"
			aria-label={keypad.backspace}
			onmousedown={(e) => e.preventDefault()}
			onclick={onbackspace}
		>
			<Delete size={20} strokeWidth={1.75} />
		</button>
		<button
			type="button"
			class="key"
			tabindex="-1"
			aria-label={keypad.minus}
			onmousedown={(e) => e.preventDefault()}
			onpointerdown={(e) => startNudge(e, -1)}
			onpointerup={stopNudge}
			onpointerleave={stopNudge}
			onpointercancel={stopNudge}
		>
			<Minus size={18} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="key"
			tabindex="-1"
			aria-label={keypad.plus}
			onmousedown={(e) => e.preventDefault()}
			onpointerdown={(e) => startNudge(e, 1)}
			onpointerup={stopNudge}
			onpointerleave={stopNudge}
			onpointercancel={stopNudge}
		>
			<Plus size={18} strokeWidth={2} />
		</button>
		<button
			type="button"
			class="key enter"
			tabindex="-1"
			onmousedown={(e) => e.preventDefault()}
			onclick={onsubmit}
		>
			{keypad.enter}
		</button>
	</div>
</div>

<style>
	.keypad {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.digits {
		display: grid;
		grid-template-columns: repeat(10, 1fr);
		gap: 5px;
	}

	.actions {
		display: grid;
		grid-template-columns: 1.6fr 1fr 1fr 2.4fr;
		gap: 5px;
	}

	.key {
		height: var(--key-h);
		border-radius: var(--r-key);
		background: var(--surface-2);
		font-weight: 600;
		font-size: 18px;
		display: grid;
		place-items: center;
		user-select: none;
		-webkit-user-select: none;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
		transition:
			transform 80ms var(--ease),
			background-color 120ms var(--ease);
	}

	@media (hover: hover) {
		.key:hover {
			background: var(--surface-3);
		}

		.enter:hover {
			background: var(--text);
			opacity: 0.88;
		}
	}

	.key:active {
		transform: scale(0.95);
	}

	.enter {
		background: var(--text);
		color: var(--bg);
		font-size: 16px;
	}
</style>
