import { useEffect, useState } from 'react';
import type { CoreInfoState } from '../types/app';
import { fetchInfo } from '../utils/fetchInfo';

const TIMEOUT_MS = 5000;

export const useCoreInfo = (): CoreInfoState => {
	const [state, setState] = useState<CoreInfoState>({ status: 'loading' });

	useEffect(() => {
		const controller = new AbortController();
		const signal = AbortSignal.any([
			controller.signal,
			AbortSignal.timeout(TIMEOUT_MS),
		]);

		fetchInfo(signal)
			.then((info) => setState({ status: 'ready', info }))
			.catch((error: unknown) => {
				if (controller.signal.aborted) {
					return;
				}
				const message = error instanceof Error ? error.message : 'ağ hatası';
				setState({ status: 'error', message });
			});

		return () => controller.abort();
	}, []);

	return state;
};
