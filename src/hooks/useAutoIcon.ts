import { useEffect, useState } from 'react';
import { fetchIcon, matchIcon } from '../utils/selfhst';
import { useIconIndex } from './useIconIndex';

const DELAY_MS = 400;

/** The icon that matches the name or address, while `active`. */
export const useAutoIcon = (
	active: boolean,
	name: string,
	url: string,
): string => {
	const { entries } = useIconIndex(active && Boolean(name.trim() || url));
	const slug = active && entries ? matchIcon(entries, name, url) : null;
	const [found, setFound] = useState({ slug: '', data: '' });

	useEffect(() => {
		if (!slug) {
			return;
		}
		let current = true;
		// Waits for typing to pause: "pi" matches before "pi-hole" is complete.
		const timer = setTimeout(() => {
			fetchIcon(slug)
				.then((data) => current && setFound({ slug, data }))
				.catch(() => undefined);
		}, DELAY_MS);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [slug]);

	return found.slug === slug ? found.data : '';
};
