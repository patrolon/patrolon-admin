import { Plus } from 'lucide-react';
import { type FormEvent, useId, useState } from 'react';
import { useAction } from '../hooks/useAction';
import { useAutoIcon } from '../hooks/useAutoIcon';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { useRemoteIcons } from '../stores/remoteIcons';
import { toast } from '../stores/toast';
import type { App, Resource } from '../types/protocol';
import { isHttpUrl, toSavable } from '../utils/apps';
import ErrorState from './ErrorState';
import IconInput from './IconInput';
import Button from './ui/Button';
import Field from './ui/Field';
import SelectField from './ui/SelectField';
import Switch from './ui/Switch';

const AppForm = ({
	initial,
	position,
	resources,
	onDone,
	onCancel,
}: {
	initial: Partial<App>;
	/** Position to save with, which may have changed while editing. */
	position: number;
	resources: Resource[];
	onDone: () => void;
	onCancel: () => void;
}) => {
	const t = useT();
	const { client, status } = useSocket();
	const action = useAction();
	const [name, setName] = useState(initial.name ?? '');
	const [url, setUrl] = useState(initial.url ?? '');
	const [description, setDescription] = useState(initial.description ?? '');
	const [version, setVersion] = useState(initial.version ?? '');
	const [resourceId, setResourceId] = useState(initial.resourceId ?? '');
	// null: nothing chosen yet, so a matching icon is filled in. "": removed.
	const [chosen, setChosen] = useState<string | null>(initial.icon || null);
	const remote = useRemoteIcons();
	const automatic = useAutoIcon(remote && chosen === null, name, url.trim());
	const icon = chosen ?? automatic;
	const [customHealth, setCustomHealth] = useState(Boolean(initial.healthUrl));
	const [healthUrl, setHealthUrl] = useState(initial.healthUrl ?? '');
	const healthHintId = useId();
	const [invalid, setInvalid] = useState(false);
	const disabled = action.busy || status !== 'open';

	const save = (event: FormEvent) => {
		event.preventDefault();
		const address = url.trim();
		const health = customHealth ? healthUrl.trim() : undefined;
		if (!isHttpUrl(address) || (health !== undefined && !isHttpUrl(health))) {
			setInvalid(true);
			return;
		}
		setInvalid(false);
		const app = toSavable({
			id: initial.id,
			name: name.trim(),
			url: address,
			healthUrl: health,
			description: description.trim() || undefined,
			version: version.trim() || undefined,
			resourceId: resourceId || undefined,
			icon: icon || undefined,
			position,
		});
		action.run(async () => {
			await client.request<App>('apps.save', app);
			toast(t('apps.saved', { name: app.name }));
			onDone();
		});
	};

	// A link to a resource that is not listed must survive saving.
	const missing =
		resourceId && !resources.some((resource) => resource.id === resourceId);

	return (
		<form onSubmit={save} className="grid gap-4">
			<div className="grid gap-4 sm:grid-cols-2">
				<Field
					label={t('common.name')}
					required
					maxLength={100}
					value={name}
					onChange={(event) => setName(event.target.value)}
				/>
				<Field
					label={t('apps.url')}
					type="url"
					required
					maxLength={2048}
					placeholder="https://app.example.com"
					value={url}
					onChange={(event) => setUrl(event.target.value)}
				/>
				<Field
					label={t('apps.descriptionField')}
					maxLength={200}
					value={description}
					onChange={(event) => setDescription(event.target.value)}
				/>
				<Field
					label={t('apps.version')}
					maxLength={50}
					value={version}
					onChange={(event) => setVersion(event.target.value)}
				/>
				<SelectField
					label={t('apps.resource')}
					hint={t(
						customHealth ? 'apps.resourceVersionHint' : 'apps.resourceHint',
					)}
					value={resourceId}
					onChange={(event) => setResourceId(event.target.value)}
				>
					<option value="">{t('apps.resourceNone')}</option>
					{missing && <option value={resourceId}>{resourceId}</option>}
					{resources.map((resource) => (
						<option key={resource.id} value={resource.id}>
							{resource.name} ({resource.kind})
						</option>
					))}
				</SelectField>
			</div>
			<div className="grid justify-items-start gap-1.5">
				<Switch
					label={t('apps.healthCustom')}
					aria-describedby={healthHintId}
					checked={customHealth}
					onChange={(event) => setCustomHealth(event.target.checked)}
				/>
				<p id={healthHintId} className="text-muted-foreground text-xs">
					{t('apps.healthHint')}
				</p>
				{customHealth && (
					<Field
						className="w-full"
						label={t('apps.healthUrl')}
						type="url"
						required
						maxLength={2048}
						placeholder="https://app.example.com/health"
						value={healthUrl}
						onChange={(event) => setHealthUrl(event.target.value)}
					/>
				)}
			</div>
			<IconInput name={name} icon={icon} onChange={setChosen} />
			{invalid && (
				<p role="alert" className="text-destructive text-sm">
					{t('apps.urlInvalid')}
				</p>
			)}
			<ErrorState message={action.error} />
			<div className="flex flex-wrap gap-2">
				<Button type="submit" disabled={disabled}>
					{!initial.id && <Plus />}
					{t(initial.id ? 'common.save' : 'apps.add')}
				</Button>
				<Button variant="outline" onClick={onCancel}>
					{t('common.cancel')}
				</Button>
			</div>
		</form>
	);
};

export default AppForm;
