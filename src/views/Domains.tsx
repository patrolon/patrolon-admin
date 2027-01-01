import { Globe, Lightbulb, Plus } from 'lucide-react';
import { useState } from 'react';
import DomainDetails from '../components/DomainDetails';
import DomainModal from '../components/DomainModal';
import DomainSuggestions from '../components/DomainSuggestions';
import DomainTable from '../components/DomainTable';
import ErrorState from '../components/ErrorState';
import ListContent from '../components/ListContent';
import PageHeader from '../components/PageHeader';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useAction } from '../hooks/useAction';
import { useList } from '../hooks/useList';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { confirm } from '../stores/confirm';
import { toast } from '../stores/toast';
import type { DomainDraft } from '../types/app';
import type { Domain } from '../types/protocol';

const RELOAD_ON = ['domains.changed'] as const;

const Domains = () => {
	const t = useT();
	const { client, status } = useSocket();
	const { items, error, reload } = useList<Domain>('domains.list', RELOAD_ON);
	const action = useAction();
	const [draft, setDraft] = useState<DomainDraft | null>(null);
	const [shownId, setShownId] = useState<string | null>(null);
	// Looked up by id, so that the dialog follows the reloaded list.
	const shown = items?.find((domain) => domain.id === shownId) ?? null;

	const refresh = (domain: Domain) =>
		action.run(async () => {
			await client.request('domains.refresh', { id: domain.id });
			toast(t('domains.refreshed', { name: domain.name }));
			reload();
		});

	const remove = async (domain: Domain) => {
		const agreed = await confirm({
			title: t('domains.removeTitle'),
			description: t('domains.removeConfirm', { name: domain.name }),
			confirmLabel: t('domains.removeAction'),
		});
		if (!agreed) {
			return;
		}
		action.run(async () => {
			await client.request('domains.remove', { id: domain.id });
			toast(t('domains.removed', { name: domain.name }));
			reload();
		});
	};

	return (
		<>
			<PageHeader
				title={t('domains.title')}
				description={t('domains.description')}
			/>
			<div className="grid grid-cols-1 gap-6">
				<Card
					icon={Globe}
					title={t('domains.saved.title')}
					action={
						<Button size="md" onClick={() => setDraft({})}>
							<Plus />
							{t('domains.add')}
						</Button>
					}
				>
					<ErrorState message={action.error} />
					<ListContent
						items={items}
						error={error}
						onRetry={reload}
						emptyIcon={Globe}
						emptyTitle={t('domains.empty')}
						emptyHint={t('domains.emptyHint')}
					>
						{(domains) => (
							<DomainTable
								domains={domains}
								disabled={action.busy || status !== 'open'}
								onShow={(domain) => setShownId(domain.id)}
								onRefresh={refresh}
								onEdit={setDraft}
								onRemove={remove}
							/>
						)}
					</ListContent>
				</Card>
				<Card icon={Lightbulb} title={t('domains.suggestions')}>
					<DomainSuggestions domains={items ?? []} onAdded={reload} />
				</Card>
			</div>
			<DomainModal
				draft={draft}
				onDone={() => {
					setDraft(null);
					reload();
				}}
				onClose={() => setDraft(null)}
			/>
			<DomainDetails domain={shown} onClose={() => setShownId(null)} />
		</>
	);
};

export default Domains;
