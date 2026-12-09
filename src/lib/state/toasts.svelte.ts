export interface Toast {
	id: number;
	text: string;
}

let nextId = 1;

class Toasts {
	list = $state<Toast[]>([]);

	show(text: string) {
		const id = nextId++;
		this.list.push({ id, text });
		setTimeout(() => {
			this.list = this.list.filter((t) => t.id !== id);
		}, 2000);
	}
}

export const toasts = new Toasts();
