import { useSyncExternalStore } from 'react';
import type { AdminSession, SessionState } from '../types/app';

const KEY = 'patrolon.session';
const listeners = new Set<() => void>();

const read = (): AdminSession | null => {
	try {
		const value = JSON.parse(
			sessionStorage.getItem(KEY) ?? 'null',
		) as AdminSession | null;
		return value && Date.parse(value.expiresAt) > Date.now() ? value : null;
	} catch {
		return null;
	}
};

let state: SessionState = { session: read(), expired: false };

const set = (next: SessionState) => {
	state = next;
	if (next.session) {
		sessionStorage.setItem(KEY, JSON.stringify(next.session));
	} else {
		sessionStorage.removeItem(KEY);
	}
	for (const listener of listeners) {
		listener();
	}
};

export const startSession = (session: AdminSession) =>
	set({ session, expired: false });

export const endSession = (expired = false) => set({ session: null, expired });

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export const useSession = (): SessionState =>
	useSyncExternalStore(subscribe, () => state);
