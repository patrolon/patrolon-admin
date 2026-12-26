import type { ChannelDefinition } from '../types/app';
import type { Channel } from '../types/protocol';

/** Core returns stored secrets as this marker. */
export const STORED = 'set';

export const toFormValues = (
	definition: ChannelDefinition,
	channel: Channel | undefined,
): Record<string, string> =>
	Object.fromEntries(
		definition.fields.map(({ key, secret }) => {
			const value = channel?.settings[key] ?? '';
			return [key, secret || value === STORED ? '' : value];
		}),
	);

/** An empty secret is left out so that Core keeps it; a cleared one is sent as "". */
export const toSettings = (
	definition: ChannelDefinition,
	channel: Channel | undefined,
	values: Record<string, string>,
	cleared: readonly string[] = [],
): Record<string, string> =>
	Object.fromEntries(
		definition.fields.flatMap(({ key, secret }) => {
			const value = (values[key] ?? '').trim();
			const keep =
				value === '' &&
				!cleared.includes(key) &&
				(secret || channel?.settings[key] === STORED);
			return keep ? [] : [[key, value]];
		}),
	);

export const isPublicNtfy = (url: string): boolean => {
	const value = url.trim();
	try {
		const { hostname } = new URL(
			value.includes('://') ? value : `https://${value}`,
		);
		return hostname.replace(/\.$/, '') === 'ntfy.sh';
	} catch {
		return false;
	}
};
