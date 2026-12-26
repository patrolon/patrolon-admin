import { createContext, useContext } from 'react';
import type { SocketContextValue } from '../types/app';

export const SocketContext = createContext<SocketContextValue | null>(null);

export const useSocket = (): SocketContextValue => {
	const value = useContext(SocketContext);
	if (!value) {
		throw new Error('SocketContext is missing');
	}
	return value;
};
