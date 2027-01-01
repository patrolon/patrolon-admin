import {
	BatteryCharging,
	CircleCheck,
	Plus,
	Server,
	Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAction } from '../hooks/useAction';
import { useList } from '../hooks/useList';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { confirm } from '../stores/confirm';
import { useLocale } from '../stores/locale';
import { toast } from '../stores/toast';
import type { Integration } from '../types/protocol';
import { formatDate } from '../utils/format';
import ErrorState from './ErrorState';
import ListContent from './ListContent';
import NameCell from './NameCell';
import NutServerModal from './NutServerModal';
import StatCard from './StatCard';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Card from './ui/Card';
import Table from './ui/Table';

// There is no broadcast for sync results, so the list is polled.
const POLL_MS = 15_000;
const RELOAD_ON = ['event.created'] as const;
const TONES = { ok: 'success', error: 'danger', pending: 'warning' } as const;

const NutServers = () => {
	const t = useT();
	const locale = useLocale();
	const { client, status } = useSocket();
	const { items, error, reload } = useList<Integration>(
		'integrations.list',
		RELOAD_ON,
	);
	const action = useAction();
	const [adding, setAdding] = useState(false);
	const disabled = action.busy || status !== 'open';

	useEffect(() => {
		if (status !== 'open') {
			return;
		}
		const timer = setInterval(reload, POLL_MS);
		return () => clearInterval(timer);
	}, [status, reload]);

	const remove = async (item: Integration) => {
		const agreed = await confirm({
			title: t('integrations.removeTitle'),
			description: t('integrations.removeConfirm', { name: item.name }),
			confirmLabel: t('integrations.remove'),
		});
		if (!agreed) {
			return;
		}
		action.run(async () => {
			await client.request('integrations.remove', { id: item.id });
			toast(t('integrations.removed', { name: item.name }));
			reload();
		});
	};

	return (
		<>
			<div className="mb-6 grid gap-3 sm:grid-cols-3">
				<StatCard
					icon={Server}
					label={t('integrations.title')}
					value={items?.length ?? null}
				/>
				<StatCard
					icon={CircleCheck}
					label={t('integrations.healthy')}
					value={items?.filter((item) => item.status === 'ok').length ?? null}
					total={items?.length}
				/>
				<StatCard
					icon={BatteryCharging}
					label={t('integrations.devices')}
					value={
						items?.reduce(
							(sum, item) => sum + (item.devices?.length ?? 0),
							0,
						) ?? null
					}
				/>
			</div>
			<div className="grid grid-cols-1 gap-6">
				<Card
					icon={Server}
					title={t('integrations.title')}
					action={
						<Button size="md" onClick={() => setAdding(true)}>
							<Plus />
							{t('integrations.add')}
						</Button>
					}
				>
					<ErrorState message={action.error} />
					<ListContent
						items={items}
						error={error}
						onRetry={reload}
						emptyIcon={Server}
						emptyTitle={t('integrations.empty')}
						emptyHint={t('integrations.emptyHint')}
					>
						{(rows) => (
							<Table
								headers={[
									t('common.name'),
									t('integrations.host'),
									t('devices.status'),
									t('integrations.lastSync'),
									t('integrations.devices'),
									t('common.actions'),
								]}
							>
								{rows.map((item) => (
									<tr key={item.id}>
										<td>
											<NameCell icon={Server} name={item.name} />
										</td>
										<td className="font-mono text-xs">
											{item.host}:{item.port}
										</td>
										<td>
											<Badge tone={TONES[item.status ?? 'pending']}>
												{t(`integrations.${item.status ?? 'pending'}`)}
											</Badge>
											{item.error && (
												<p className="mt-1 max-w-56 text-destructive text-xs">
													{item.error}
												</p>
											)}
										</td>
										<td className="whitespace-nowrap text-muted-foreground">
											{item.lastSyncAt
												? formatDate(item.lastSyncAt, locale)
												: t('common.never')}
										</td>
										<td>
											<span className="flex flex-wrap gap-1">
												{item.devices?.length
													? item.devices.map((device) => (
															<Badge key={device} tone="info">
																{device}
															</Badge>
														))
													: '–'}
											</span>
										</td>
										<td>
											<Button
												variant="danger"
												size="sm"
												disabled={disabled}
												onClick={() => remove(item)}
											>
												<Trash2 />
												{t('integrations.remove')}
											</Button>
										</td>
									</tr>
								))}
							</Table>
						)}
					</ListContent>
				</Card>
			</div>
			<NutServerModal
				open={adding}
				onDone={() => {
					setAdding(false);
					reload();
				}}
				onClose={() => setAdding(false)}
			/>
		</>
	);
};

export default NutServers;
