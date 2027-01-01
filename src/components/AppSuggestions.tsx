import { PlugZap, Route } from 'lucide-react';
import { useList } from '../hooks/useList';
import { useT } from '../hooks/useT';
import type { App, AppSuggestion } from '../types/protocol';
import ListContent from './ListContent';
import Button from './ui/Button';

const RELOAD_ON = ['apps.changed'] as const;

const AppSuggestions = ({
	apps,
	onUse,
}: {
	apps: App[];
	onUse: (suggestion: AppSuggestion) => void;
}) => {
	const t = useT();
	const { items, error, reload } = useList<AppSuggestion>(
		'apps.suggestions',
		RELOAD_ON,
	);
	const open = items?.filter(
		(item) =>
			!apps.some(
				(app) => app.resourceId === item.resourceId || app.url === item.url,
			),
	);

	return (
		<ListContent
			items={open ?? null}
			error={error}
			onRetry={reload}
			emptyIcon={PlugZap}
			emptyTitle={t('apps.suggestionsEmpty')}
			emptyHint={t('apps.suggestionsEmptyHint')}
		>
			{(suggestions) => (
				<ul className="grid gap-2">
					{suggestions.map((item) => (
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
							<Button
								variant="outline"
								size="sm"
								aria-label={t('apps.useLabel', { name: item.name })}
								onClick={() => onUse(item)}
							>
								{t('apps.use')}
							</Button>
						</li>
					))}
				</ul>
			)}
		</ListContent>
	);
};

export default AppSuggestions;
