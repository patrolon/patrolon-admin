import { useState } from 'react';
import type { LoadState } from '../types/app';
import type { App, AppsResponse } from '../types/protocol';
import { byPosition, moveApp, toSavable } from '../utils/apps';
import { useAction } from './useAction';
import { useSocket } from './useSocket';

/** The apps in order; a new order shows at once and is undone if saving fails. */
export const useReorder = ({ data, reload }: LoadState<AppsResponse>) => {
	const { client } = useSocket();
	const action = useAction();
	const [pending, setPending] = useState<App[] | null>(null);
	const apps = pending ?? (data ? byPosition(data.items ?? []) : null);

	const move = (from: number, to: number) => {
		const previous = apps;
		if (!previous || from === to) {
			return;
		}
		const next = [...previous];
		next.splice(to, 0, ...next.splice(from, 1));
		setPending(next.map((app, position) => ({ ...app, position })));
		action.run(async () => {
			const saved: App[] = [];
			try {
				for (const app of moveApp(previous, from, to)) {
					await client.request('apps.save', app);
					saved.push(app);
				}
			} catch (cause) {
				setPending(previous);
				// Best effort: put back what was already stored.
				for (const app of previous) {
					if (saved.some((item) => item.id === app.id)) {
						await client
							.request('apps.save', toSavable(app))
							.catch(() => undefined);
					}
				}
				throw cause;
			} finally {
				await reload();
				setPending(null);
			}
		});
	};

	return { apps, move, busy: action.busy, error: action.error };
};
