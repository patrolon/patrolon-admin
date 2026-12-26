import { useState } from 'react';
import type { ActionState } from '../types/app';

export const useAction = (): ActionState => {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const run = (action: () => Promise<void>) => {
		setBusy(true);
		setError(null);
		action()
			.catch((cause: Error) => setError(cause.message))
			.finally(() => setBusy(false));
	};

	return { busy, error, run };
};
