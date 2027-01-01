import { Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { useNow } from '../hooks/useNow';
import { useT } from '../hooks/useT';
import { useLocale } from '../stores/locale';
import type { Domain } from '../types/protocol';
import { formatDate, formatDay } from '../utils/format';
import DomainExpiry from './DomainExpiry';
import DomainIcon from './DomainIcon';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Table from './ui/Table';

const TONES = {
	healthy: 'success',
	degraded: 'warning',
	down: 'danger',
	unknown: 'neutral',
} as const;

const DomainTable = ({
	domains,
	disabled,
	onShow,
	onRefresh,
	onEdit,
	onRemove,
}: {
	domains: Domain[];
	disabled: boolean;
	onShow: (domain: Domain) => void;
	onRefresh: (domain: Domain) => void;
	onEdit: (domain: Domain) => void;
	onRemove: (domain: Domain) => void;
}) => {
	const t = useT();
	const locale = useLocale();
	const now = useNow(60_000);

	return (
		<Table
			headers={[
				t('common.name'),
				t('domains.status'),
				t('domains.expiry'),
				t('domains.registrar'),
				t('domains.certificate'),
				t('domains.checked'),
				t('domains.problem'),
				t('common.actions'),
			]}
		>
			{domains.map((domain) => (
				<tr key={domain.id}>
					<td>
						<div className="flex items-center gap-3">
							<DomainIcon icon={domain.icon} />
							<button
								type="button"
								className="max-w-64 truncate font-medium underline-offset-4 hover:underline"
								title={domain.name}
								aria-label={t('domains.details', { name: domain.name })}
								onClick={() => onShow(domain)}
							>
								{domain.name}
							</button>
						</div>
					</td>
					<td>
						<Badge tone={TONES[domain.status]}>
							{t(`apps.${domain.status}`)}
						</Badge>
					</td>
					<td className="whitespace-nowrap">
						<DomainExpiry domain={domain} now={now} />
					</td>
					<td className="text-muted-foreground">{domain.registrar ?? '-'}</td>
					<td className="whitespace-nowrap text-muted-foreground">
						{domain.certExpiresAt
							? formatDay(domain.certExpiresAt, locale)
							: '-'}
					</td>
					<td className="whitespace-nowrap text-muted-foreground">
						{domain.checkedAt
							? formatDate(domain.checkedAt, locale)
							: t('common.never')}
					</td>
					<td>
						<p className="max-w-64 break-words text-destructive text-xs">
							{domain.problem}
						</p>
					</td>
					<td>
						<div className="flex gap-1">
							<Button
								variant="ghost"
								size="icon"
								disabled={disabled}
								aria-label={t('domains.refresh', { name: domain.name })}
								title={t('domains.refresh', { name: domain.name })}
								onClick={() => onRefresh(domain)}
							>
								<RefreshCw />
							</Button>
							<Button
								variant="ghost"
								size="icon"
								aria-label={t('domains.edit.action', { name: domain.name })}
								title={t('domains.edit.action', { name: domain.name })}
								onClick={() => onEdit(domain)}
							>
								<Pencil />
							</Button>
							<Button
								variant="danger"
								size="icon"
								disabled={disabled}
								aria-label={t('domains.remove', { name: domain.name })}
								title={t('domains.remove', { name: domain.name })}
								onClick={() => onRemove(domain)}
							>
								<Trash2 />
							</Button>
						</div>
					</td>
				</tr>
			))}
		</Table>
	);
};

export default DomainTable;
