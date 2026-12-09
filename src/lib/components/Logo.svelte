<script lang="ts">
	const circles = [
		{ cx: 9, cy: 9, fill: 'var(--ch-r)' },
		{ cx: 15, cy: 9, fill: 'var(--ch-g)' },
		{ cx: 12, cy: 14, fill: 'var(--ch-b)' }
	];
</script>

<svg width="24" height="24" viewBox="0 0 24 22" aria-hidden="true" class="logo-mark">
	{#each circles as c (c.cx)}
		<circle r="6.5" cx={c.cx} cy={c.cy} fill={c.fill} opacity="0.85" />
	{/each}
</svg>

<style>
	svg {
		mix-blend-mode: multiply;
	}

	:global([data-theme='dark']) svg {
		mix-blend-mode: screen;
	}
</style>
