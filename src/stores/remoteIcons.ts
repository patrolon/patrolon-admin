import { useSyncExternalStore } from 'react';

// Kept per browser: it is the browser that makes the requests.
const KEY = 'patrolon.remoteIcons';
const listeners = new Set<() => void>();

export const setRemoteIcons = (enabled: boolean) => {
	localStorage.setItem(KEY, enabled ? 'on' : 'off');
	for (const listener of listeners) {
		listener();
	}
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export const useRemoteIcons = (): boolean =>
	useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) !== 'off');
