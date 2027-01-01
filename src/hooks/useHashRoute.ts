import { useSyncExternalStore } from 'react';
import { ROUTES } from '../config/routes';
import type { RouteId } from '../types/app';

const subscribe = (onChange: () => void) => {
	window.addEventListener('hashchange', onChange);
	return () => window.removeEventListener('hashchange', onChange);
};

const getRoute = (): RouteId => {
	// A part after the slash is an intent for the view, not another route.
	const [hash] = window.location.hash.slice(1).split('/');
	return ROUTES.find((route) => route.id === hash)?.id ?? 'pairing';
};

export const useHashRoute = (): RouteId =>
	useSyncExternalStore(subscribe, getRoute);
