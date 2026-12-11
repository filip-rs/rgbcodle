import { toasts as copy } from '../copy';
import { toasts } from './toasts.svelte';
import { ui } from './ui.svelte';

export async function shareResult(text: string) {
	// The native share sheet is great on phones and pretty annoying on desktop.
	if (navigator.share && matchMedia('(pointer: coarse)').matches) {
		try {
			await navigator.share({ text });
			return;
		} catch (e) {
			if (e instanceof DOMException && e.name === 'AbortError') return;
		}
	}
	try {
		await navigator.clipboard.writeText(text);
		toasts.show(copy.copied);
	} catch {
		ui.shareText = text;
		ui.open('share');
	}
}
