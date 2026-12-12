<!-- Additive RGB: where the circles overlap they mix like light does. -->
<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
	<circle cx="8.6" cy="9" r="6" fill="var(--ch-r)" />
	<circle cx="15.4" cy="9" r="6" fill="var(--ch-g)" />
	<circle cx="12" cy="15" r="6" fill="var(--ch-b)" />
</svg>

<style>
	svg {
		flex: none;
		isolation: isolate;
	}

	circle {
		mix-blend-mode: screen;
	}
</style>
