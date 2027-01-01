import { useCallback, useEffect, useRef, useState } from 'react';
import type { LoadState, SocketClient } from '../types/app';
import { useSocket } from './useSocket';

/**
 * Loads data, and loads it again after a reconnect or a matching broadcast.
 * `load` must keep its identity between renders.
 */
export const useLoad = <T>(
	load: (client: SocketClient) => Promise<T>,
	reloadOn: readonly string[] = [],
): LoadState<T> => {
	const { client, status } = useSocket();
	const [data, setData] = useState<T | null>(null);
	const [error, setError] = useState<string | null>(null);
	const generation = useRef(0);
	const latest = useRef(Promise.resolve());
	const events = reloadOn.join(' ');

	const reload = useCallback(() => {
		generation.current += 1;
		const current = generation.current;
		// Resolves once the newest load has settled, also if this one is outdated.
		latest.current = load(client).then(
			(next) => {
				if (current !== generation.current) {
					return latest.current;
				}
				setData(next);
				setError(null);
			},
			(cause: Error) => {
				if (current !== generation.current) {
					return latest.current;
				}
				setError(cause.message);
			},
		);
		return latest.current;
	}, [client, load]);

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

	return { data, error, reload };
};
