import { ListPlus, Route } from 'lucide-react';
import { useId } from 'react';
import { useT } from '../hooks/useT';
import type { DomainGroup } from '../types/app';
import type { AppSuggestion } from '../types/protocol';
import Badge from './ui/Badge';
import Button from './ui/Button';

const SuggestionGroup = ({
	group,
	disabled,
	onUse,
	onAddAll,
}: {
	group: DomainGroup;
	disabled: boolean;
	onUse: (suggestion: AppSuggestion) => void;
	onAddAll: (suggestions: AppSuggestion[]) => void;
}) => {
	const t = useT();
	const id = useId();
	const domain = group.domain || t('apps.otherDomain');

	return (
		<section aria-labelledby={id} className="grid gap-2">
			<header className="flex flex-wrap items-center gap-2">
				<h3 id={id} className="min-w-0 flex-1 break-all font-semibold text-sm">
					{domain}
				</h3>
				<Button
					variant="ghost"
					size="sm"
					disabled={disabled}
					aria-label={t('apps.addAllLabel', { domain })}
					onClick={() => onAddAll(group.items)}
				>
					<ListPlus />
					{t('apps.addAll')}
				</Button>
			</header>
			<ul className="grid gap-2">
				{group.items.map((item) => (
					<li
						key={item.resourceId}
						className="flex items-center gap-3 rounded-lg border p-3"
					>
						<Route className="size-4 shrink-0 text-muted-foreground" />
						<div className="min-w-0 flex-1">
							<p className="truncate font-medium text-sm">{item.name}</p>
							<p className="truncate text-muted-foreground text-xs">
								{item.url}
							</p>
						</div>
						{(item.status === 'down' || item.status === 'degraded') && (
							<Badge tone={item.status === 'down' ? 'danger' : 'warning'}>
								{t(`apps.${item.status}`)}
							</Badge>
						)}
						<Button
							variant="outline"
							size="sm"
							disabled={disabled}
							aria-label={t('apps.useLabel', { name: item.name })}
							onClick={() => onUse(item)}
						>
							{t('apps.use')}
						</Button>
					</li>
				))}
			</ul>
		</section>
	);
};

export default SuggestionGroup;
