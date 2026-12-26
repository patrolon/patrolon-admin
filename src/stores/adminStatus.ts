import { useSyncExternalStore } from 'react';
import type { AdminStatusState } from '../types/app';
import type { AdminStatus } from '../types/protocol';

const listeners = new Set<() => void>();
let state: AdminStatusState = { phase: 'loading' };
let generation = 0;

const set = (next: AdminStatusState) => {
	state = next;
	for (const listener of listeners) {
		listener();
	}
};

const fetchStatus = async (): Promise<AdminStatus> => {
	const response = await fetch('/api/v1/auth/admin/status', {
		signal: AbortSignal.timeout(10_000),
	});
	if (!response.ok) {
		throw new Error(`HTTP ${response.status}`);
	}
	return (await response.json()) as AdminStatus;
};

export const loadAdminStatus = async (): Promise<void> => {
	generation += 1;
	const current = generation;
	set({ phase: 'loading' });
	try {
		const status = await fetchStatus();
		if (current === generation) {
			set({ phase: 'ready', status });
		}
	} catch (error) {
		if (current === generation) {
			set({
				phase: 'error',
				message: error instanceof Error ? error.message : 'network error',
			});
		}
	}
};

export const markPasswordSet = () => {
	if (state.phase === 'ready') {
		set({
			phase: 'ready',
			status: { ...state.status, passwordSet: true },
		});
	}
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export const useAdminStatus = (): AdminStatusState =>
	useSyncExternalStore(subscribe, () => state);
