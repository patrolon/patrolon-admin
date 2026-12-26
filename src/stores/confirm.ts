import { useSyncExternalStore } from 'react';
import type { ConfirmOptions, ConfirmRequest } from '../types/app';

const listeners = new Set<() => void>();
let request: ConfirmRequest | null = null;

const set = (next: ConfirmRequest | null) => {
	request = next;
	for (const listener of listeners) {
		listener();
	}
};

export const settleConfirm = (answer: boolean) => {
	request?.resolve(answer);
	set(null);
};

export const confirm = (options: ConfirmOptions): Promise<boolean> => {
	settleConfirm(false);
	return new Promise((resolve) => set({ ...options, resolve }));
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export const useConfirmRequest = (): ConfirmRequest | null =>
	useSyncExternalStore(subscribe, () => request);
