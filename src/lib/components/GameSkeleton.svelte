<script lang="ts">
	import { MAX_GUESSES } from '#lib/game/constants';
</script>

<!-- What the prerendered HTML shows until the browser knows which day it is. -->
<div class="skeleton" aria-hidden="true">
	<div class="swatch"></div>
	<div class="side">
		<div class="rows">
			{#each { length: MAX_GUESSES }, i (i)}
				<div class="row"><span></span><i></i><i></i><i></i><span></span></div>
			{/each}
		</div>
		<div class="keys"></div>
	</div>
</div>

<style>
	.skeleton {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--sp-4);
	}

	.swatch {
		flex: 1 1 0;
		min-height: 110px;
		border-radius: var(--r-swatch);
		background: var(--surface-2);
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: var(--sp-4);
	}

	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--board-gap);
		padding-top: calc(12px + var(--board-gap));
	}

	.row {
		display: grid;
		grid-template-columns: var(--board-cols);
		gap: var(--board-gap);
	}

	i {
		height: var(--tile-h);
		border-radius: var(--r-tile);
		border: 1.5px dashed var(--line);
	}

	.keys {
		height: calc(var(--key-h) * 2 + 6px);
		border-radius: var(--r-key);
		background: var(--surface-2);
		opacity: 0.6;
	}

	@media (min-width: 900px) {
		.skeleton {
			flex: none;
			flex-direction: row;
			align-items: center;
			justify-content: center;
			gap: 56px;
			margin: auto 0;
		}

		.swatch {
			flex: none;
			width: min(68dvh, 540px);
			aspect-ratio: 1;
		}

		.side {
			width: 420px;
		}
	}
</style>
