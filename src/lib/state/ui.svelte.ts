import { puzzleNumberFor } from '../game/date';

export type DialogName = 'help' | 'stats' | 'settings' | 'share';

class Ui {
	dialog = $state<DialogName | null>(null);
	/** Flips once localStorage has been read. */
	ready = $state(false);
	/** Today's puzzle number in the player's timezone. 0 until the app has mounted. */
	today = $state(0);
	/** Text for the manual-copy fallback when sharing fails. */
	shareText = $state('');

	open(name: DialogName) {
		this.dialog = name;
	}

	close() {
		this.dialog = null;
	}

	refreshToday() {
		this.today = puzzleNumberFor(new Date());
	}
}

export const ui = new Ui();
