import { Globe, ListPlus } from 'lucide-react';
import { useState } from 'react';
import { useList } from '../hooks/useList';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { confirm } from '../stores/confirm';
import { toast } from '../stores/toast';
import type { Domain, DomainSuggestion } from '../types/protocol';
import ErrorState from './ErrorState';
import ListContent from './ListContent';
import Button from './ui/Button';

const RELOAD_ON = ['domains.changed', 'apps.changed'] as const;

const DomainSuggestions = ({
	domains,
	onAdded,
}: {
	domains: Domain[];
	onAdded: () => void;
}) => {
	const t = useT();
	const { client, status } = useSocket();
	const { items, error, reload } = useList<DomainSuggestion>(
		'domains.suggestions',
		RELOAD_ON,
	);
	const [busy, setBusy] = useState(false);
	const [failure, setFailure] = useState<string | null>(null);
	const disabled = busy || status !== 'open';
	const open = items?.filter(
		(item) => !domains.some((domain) => domain.name === item.name),
	);

	const add = async (batch: DomainSuggestion[]) => {
		setBusy(true);
		setFailure(null);
		let added = 0;
		try {
			for (const { name } of batch) {
				await client.request('domains.save', { name });
				added += 1;
			}
			toast(t('domains.addedAll', { count: added }));
		} catch (cause) {
			setFailure(
				t('domains.addAllFailed', {
					added,
					total: batch.length,
					message: (cause as Error).message,
				}),
			);
		} finally {
			setBusy(false);
			onAdded();
		}
	};

	const addAll = async (batch: DomainSuggestion[]) => {
		const agreed = await confirm({
			title: t('domains.addAllTitle'),
			description: t('domains.addAllConfirm', { count: batch.length }),
			confirmLabel: t('domains.addAll'),
		});
		if (agreed) {
			await add(batch);
		}
	};

	return (
		<div className="grid gap-3">
			<ErrorState message={failure} />
			<ListContent
				items={open ?? null}
				error={error}
				onRetry={reload}
				emptyIcon={Globe}
				emptyTitle={t('domains.suggestionsEmpty')}
				emptyHint={t('domains.suggestionsEmptyHint')}
			>
				{(suggestions) => (
					<div className="grid gap-2">
						<Button
							variant="ghost"
							size="sm"
							className="justify-self-end"
							disabled={disabled}
							onClick={() => addAll(suggestions)}
						>
							<ListPlus />
							{t('domains.addAll')}
						</Button>
						<ul className="grid gap-2">
							{suggestions.map((item) => (
								<li
									key={item.name}
									className="flex items-center gap-3 rounded-lg border p-3"
								>
									<Globe className="size-4 shrink-0 text-muted-foreground" />
									<p className="min-w-0 flex-1 truncate font-medium text-sm">
										{item.name}
									</p>
									<Button
										variant="outline"
										size="sm"
										disabled={disabled}
										aria-label={t('domains.useLabel', { name: item.name })}
										onClick={() => add([item])}
									>
										{t('domains.use')}
									</Button>
								</li>
							))}
						</ul>
					</div>
				)}
			</ListContent>
		</div>
	);
};

export default DomainSuggestions;
