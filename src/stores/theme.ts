import { useSyncExternalStore } from 'react';
import type { ThemeChoice } from '../types/app';

const KEY = 'patrolon.theme';
const listeners = new Set<() => void>();

const initial = (): ThemeChoice => {
	const stored = localStorage.getItem(KEY);
	return stored === 'light' || stored === 'dark' ? stored : 'system';
};

const apply = (theme: ThemeChoice) => {
	if (theme === 'system') {
		delete document.documentElement.dataset.theme;
	} else {
		document.documentElement.dataset.theme = theme;
	}
};

let choice = initial();
apply(choice);

export const setTheme = (next: ThemeChoice) => {
	choice = next;
	localStorage.setItem(KEY, next);
	apply(next);
	for (const listener of listeners) {
		listener();
	}
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export const useTheme = (): ThemeChoice =>
	useSyncExternalStore(subscribe, () => choice);
