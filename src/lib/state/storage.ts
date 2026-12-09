export function loadJSON<T>(key: string, validate: (v: unknown) => T | null): T | null {
	try {
		const raw = localStorage.getItem(key);
		if (raw === null) return null;
		return validate(JSON.parse(raw));
	} catch {
		return null;
	}
}

export function saveJSON(key: string, value: unknown): void {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// storage full or blocked; the game still works, it just won't persist
	}
}

export function isRecord(v: unknown): v is Record<string, unknown> {
	return typeof v === 'object' && v !== null && !Array.isArray(v);
}
