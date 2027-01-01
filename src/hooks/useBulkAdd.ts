import { useState } from 'react';
import { confirm } from '../stores/confirm';
import { toast } from '../stores/toast';
import type { App, AppSuggestion } from '../types/protocol';
import { nextPosition } from '../utils/apps';
import { useSocket } from './useSocket';
import { useT } from './useT';

/** Core refuses a catalog larger than this. */
export const MAX_APPS = 200;

/** Adds many suggestions one by one, after a confirmation. */
export const useBulkAdd = (apps: App[], onAdded: () => void) => {
	const t = useT();
	const { client, status } = useSocket();
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const add = async (suggestions: AppSuggestion[]) => {
		// Two routes may share an address; it is added once.
		const unique = [
			...new Map(suggestions.map((item) => [item.url, item])).values(),
		];
		const batch = unique.slice(0, Math.max(0, MAX_APPS - apps.length));
		setError(null);
		if (batch.length === 0) {
			setError(t('apps.limitReached', { max: MAX_APPS }));
			return;
		}
		const agreed = await confirm({
			title: t('apps.addAllTitle'),
			description:
				batch.length < unique.length
					? t('apps.addAllLimited', {
							count: batch.length,
							total: unique.length,
							max: MAX_APPS,
						})
					: t('apps.addAllConfirm', { count: batch.length }),
			confirmLabel: t('apps.addAll'),
		});
		if (!agreed) {
			return;
		}
		setBusy(true);
		const position = nextPosition(apps);
		let added = 0;
		try {
			for (const { resourceId, name, url } of batch) {
				await client.request('apps.save', {
					resourceId,
					name: name.slice(0, 100),
					url,
					position: position + added,
				});
				added += 1;
			}
			toast(t('apps.addedAll', { count: added }));
		} catch (cause) {
			setError(
				t('apps.addAllFailed', {
					added,
					total: batch.length,
					message: (cause as Error).message,
				}),
			);
		} finally {
			setBusy(false);
			onAdded();
		}
	};

	return { busy, disabled: busy || status !== 'open', error, add };
};
