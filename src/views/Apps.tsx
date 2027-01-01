import { LayoutGrid, PlugZap, Plus } from 'lucide-react';
import { useState } from 'react';
import AppGrid from '../components/AppGrid';
import AppModal from '../components/AppModal';
import AppSuggestions from '../components/AppSuggestions';
import ErrorState from '../components/ErrorState';
import IconFinder from '../components/IconFinder';
import ListContent from '../components/ListContent';
import PageHeader from '../components/PageHeader';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useAction } from '../hooks/useAction';
import { useList } from '../hooks/useList';
import { useLoad } from '../hooks/useLoad';
import { useReorder } from '../hooks/useReorder';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { confirm } from '../stores/confirm';
import { useRemoteIcons } from '../stores/remoteIcons';
import { toast } from '../stores/toast';
import type { AppDraft, SocketClient } from '../types/app';
import type { App, AppsResponse, Resource } from '../types/protocol';
import { isIcon, nextPosition } from '../utils/apps';

// Status and uptime follow the linked resources.
const RELOAD_ON = ['apps.changed', 'event.created'] as const;
const LINKABLE = ['route', 'check', 'container'];

const loadApps = (client: SocketClient) =>
	client.request<AppsResponse>('apps.list', {});

const Apps = () => {
	const t = useT();
	const { client, status } = useSocket();
	const catalog = useLoad(loadApps, RELOAD_ON);
	const { data, error, reload } = catalog;
	const { apps, move, ...reorder } = useReorder(catalog);
	const resources = useList<Resource>('resources.list');
	const action = useAction();
	const remoteIcons = useRemoteIcons();
	const [draft, setDraft] = useState<AppDraft | null>(null);
	const disabled = action.busy || reorder.busy || status !== 'open';
	const editing = draft?.app.id
		? apps?.find((app) => app.id === draft.app.id)
		: undefined;

	const open = (app: Partial<App>) => setDraft({ key: 0, app });

	const done = () => {
		setDraft(null);
		reload();
	};

	const remove = async (app: App) => {
		const agreed = await confirm({
			title: t('apps.removeTitle'),
			description: t('apps.removeConfirm', { name: app.name }),
			confirmLabel: t('apps.remove'),
		});
		if (!agreed) {
			return;
		}
		action.run(async () => {
			await client.request('apps.remove', { id: app.id });
			toast(t('apps.removed', { name: app.name }));
			reload();
		});
	};

	return (
		<>
			<PageHeader title={t('apps.title')} description={t('apps.description')} />
			<div className="grid grid-cols-1 gap-6">
				<Card
					icon={LayoutGrid}
					title={t('apps.saved.title')}
					action={
						<div className="flex flex-wrap items-start gap-2">
							{remoteIcons && apps?.some((app) => !isIcon(app.icon)) && (
								<IconFinder apps={apps} onDone={reload} />
							)}
							<Button onClick={() => open({})}>
								<Plus />
								{t('apps.add')}
							</Button>
						</div>
					}
				>
					<ErrorState message={reorder.error ?? action.error} />
					<ListContent
						items={apps}
						error={error}
						onRetry={reload}
						emptyIcon={LayoutGrid}
						emptyTitle={t('apps.empty')}
						emptyHint={t('apps.emptyHint')}
					>
						{(items) => (
							<AppGrid
								apps={items}
								disabled={disabled}
								onMove={move}
								onEdit={open}
								onRemove={remove}
							/>
						)}
					</ListContent>
				</Card>
				{data && (
					<Card icon={PlugZap} title={t('apps.suggestions')}>
						{data.traefikConnected ? (
							<AppSuggestions
								apps={apps ?? []}
								onAdded={reload}
								onUse={({ resourceId, name, url }) =>
									open({ resourceId, name, url })
								}
							/>
						) : (
							<Alert tone="info" icon={PlugZap}>
								<p>{t('apps.traefikOff')}</p>
								<a href="#pairing" className="font-medium underline">
									{t('apps.toPairing')}
								</a>
							</Alert>
						)}
					</Card>
				)}
			</div>
			<AppModal
				draft={draft}
				position={editing?.position ?? nextPosition(apps ?? [])}
				resources={(resources.items ?? []).filter((resource) =>
					LINKABLE.includes(resource.kind),
				)}
				resourcesError={resources.error}
				onDone={done}
				onClose={() => setDraft(null)}
			/>
		</>
	);
};

export default Apps;
