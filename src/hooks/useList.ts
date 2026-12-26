import { useCallback, useEffect, useRef, useState } from 'react';
import type { ListState } from '../types/app';
import { listAll } from '../utils/listAll';
import { useSocket } from './useSocket';

/** Loads a list, and loads it again after a reconnect or a matching broadcast. */
export const useList = <T>(
	type: string,
	reloadOn: readonly string[] = [],
): ListState<T> => {
	const { client, status } = useSocket();
	const [items, setItems] = useState<T[] | null>(null);
	const [error, setError] = useState<string | null>(null);
	const generation = useRef(0);
	const events = reloadOn.join(' ');

	const reload = useCallback(() => {
		generation.current += 1;
		const current = generation.current;
		listAll<T>(client, type)
			.then((next) => {
				if (current === generation.current) {
					setItems(next);
					setError(null);
				}
			})
			.catch((cause: Error) => {
				if (current === generation.current) {
					setError(cause.message);
				}
			});
	}, [client, type]);

	useEffect(() => {
		if (status === 'open') {
			reload();
		}
	}, [status, reload]);

	useEffect(() => {
		const wanted = new Set(['resync.required', ...events.split(' ')]);
		return client.subscribe((event) => {
			if (wanted.has(event)) {
				reload();
			}
		});
	}, [client, events, reload]);

	return { items, error, reload };
};
