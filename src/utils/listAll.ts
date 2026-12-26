import type { SocketClient } from '../types/app';
import type { List } from '../types/protocol';

const MAX_PAGES = 100;

export const listAll = async <T>(
	client: SocketClient,
	type: string,
): Promise<T[]> => {
	const items: T[] = [];
	let cursor: string | undefined;
	for (let page = 0; page < MAX_PAGES; page += 1) {
		const list = await client.request<List<T>>(type, cursor ? { cursor } : {});
		items.push(...(list.items ?? []));
		cursor = list.nextCursor;
		if (!cursor) {
			break;
		}
	}
	return items;
};
