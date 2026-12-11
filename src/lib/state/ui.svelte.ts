export type DialogName = 'help' | 'stats' | 'settings' | null;

class Ui {
	activeDialog = $state<DialogName>(null);

	open(name: Exclude<DialogName, null>) {
		this.activeDialog = name;
	}

	close() {
		this.activeDialog = null;
	}
}

export const ui = new Ui();
