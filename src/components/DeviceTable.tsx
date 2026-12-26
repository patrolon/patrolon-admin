import { Server, Smartphone, Trash2 } from 'lucide-react';
import { useAction } from '../hooks/useAction';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { confirm } from '../stores/confirm';
import { useLocale } from '../stores/locale';
import { toast } from '../stores/toast';
import type { ListState } from '../types/app';
import type { Agent, Device } from '../types/protocol';
import { formatDate } from '../utils/format';
import ErrorState from './ErrorState';
import ListContent from './ListContent';
import NameCell from './NameCell';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Card from './ui/Card';
import Table from './ui/Table';

const DeviceTable = ({
	kind,
	list,
}: {
	kind: 'devices' | 'agents';
	list: ListState<Device> | ListState<Agent>;
}) => {
	const t = useT();
	const locale = useLocale();
	const { client, status } = useSocket();
	const action = useAction();
	const isDevices = kind === 'devices';
	const Icon = isDevices ? Smartphone : Server;
	const verb = t(isDevices ? 'devices.revoke' : 'agents.remove');

	const remove = async (id: string, name: string) => {
		const agreed = await confirm({
			title: t(isDevices ? 'devices.revokeTitle' : 'agents.removeTitle'),
			description: isDevices
				? t('devices.revokeConfirm', { name })
				: t('agents.removeConfirm', { name }),
			confirmLabel: verb,
		});
		if (!agreed) {
			return;
		}
		action.run(async () => {
			await client.request(isDevices ? 'devices.revoke' : 'agents.remove', {
				id,
			});
			toast(t(isDevices ? 'devices.revoked' : 'agents.removed', { name }));
			list.reload();
		});
	};

	return (
		<Card icon={Icon} title={t(isDevices ? 'devices.title' : 'agents.title')}>
			<ErrorState message={action.error} />
			<ListContent<Device | Agent>
				items={list.items}
				error={list.error}
				onRetry={list.reload}
				emptyIcon={Icon}
				emptyTitle={t(isDevices ? 'devices.empty' : 'agents.empty')}
				emptyHint={t('devices.emptyHint')}
			>
				{(items) => (
					<Table
						headers={[
							t('common.name'),
							t(isDevices ? 'devices.platform' : 'agents.version'),
							t('devices.status'),
							t('devices.lastSeen'),
							t('common.actions'),
						]}
					>
						{items.map((item) => (
							<tr key={item.id}>
								<td>
									<NameCell icon={Icon} name={item.name} />
								</td>
								<td className="text-muted-foreground">
									{'platform' in item ? item.platform : item.version}
								</td>
								<td>
									<Badge tone={item.online ? 'success' : 'neutral'}>
										<span className="size-1.5 rounded-full bg-current" />
										{t(item.online ? 'devices.online' : 'devices.offline')}
									</Badge>
								</td>
								<td className="whitespace-nowrap text-muted-foreground">
									{item.lastSeen
										? formatDate(item.lastSeen, locale)
										: t('common.never')}
								</td>
								<td>
									<Button
										variant="danger"
										size="sm"
										disabled={action.busy || status !== 'open'}
										onClick={() => remove(item.id, item.name)}
									>
										<Trash2 />
										{verb}
									</Button>
								</td>
							</tr>
						))}
					</Table>
				)}
			</ListContent>
		</Card>
	);
};

export default DeviceTable;
