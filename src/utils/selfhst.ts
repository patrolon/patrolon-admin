import type { IconEntry } from '../types/icons';
import { resizeIcon } from './icon';

/** The only remote location the admin page talks to; the CSP allows just this. */
export const ICON_BASE = 'https://cdn.jsdelivr.net/gh/selfhst/icons/';
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_SOURCE_BYTES = 2 * 1024 * 1024;
// Nothing about this installation travels with the requests.
const REQUEST: RequestInit = {
	credentials: 'omit',
	referrerPolicy: 'no-referrer',
};

const isSlug = (value: unknown): value is string =>
	typeof value === 'string' && value.length <= 100 && SLUG.test(value);

export const iconUrl = (slug: string): string => {
	if (!isSlug(slug)) {
		throw new Error('invalid icon name');
	}
	return `${ICON_BASE}png/${slug}.png`;
};

export const parseIndex = (raw: unknown): IconEntry[] =>
	(Array.isArray(raw) ? raw : []).flatMap((item) =>
		isSlug(item?.Reference) && item.PNG === 'Yes'
			? [
					{
						slug: item.Reference,
						name: String(item.Name ?? item.Reference),
						tags: String(item.Tags ?? ''),
					},
				]
			: [],
	);

let index: Promise<IconEntry[]> | null = null;

/** Downloaded once per page load; a failure is tried again next time. */
export const loadIndex = (): Promise<IconEntry[]> => {
	index ??= fetch(`${ICON_BASE}index.json`, REQUEST)
		.then(async (response) => {
			if (!response.ok) {
				throw new Error(`${response.status}`);
			}
			return parseIndex(await response.json());
		})
		.catch((cause) => {
			index = null;
			throw cause;
		});
	return index;
};

export const resetIndex = () => {
	index = null;
};

/** Downloads one PNG and turns it into the same data URI an upload gives. */
export const fetchIcon = async (slug: string): Promise<string> => {
	const response = await fetch(iconUrl(slug), REQUEST);
	if (!response.ok) {
		throw new Error(`${response.status}`);
	}
	const image = await response.blob();
	if (image.type !== 'image/png' || image.size > MAX_SOURCE_BYTES) {
		throw new Error('not a PNG');
	}
	return resizeIcon(image);
};

const simplify = (value: string): string =>
	value.toLowerCase().replace(/[^a-z0-9]/g, '');

const subdomain = (url: string): string => {
	try {
		const labels = new URL(url).hostname.split('.');
		const first = labels[0] === 'www' ? labels[1] : labels[0];
		// A bare domain or an IP address says nothing about the app.
		return labels.length > 2 || labels.at(-1) === 'local' ? (first ?? '') : '';
	} catch {
		return '';
	}
};

/** Exact matches only, so that no wrong logo is put on an app. */
export const matchIcon = (
	entries: readonly IconEntry[],
	name: string,
	url: string,
): string | null => {
	for (const candidate of [name, subdomain(url)]) {
		const wanted = simplify(candidate);
		const found =
			wanted &&
			(entries.find((entry) => simplify(entry.slug) === wanted) ??
				entries.find((entry) => simplify(entry.name) === wanted));
		if (found) {
			return found.slug;
		}
	}
	return null;
};

export const searchIcons = (
	entries: readonly IconEntry[],
	query: string,
	limit = 24,
): IconEntry[] => {
	const wanted = simplify(query);
	if (!wanted) {
		return [];
	}
	const rank = (entry: IconEntry) => {
		const name = simplify(entry.name);
		if (name === wanted) {
			return 0;
		}
		if (name.startsWith(wanted)) {
			return 1;
		}
		if (name.includes(wanted) || simplify(entry.slug).includes(wanted)) {
			return 2;
		}
		return simplify(entry.tags).includes(wanted) ? 3 : 4;
	};
	return entries
		.map((entry) => ({ entry, score: rank(entry) }))
		.filter(({ score }) => score < 4)
		.sort((a, b) => a.score - b.score)
		.slice(0, limit)
		.map(({ entry }) => entry);
};
