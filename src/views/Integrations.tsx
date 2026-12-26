import {
	BatteryCharging,
	CircleCheck,
	Plus,
	Server,
	Trash2,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import ErrorState from '../components/ErrorState';
import ListContent from '../components/ListContent';
import NameCell from '../components/NameCell';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Field from '../components/ui/Field';
import Table from '../components/ui/Table';
import { useAction } from '../hooks/useAction';
import { useList } from '../hooks/useList';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { confirm } from '../stores/confirm';
import { useLocale } from '../stores/locale';
import { toast } from '../stores/toast';
import type { Integration } from '../types/protocol';
import { formatDate } from '../utils/format';

const DEFAULT_PORT = '3493';
// There is no broadcast for sync results, so the list is polled.
const POLL_MS = 15_000;
// Core answers a create request only after its first poll of the server.
const CREATE_TIMEOUT_MS = 30_000;
const RELOAD_ON = ['event.created'] as const;
const TONES = { ok: 'success', error: 'danger', pending: 'warning' } as const;

const Integrations = () => {
	const t = useT();
	const locale = useLocale();
	const { client, status } = useSocket();
	const { items, error, reload } = useList<Integration>(
		'integrations.list',
		RELOAD_ON,
	);
	const action = useAction();
	const [name, setName] = useState('');
	const [host, setHost] = useState('');
	const [port, setPort] = useState(DEFAULT_PORT);
	const disabled = action.busy || status !== 'open';

	useEffect(() => {
		if (status !== 'open') {
			return;
		}
		const timer = setInterval(reload, POLL_MS);
		return () => clearInterval(timer);
	}, [status, reload]);

	const create = (event: FormEvent) => {
		event.preventDefault();
		action.run(async () => {
			await client.request(
				'integrations.create',
				{
					type: 'nut',
					name: name.trim(),
					host: host.trim(),
					port: Number(port),
				},
				CREATE_TIMEOUT_MS,
			);
			toast(t('integrations.added', { name: name.trim() }));
			setName('');
			setHost('');
			setPort(DEFAULT_PORT);
			reload();
		});
	};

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
			<PageHeader
				title={t('nav.integrations')}
				description={t('integrations.hint')}
			/>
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
				<Card icon={Plus} title={t('integrations.new')}>
					<form
						onSubmit={create}
						className="grid gap-4 sm:grid-cols-[1fr_1fr_7rem]"
					>
						<Field
							label={t('common.name')}
							required
							maxLength={100}
							value={name}
							onChange={(event) => setName(event.target.value)}
						/>
						<Field
							label={t('integrations.host')}
							required
							maxLength={253}
							placeholder="192.168.1.10"
							value={host}
							onChange={(event) => setHost(event.target.value)}
						/>
						<Field
							label={t('integrations.port')}
							type="number"
							required
							min={1}
							max={65535}
							value={port}
							onChange={(event) => setPort(event.target.value)}
						/>
						<Button
							type="submit"
							disabled={disabled}
							className="sm:justify-self-start"
						>
							<Plus />
							{t('integrations.add')}
						</Button>
					</form>
					<ErrorState message={action.error} />
				</Card>
				<Card icon={Server} title={t('integrations.title')}>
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
		</>
	);
};

export default Integrations;
