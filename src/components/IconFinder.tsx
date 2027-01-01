import { ImageDown } from 'lucide-react';
import { useState } from 'react';
import { useAction } from '../hooks/useAction';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { toast } from '../stores/toast';
import type { IconMatch } from '../types/icons';
import type { App } from '../types/protocol';
import { isIcon, toSavable } from '../utils/apps';
import { fetchIcon, loadIndex, matchIcon } from '../utils/selfhst';
import AppIcon from './AppIcon';
import ErrorState from './ErrorState';
import IconAttribution from './IconAttribution';
import Button from './ui/Button';
import Dialog from './ui/Dialog';

/** Finds icons for the apps without one and saves them after a confirmation. */
const IconFinder = ({ apps, onDone }: { apps: App[]; onDone: () => void }) => {
	const t = useT();
	const { client, status } = useSocket();
	const action = useAction();
	const [matches, setMatches] = useState<IconMatch[] | null>(null);
	const disabled = action.busy || status !== 'open';

	const find = () =>
		action.run(async () => {
			const entries = await loadIndex();
			const found: IconMatch[] = [];
			for (const app of apps) {
				const slug = !isIcon(app.icon) && matchIcon(entries, app.name, app.url);
				if (slug && app.id) {
					const data = await fetchIcon(slug).catch(() => null);
					if (data) {
						found.push({ id: app.id, name: app.name, slug, data });
					}
				}
			}
			if (found.length === 0) {
				toast(t('icons.noneFound'));
				return;
			}
			setMatches(found);
		});

	const save = () =>
		action.run(async () => {
			try {
				for (const match of matches ?? []) {
					// The current entry: one that got an icon meanwhile keeps it.
					const app = apps.find((item) => item.id === match.id);
					if (app && !isIcon(app.icon)) {
						await client.request(
							'apps.save',
							toSavable({ ...app, icon: match.data }),
						);
					}
				}
				toast(t('icons.saved'));
				setMatches(null);
			} finally {
				onDone();
			}
		});

	return (
		<div>
			<Button variant="ghost" size="sm" disabled={disabled} onClick={find}>
				<ImageDown />
				{t('icons.find')}
			</Button>
			{!matches && <ErrorState message={action.error} />}
			<Dialog
				open={matches !== null}
				onClose={() => setMatches(null)}
				label={t('icons.find')}
				className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-xl p-5"
			>
				<div className="grid gap-4">
					<h2 className="font-semibold">{t('icons.confirm')}</h2>
					<ul className="grid max-h-[50dvh] gap-2 overflow-y-auto">
						{matches?.map((match) => (
							<li key={match.id} className="flex items-center gap-3">
								<AppIcon name={match.name} icon={match.data} />
								<span className="min-w-0 flex-1 truncate font-medium text-sm">
									{match.name}
								</span>
								<span className="text-muted-foreground text-xs">
									{match.slug}
								</span>
							</li>
						))}
					</ul>
					<IconAttribution />
					<ErrorState message={action.error} />
					<div className="flex justify-end gap-2">
						<Button variant="outline" onClick={() => setMatches(null)}>
							{t('common.cancel')}
						</Button>
						<Button disabled={disabled} onClick={save}>
							{t('common.save')}
						</Button>
					</div>
				</div>
			</Dialog>
		</div>
	);
};

export default IconFinder;
