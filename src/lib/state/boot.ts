import { results } from './results.svelte';
import { settings } from './settings.svelte';
import { ui } from './ui.svelte';

let booted = false;

/**
 * Reads everything from localStorage. Safe to call more than once. Pages call it in onMount
 * too, because a child's onMount runs before the layout's.
 */
export function boot() {
	if (booted) return;
	booted = true;
	settings.load();
	results.load();
	ui.refreshToday();
	ui.ready = true;
}
