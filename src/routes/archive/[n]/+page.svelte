<script lang="ts">
	import { archive } from '#lib/copy';
	let { params }: { params: { n: string } } = $props();
</script>

<h1>{archive.title} #{params.n}</h1>
