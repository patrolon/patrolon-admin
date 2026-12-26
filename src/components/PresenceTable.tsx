import { Radio, Server, Smartphone, UserCog } from 'lucide-react';
import { useT } from '../hooks/useT';
import { useLocale } from '../stores/locale';
import type { ListState } from '../types/app';
import type { Presence } from '../types/protocol';
import { formatDate } from '../utils/format';
import ListContent from './ListContent';
import NameCell from './NameCell';
import Badge from './ui/Badge';
import Card from './ui/Card';
import Table from './ui/Table';

const ICONS = { device: Smartphone, agent: Server, admin: UserCog };
const TONES = { device: 'success', agent: 'info', admin: 'neutral' } as const;

const PresenceTable = ({ list }: { list: ListState<Presence> }) => {
	const t = useT();
	const locale = useLocale();

	return (
		<Card icon={Radio} title={t('presence.title')}>
			<ListContent
				items={list.items?.filter((item) => item.online) ?? null}
				error={list.error}
				onRetry={list.reload}
				emptyIcon={Radio}
				emptyTitle={t('presence.empty')}
			>
				{(items) => (
					<Table
						headers={[
							t('common.name'),
							t('presence.kind'),
							t('presence.ip'),
							t('presence.since'),
						]}
					>
						{items.map((item) => (
							<tr key={`${item.kind}:${item.id}:${item.connectedAt}`}>
								<td>
									<NameCell icon={ICONS[item.kind]} name={item.name} />
								</td>
								<td>
									<Badge tone={TONES[item.kind]}>
										{[t(`presence.${item.kind}`), item.platform, item.version]
											.filter(Boolean)
											.join(' · ')}
									</Badge>
								</td>
								<td className="font-mono text-xs">{item.ip}</td>
								<td className="whitespace-nowrap text-muted-foreground">
									{formatDate(item.connectedAt, locale)}
								</td>
							</tr>
						))}
					</Table>
				)}
			</ListContent>
		</Card>
	);
};

export default PresenceTable;
