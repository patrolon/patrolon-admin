import { useCallback } from 'react';
import type { ListState, SocketClient } from '../types/app';
import { listAll } from '../utils/listAll';
import { useLoad } from './useLoad';

/** Loads a list, and loads it again after a reconnect or a matching broadcast. */
export const useList = <T>(
	type: string,
	reloadOn: readonly string[] = [],
): ListState<T> => {
	const load = useCallback(
		(client: SocketClient) => listAll<T>(client, type),
		[type],
	);
	const { data, error, reload } = useLoad(load, reloadOn);
	return { items: data, error, reload };
};
