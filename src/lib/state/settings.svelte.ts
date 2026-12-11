import { browser } from '$app/env';
import { isRecord, loadJSON, saveJSON } from './storage';

export type Theme = 'system' | 'light' | 'dark';

const KEY = 'rgbcodle:settings';

interface SettingsData {
	v: number;
	theme: Theme;
	hard: boolean;
	highContrast: boolean;
	carryOver: boolean;
	seenHelp: boolean;
}

function validate(v: unknown): SettingsData | null {
	if (!isRecord(v) || v.v !== 1) return null;
	return {
		v: 1,
		theme: v.theme === 'light' || v.theme === 'dark' ? v.theme : 'system',
		hard: typeof v.hard === 'boolean' ? v.hard : false,
		highContrast: typeof v.highContrast === 'boolean' ? v.highContrast : false,
		carryOver: typeof v.carryOver === 'boolean' ? v.carryOver : true,
		seenHelp: typeof v.seenHelp === 'boolean' ? v.seenHelp : false
	};
}

const defaults: SettingsData = {
	v: 1,
	theme: 'system',
	hard: false,
	highContrast: false,
	carryOver: true,
	seenHelp: false
};

class Settings {
	theme = $state<Theme>('system');
	hard = $state(false);
	highContrast = $state(false);
	carryOver = $state(true);
	seenHelp = $state(false);

	#loaded = false;

	load() {
		if (this.#loaded) return;
		this.#loaded = true;
		if (!browser) return;
		const data = loadJSON(KEY, validate);
		if (!data) return;
		this.theme = data.theme;
		this.hard = data.hard;
		this.highContrast = data.highContrast;
		this.carryOver = data.carryOver;
		this.seenHelp = data.seenHelp;
	}

	save() {
		if (!browser) return;
		const data: SettingsData = {
			v: 1,
			theme: this.theme,
			hard: this.hard,
			highContrast: this.highContrast,
			carryOver: this.carryOver,
			seenHelp: this.seenHelp
		};
		saveJSON(KEY, data);
	}

	reset() {
		this.theme = defaults.theme;
		this.hard = defaults.hard;
		this.highContrast = defaults.highContrast;
		this.carryOver = defaults.carryOver;
		this.seenHelp = defaults.seenHelp;
		this.save();
	}
}

export const settings = new Settings();
