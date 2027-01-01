import type { DomainGroup } from '../types/app';
import type { AppSuggestion } from '../types/protocol';

// Endings under which the registrable name is the third label from the right.
const TWO_PART_SUFFIXES = new Set([
	'ac.uk',
	'co.jp',
	'co.nz',
	'co.uk',
	'co.za',
	'com.au',
	'com.br',
	'com.tr',
	'edu.tr',
	'gen.tr',
	'gov.tr',
	'gov.uk',
	'k12.tr',
	'net.au',
	'net.tr',
	'org.au',
	'org.tr',
	'org.uk',
]);

// The URL parser has already normalised every IPv4 spelling to this one.
const IPV4 = /^\d+\.\d+\.\d+\.\d+$/;

const FAVICON =
	/^data:image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon)[;,]/;

/** The icon when it is an embedded picture that is safe to draw. */
export const faviconOf = (icon: string | undefined) =>
	icon && FAVICON.test(icon) ? icon : undefined;

const PROBLEM_RANK = { down: 0, degraded: 1, healthy: 2, unknown: 2 } as const;

/** '' for an IP address, a single-label name or an unreadable address. */
export const mainDomain = (url: string): string => {
	let host: string;
	try {
		host = new URL(url).hostname.replace(/\.$/, '');
	} catch {
		return '';
	}
	if (host.startsWith('[') || IPV4.test(host)) {
		return '';
	}
	const labels = host.split('.');
	if (labels.length < 2) {
		return '';
	}
	const size = TWO_PART_SUFFIXES.has(labels.slice(-2).join('.')) ? 3 : 2;
	return labels.slice(-size).join('.');
};

/** Domains by name with "other" last; in each, problems first, then by name. */
export const groupByDomain = (
	items: readonly AppSuggestion[],
): DomainGroup[] => {
	const groups = new Map<string, AppSuggestion[]>();
	for (const item of items) {
		const domain = mainDomain(item.url);
		const group = groups.get(domain);
		if (group) {
			group.push(item);
		} else {
			groups.set(domain, [item]);
		}
	}
	return [...groups]
		.sort(([a], [b]) => Number(!a) - Number(!b) || a.localeCompare(b))
		.map(([domain, group]) => ({
			domain,
			items: group.sort(
				(a, b) =>
					PROBLEM_RANK[a.status] - PROBLEM_RANK[b.status] ||
					a.name.localeCompare(b.name),
			),
		}));
};
