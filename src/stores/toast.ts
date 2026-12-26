import { useSyncExternalStore } from 'react';
import type { Toast } from '../types/app';

const DURATION_MS = 4000;
const listeners = new Set<() => void>();
let toasts: readonly Toast[] = [];
let nextId = 0;

const set = (next: readonly Toast[]) => {
	toasts = next;
	for (const listener of listeners) {
		listener();
	}
};

export const dismissToast = (id: number) =>
	set(toasts.filter((toast) => toast.id !== id));

export const toast = (message: string) => {
	nextId += 1;
	const id = nextId;
	set([...toasts, { id, message }]);
	setTimeout(() => dismissToast(id), DURATION_MS);
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export const useToasts = (): readonly Toast[] =>
	useSyncExternalStore(subscribe, () => toasts);
