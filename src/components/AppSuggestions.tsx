import { PlugZap } from 'lucide-react';
import { useState } from 'react';
import { useBulkAdd } from '../hooks/useBulkAdd';
import { useList } from '../hooks/useList';
import { useT } from '../hooks/useT';
import type { App, AppSuggestion } from '../types/protocol';
import { groupByDomain } from '../utils/domains';
import ErrorState from './ErrorState';
import ListContent from './ListContent';
import SuggestionGroup from './SuggestionGroup';
import Button from './ui/Button';
import Field from './ui/Field';

const RELOAD_ON = ['apps.changed'] as const;

const AppSuggestions = ({
	apps,
	onUse,
	onAdded,
}: {
	apps: App[];
	onUse: (suggestion: AppSuggestion) => void;
	onAdded: () => void;
}) => {
	const t = useT();
	const { items, error, reload } = useList<AppSuggestion>(
		'apps.suggestions',
		RELOAD_ON,
	);
	const bulk = useBulkAdd(apps, onAdded);
	// null: every domain.
	const [domain, setDomain] = useState<string | null>(null);
	const [query, setQuery] = useState('');
	const open = items?.filter(
		(item) =>
			!apps.some(
				(app) => app.resourceId === item.resourceId || app.url === item.url,
			),
	);

	const groups = groupByDomain(open ?? []);
	// A chosen domain disappears once all of it has been added.
	const selected = groups.some((group) => group.domain === domain)
		? domain
		: null;
	const needle = query.trim().toLowerCase();
	const shown = groups
		.filter((group) => selected === null || group.domain === selected)
		.map((group) => ({
			...group,
			items: group.items.filter((item) =>
				`${item.name}\n${item.url}`.toLowerCase().includes(needle),
			),
		}))
		.filter((group) => group.items.length > 0);
	const filters = [
		{ value: null, label: t('apps.allDomains'), count: open?.length ?? 0 },
		...groups.map((group) => ({
			value: group.domain,
			label: group.domain || t('apps.otherDomain'),
			count: group.items.length,
		})),
	];

	return (
		<div className="grid gap-4">
			<ErrorState message={bulk.error} />
			<ListContent
				items={open ?? null}
				error={error}
				onRetry={reload}
				emptyIcon={PlugZap}
				emptyTitle={t('apps.suggestionsEmpty')}
				emptyHint={t('apps.suggestionsEmptyHint')}
			>
				{() => (
					<div className="grid gap-4">
						<fieldset
							aria-label={t('apps.domainFilter')}
							className="flex flex-wrap gap-2"
						>
							{filters.map((filter) => (
								<Button
									key={filter.value ?? '*'}
									variant={selected === filter.value ? 'default' : 'outline'}
									size="sm"
									aria-pressed={selected === filter.value}
									onClick={() => setDomain(filter.value)}
								>
									{filter.label} ({filter.count})
								</Button>
							))}
						</fieldset>
						<Field
							label={t('apps.search')}
							type="search"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
						/>
						{shown.length === 0 && (
							<output className="text-muted-foreground text-sm">
								{t('apps.searchEmpty')}
							</output>
						)}
						{shown.map((group) => (
							<SuggestionGroup
								key={group.domain}
								group={group}
								disabled={bulk.disabled}
								onUse={onUse}
								onAddAll={bulk.add}
							/>
						))}
					</div>
				)}
			</ListContent>
		</div>
	);
};

export default AppSuggestions;
