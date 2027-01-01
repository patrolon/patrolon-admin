import { Smartphone, Trash2 } from 'lucide-react';
import { useAction } from '../hooks/useAction';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { confirm } from '../stores/confirm';
import { useLocale } from '../stores/locale';
import { toast } from '../stores/toast';
import type { ListState } from '../types/app';
import type { Device } from '../types/protocol';
import { formatDate } from '../utils/format';
import ErrorState from './ErrorState';
import ListContent from './ListContent';
import NameCell from './NameCell';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Card from './ui/Card';
import Table from './ui/Table';

const DeviceTable = ({ list }: { list: ListState<Device> }) => {
	const t = useT();
	const locale = useLocale();
	const { client, status } = useSocket();
	const action = useAction();

	const remove = async (id: string, name: string) => {
		const agreed = await confirm({
			title: t('devices.revokeTitle'),
			description: t('devices.revokeConfirm', { name }),
			confirmLabel: t('devices.revoke'),
		});
		if (!agreed) {
			return;
		}
		action.run(async () => {
			await client.request('devices.revoke', { id });
			toast(t('devices.revoked', { name }));
			list.reload();
		});
	};

	return (
		<Card icon={Smartphone} title={t('devices.title')}>
			<ErrorState message={action.error} />
			<ListContent
				items={list.items}
				error={list.error}
				onRetry={list.reload}
				emptyIcon={Smartphone}
				emptyTitle={t('devices.empty')}
				emptyHint={t('devices.emptyHint')}
			>
				{(items) => (
					<Table
						headers={[
							t('common.name'),
							t('devices.platform'),
							t('devices.status'),
							t('devices.lastSeen'),
							t('common.actions'),
						]}
					>
						{items.map((item) => (
							<tr key={item.id}>
								<td>
									<NameCell icon={Smartphone} name={item.name} />
								</td>
								<td className="text-muted-foreground">{item.platform}</td>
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
										{t('devices.revoke')}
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
