import { Plus, Server, Trash2 } from 'lucide-react';
import { useAction } from '../hooks/useAction';
import { useList } from '../hooks/useList';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { confirm } from '../stores/confirm';
import { useLocale } from '../stores/locale';
import { toast } from '../stores/toast';
import type { Agent } from '../types/protocol';
import { agentType } from '../utils/agentType';
import { formatDate } from '../utils/format';
import ErrorState from './ErrorState';
import ListContent from './ListContent';
import NameCell from './NameCell';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Card from './ui/Card';
import Table from './ui/Table';

const RELOAD_ON = ['presence.changed'] as const;

const AgentTable = () => {
	const t = useT();
	const locale = useLocale();
	const { client, status } = useSocket();
	const action = useAction();
	const { items, error, reload } = useList<Agent>('agents.list', RELOAD_ON);

	const remove = async (id: string, name: string) => {
		const agreed = await confirm({
			title: t('agents.removeTitle'),
			description: t('agents.removeConfirm', { name }),
			confirmLabel: t('agents.remove'),
		});
		if (!agreed) {
			return;
		}
		action.run(async () => {
			await client.request('agents.remove', { id });
			toast(t('agents.removed', { name }));
			reload();
		});
	};

	return (
		<Card
			icon={Server}
			title={t('agents.title')}
			action={
				<Button
					size="md"
					onClick={() => {
						window.location.hash = 'pairing/agent';
					}}
				>
					<Plus />
					{t('agents.add')}
				</Button>
			}
		>
			<ErrorState message={action.error} />
			<ListContent
				items={items}
				error={error}
				onRetry={reload}
				emptyIcon={Server}
				emptyTitle={t('agents.empty')}
				emptyHint={t('agents.emptyHint')}
			>
				{(rows) => (
					<Table
						headers={[
							t('agents.type'),
							t('common.name'),
							t('agents.version'),
							t('devices.status'),
							t('devices.lastSeen'),
							t('common.actions'),
						]}
					>
						{rows.map((item) => (
							<tr key={item.id}>
								<td className="whitespace-nowrap">
									{agentType(item.os) ?? (
										<span className="text-muted-foreground">
											{t('agents.unknownType')}
										</span>
									)}
								</td>
								<td>
									<NameCell icon={Server} name={item.name} />
								</td>
								<td className="text-muted-foreground">{item.version}</td>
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
										{t('agents.remove')}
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

export default AgentTable;
