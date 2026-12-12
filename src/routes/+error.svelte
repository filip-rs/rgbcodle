<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { errorPage } from '#lib/copy';
</script>

<svelte:head>
	<title>{page.status} · rgbcodle</title>
</svelte:head>

<div class="error">
	<p class="code">{page.status}</p>
	<p>{page.status === 404 ? errorPage.notFound : errorPage.other}</p>
	<a href={resolve('/')}>{errorPage.home}</a>
</div>

<style>
	.error {
		margin: auto;
		text-align: center;
		display: flex;
		flex-direction: column;
		gap: var(--sp-2);
		font-size: 18px;
	}

	.code {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 56px;
		letter-spacing: -0.04em;
		line-height: 1;
	}

	a {
		color: var(--text-dim);
		font-size: 15px;
		text-underline-offset: 3px;
	}
</style>
