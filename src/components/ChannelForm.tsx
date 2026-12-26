import { Bell, Send, Smartphone, TriangleAlert, Webhook } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useAction } from '../hooks/useAction';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { toast } from '../stores/toast';
import type { ChannelDefinition } from '../types/app';
import type { Channel } from '../types/protocol';
import {
	isPublicNtfy,
	STORED,
	toFormValues,
	toSettings,
} from '../utils/channel';
import ErrorState from './ErrorState';
import Alert from './ui/Alert';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Card from './ui/Card';
import Field from './ui/Field';
import Switch from './ui/Switch';

const ICONS = {
	ntfy: Bell,
	webhook: Webhook,
	telegram: Send,
	native: Smartphone,
};

const ChannelForm = ({
	definition,
	channel,
	onSaved,
}: {
	definition: ChannelDefinition;
	channel: Channel | undefined;
	onSaved: () => void;
}) => {
	const t = useT();
	const { client, status } = useSocket();
	const action = useAction();
	const [enabled, setEnabled] = useState(channel?.enabled ?? false);
	const [values, setValues] = useState(() => toFormValues(definition, channel));
	const [cleared, setCleared] = useState<string[]>([]);
	const [dirty, setDirty] = useState(false);
	const disabled = action.busy || status !== 'open';

	const save = (event: FormEvent) => {
		event.preventDefault();
		action.run(async () => {
			const settings = toSettings(definition, channel, values, cleared);
			await client.request('channels.set', {
				type: definition.type,
				enabled,
				settings,
			});
			// Secrets do not stay in the form after saving.
			setValues((current) => ({
				...current,
				...Object.fromEntries(
					definition.fields
						.filter((field) => field.secret)
						.map((field) => [field.key, '']),
				),
			}));
			setCleared([]);
			setDirty(false);
			toast(t('channels.saved'));
			onSaved();
		});
	};

	const toggleClear = (key: string) => {
		setCleared((current) =>
			current.includes(key)
				? current.filter((item) => item !== key)
				: [...current, key],
		);
		setValues((current) => ({ ...current, [key]: '' }));
		setDirty(true);
	};

	const test = () => {
		action.run(async () => {
			await client.request('channels.test', { type: definition.type });
			toast(t('channels.testSent'));
		});
	};

	return (
		<Card
			icon={ICONS[definition.type]}
			title={definition.title}
			description={t(`channels.${definition.type}Hint`)}
			action={
				<Badge tone={channel?.enabled ? 'success' : 'neutral'}>
					{t(channel?.enabled ? 'channels.on' : 'channels.off')}
				</Badge>
			}
		>
			<form
				onSubmit={save}
				aria-label={definition.title}
				className="grid gap-4"
			>
				<Switch
					label={t('channels.enabled')}
					checked={enabled}
					onChange={(event) => {
						setEnabled(event.target.checked);
						setDirty(true);
					}}
				/>
				{definition.fields.map((field) => {
					const stored =
						channel?.settings[field.key] === STORED ||
						(field.secret === true && Boolean(channel?.settings[field.key]));
					const clearing = cleared.includes(field.key);
					let placeholder = field.placeholder;
					if (stored) {
						placeholder = t(
							clearing ? 'channels.secretCleared' : 'channels.secretKept',
						);
					}
					return (
						<Field
							key={field.key}
							label={t(field.label)}
							type={field.secret ? 'password' : 'text'}
							autoComplete={field.secret ? 'new-password' : 'off'}
							required={enabled && field.required && !stored}
							placeholder={placeholder}
							disabled={clearing}
							value={values[field.key] ?? ''}
							onChange={(event) => {
								setValues({ ...values, [field.key]: event.target.value });
								setDirty(true);
							}}
							action={
								field.clearable &&
								stored && (
									<Button
										variant="outline"
										onClick={() => toggleClear(field.key)}
									>
										{t(clearing ? 'channels.undo' : 'channels.clear')}
									</Button>
								)
							}
						/>
					);
				})}
				{definition.type === 'ntfy' && isPublicNtfy(values.url ?? '') && (
					<Alert tone="warning" icon={TriangleAlert}>
						{t('channels.ntfyPublic')}
					</Alert>
				)}
				<ErrorState message={action.error} />
				<div className="flex flex-wrap items-center gap-2">
					<Button type="submit" disabled={disabled}>
						{t('common.save')}
					</Button>
					<Button
						variant="outline"
						disabled={disabled || dirty || !channel}
						onClick={test}
					>
						<Send />
						{t('channels.test')}
					</Button>
					{(dirty || !channel) && (
						<span className="text-muted-foreground text-xs">
							{t('channels.testHint')}
						</span>
					)}
				</div>
			</form>
		</Card>
	);
};

export default ChannelForm;
