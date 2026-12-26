import { useSyncExternalStore } from 'react';
import type { Locale } from '../types/app';

const KEY = 'patrolon.locale';
const listeners = new Set<() => void>();

const initial = (): Locale => {
	const stored = localStorage.getItem(KEY);
	if (stored === 'en' || stored === 'tr') {
		return stored;
	}
	return navigator.language.startsWith('tr') ? 'tr' : 'en';
};

let locale = initial();

export const setLocale = (next: Locale) => {
	locale = next;
	localStorage.setItem(KEY, next);
	document.documentElement.lang = next;
	for (const listener of listeners) {
		listener();
	}
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export const useLocale = (): Locale =>
	useSyncExternalStore(subscribe, () => locale);

document.documentElement.lang = locale;
