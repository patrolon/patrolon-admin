import { useEffect, useState } from 'react';
import type { IconIndexState } from '../types/icons';
import { loadIndex } from '../utils/selfhst';

/** Nothing is requested until `active` is true. */
export const useIconIndex = (active: boolean): IconIndexState => {
	const [state, setState] = useState<IconIndexState>({
		entries: null,
		failed: false,
	});

	useEffect(() => {
		if (!active) {
			return;
		}
		let current = true;
		loadIndex()
			.then((entries) => current && setState({ entries, failed: false }))
			.catch(() => current && setState({ entries: null, failed: true }));
		return () => {
			current = false;
		};
	}, [active]);

	return state;
};
