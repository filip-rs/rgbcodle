<script lang="ts">
	import Dialog from '../Dialog.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { shareDialog as copy } from '#lib/copy';
</script>

<Dialog open={ui.dialog === 'share'} title={copy.title} onclose={() => ui.close()}>
	<p>{copy.text}</p>
	<textarea readonly rows={9} value={ui.shareText} onfocus={(e) => e.currentTarget.select()}
	></textarea>
</Dialog>

<style>
	p {
		color: var(--text-dim);
		font-size: 14px;
		margin-bottom: var(--sp-3);
	}

	textarea {
		width: 100%;
		padding: var(--sp-3);
		border: 1px solid var(--line);
		border-radius: var(--r-key);
		background: var(--bg);
		resize: none;
		line-height: 1.4;
	}
</style>
