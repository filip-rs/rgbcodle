<script lang="ts">
	import Dialog from '../Dialog.svelte';
	import Tile from '../Tile.svelte';
	import { settings } from '#lib/state/settings.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { evaluateChannel } from '#lib/game/feedback';
	import { helpDialog as copy } from '#lib/copy';

	function close() {
		ui.close();
		if (!settings.seenHelp) settings.set('seenHelp', true);
	}
</script>

<Dialog open={ui.dialog === 'help'} title={copy.title} onclose={close}>
	<div class="body">
		{#each copy.intro as p (p)}<p>{p}</p>{/each}

		<ul class="examples">
			{#each copy.examples as ex (ex.text)}
				<li>
					<div class="tile">
						<Tile value={ex.value} feedback={evaluateChannel(ex.value, ex.value + ex.diff)} />
					</div>
					<span>{ex.text}</span>
				</li>
			{/each}
		</ul>

		<p>{copy.match}</p>
		<p class="dim">{copy.keys}</p>
		<p class="dim">{copy.hard}</p>
		<p class="dim credit">
			{copy.creditBefore}<a href="https://hexcodle.com" target="_blank" rel="noreferrer">
				Hexcodle
			</a>{copy.creditAnd}<a
				href="https://www.nytimes.com/games/wordle/index.html"
				target="_blank"
				rel="noreferrer"
			>
				Wordle
			</a>{copy.creditAfter}
		</p>
	</div>
</Dialog>

<style>
	.body {
		display: flex;
		flex-direction: column;
		gap: var(--sp-3);
		line-height: 1.5;
	}

	.examples {
		list-style: none;
		padding: 0;
		margin: var(--sp-1) 0;
		display: flex;
		flex-direction: column;
		gap: var(--sp-2);
	}

	li {
		display: grid;
		grid-template-columns: 84px 1fr;
		gap: var(--sp-3);
		align-items: center;
		font-size: 15px;
	}

	.tile {
		--tile-h: 40px;
		--tile-font: 18px;
	}

	.dim {
		color: var(--text-dim);
		font-size: 14px;
	}

	.credit {
		padding-top: var(--sp-3);
		border-top: 1px solid var(--line);
	}

	a {
		color: var(--text);
		text-underline-offset: 3px;
	}
</style>
