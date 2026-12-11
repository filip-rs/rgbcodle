import { browser } from '$app/env';
import { isRecord, loadJSON, saveJSON } from './storage';

export type Theme = 'system' | 'light' | 'dark';

export const SETTINGS_KEY = 'rgbcodle:settings';

interface SettingsData {
	theme: Theme;
	hard: boolean;
	highContrast: boolean;
	carryOver: boolean;
	livePreview: boolean;
	seenHelp: boolean;
}

const defaults: SettingsData = {
	theme: 'system',
	hard: false,
	highContrast: false,
	carryOver: true,
	livePreview: false,
	seenHelp: false
};

function bool(v: unknown, fallback: boolean): boolean {
	return typeof v === 'boolean' ? v : fallback;
}

function validate(v: unknown): SettingsData | null {
	if (!isRecord(v) || v.v !== 1) return null;
	return {
		theme: v.theme === 'light' || v.theme === 'dark' ? v.theme : 'system',
		hard: bool(v.hard, defaults.hard),
		highContrast: bool(v.highContrast, defaults.highContrast),
		carryOver: bool(v.carryOver, defaults.carryOver),
		livePreview: bool(v.livePreview, defaults.livePreview),
		seenHelp: bool(v.seenHelp, defaults.seenHelp)
	};
}

class Settings {
	theme = $state<Theme>(defaults.theme);
	hard = $state(defaults.hard);
	highContrast = $state(defaults.highContrast);
	carryOver = $state(defaults.carryOver);
	livePreview = $state(defaults.livePreview);
	seenHelp = $state(defaults.seenHelp);

	load() {
		if (!browser) return;
		Object.assign(this, loadJSON(SETTINGS_KEY, validate) ?? defaults);
	}

	set<K extends keyof SettingsData>(key: K, value: SettingsData[K]) {
		(this as SettingsData)[key] = value;
		this.#save();
	}

	reset() {
		Object.assign(this, defaults, { seenHelp: true });
		this.#save();
	}

	#save() {
		if (!browser) return;
		saveJSON(SETTINGS_KEY, {
			v: 1,
			theme: this.theme,
			hard: this.hard,
			highContrast: this.highContrast,
			carryOver: this.carryOver,
			livePreview: this.livePreview,
			seenHelp: this.seenHelp
		});
	}
}

export const settings = new Settings();
