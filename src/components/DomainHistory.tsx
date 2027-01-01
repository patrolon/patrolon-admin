import { History } from 'lucide-react';
import { useCallback } from 'react';
import { useLoad } from '../hooks/useLoad';
import { useT } from '../hooks/useT';
import { useLocale } from '../stores/locale';
import type { MessageKey, SocketClient } from '../types/app';
import type { DomainChange, List } from '../types/protocol';
import { formatDate, formatDay } from '../utils/format';
import ListContent from './ListContent';

const RELOAD_ON = ['domains.changed'] as const;

const FIELDS: Record<DomainChange['field'], MessageKey | null> = {
	registrar: 'domains.registrar',
	expiresAt: 'domains.expiry',
	certIssuer: 'domains.issuer',
	a: null,
	aaaa: null,
	mx: null,
	ns: null,
};

const DomainHistory = ({ id }: { id: string }) => {
	const t = useT();
	const locale = useLocale();
	const load = useCallback(
		(client: SocketClient) =>
			client.request<List<DomainChange>>('domains.history', { id }),
		[id],
	);
	const { data, error, reload } = useLoad(load, RELOAD_ON);

	const values = (change: DomainChange, list?: string[]) =>
		list
			?.map((value) =>
				change.field === 'expiresAt' ? formatDay(value, locale) : value,
			)
			.join(', ') || '-';

	return (
		<section className="grid gap-2">
			<h3 className="font-semibold text-sm">{t('domains.history')}</h3>
			<ListContent
				items={data ? (data.items ?? []) : null}
				error={error}
				onRetry={reload}
				emptyIcon={History}
				emptyTitle={t('domains.historyEmpty')}
			>
				{(changes) => (
					<ul className="grid gap-2">
						{changes.map((change) => {
							const label = FIELDS[change.field];
							return (
								<li
									key={`${change.at} ${change.field}`}
									className="rounded-lg border p-3 text-sm"
								>
									<p className="font-medium">
										{label ? t(label) : change.field.toUpperCase()}
									</p>
									<p className="break-all">
										{values(change, change.before)} →{' '}
										{values(change, change.after)}
									</p>
									<p className="text-muted-foreground text-xs">
										{formatDate(change.at, locale)}
									</p>
								</li>
							);
						})}
					</ul>
				)}
			</ListContent>
		</section>
	);
};

export default DomainHistory;
