import { Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useAction } from '../hooks/useAction';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { toast } from '../stores/toast';
import ErrorState from './ErrorState';
import Button from './ui/Button';
import Dialog from './ui/Dialog';
import Field from './ui/Field';

const DEFAULT_PORT = '3493';
// Core answers a create request only after its first poll of the server.
const CREATE_TIMEOUT_MS = 30_000;

// Mounted with the dialog, so every opening starts with an empty form.
const NutServerForm = ({
	onDone,
	onCancel,
}: {
	onDone: () => void;
	onCancel: () => void;
}) => {
	const t = useT();
	const { client, status } = useSocket();
	const action = useAction();
	const [name, setName] = useState('');
	const [host, setHost] = useState('');
	const [port, setPort] = useState(DEFAULT_PORT);

	const create = (event: FormEvent) => {
		event.preventDefault();
		action.run(async () => {
			await client.request(
				'integrations.create',
				{
					type: 'nut',
					name: name.trim(),
					host: host.trim(),
					port: Number(port),
				},
				CREATE_TIMEOUT_MS,
			);
			toast(t('integrations.added', { name: name.trim() }));
			onDone();
		});
	};

	return (
		<form onSubmit={create} className="grid gap-4">
			<Field
				label={t('common.name')}
				required
				maxLength={100}
				value={name}
				onChange={(event) => setName(event.target.value)}
			/>
			<Field
				label={t('integrations.host')}
				required
				maxLength={253}
				placeholder="192.168.1.10"
				value={host}
				onChange={(event) => setHost(event.target.value)}
			/>
			<Field
				label={t('integrations.port')}
				type="number"
				required
				min={1}
				max={65535}
				value={port}
				onChange={(event) => setPort(event.target.value)}
			/>
			<ErrorState message={action.error} />
			<div className="flex flex-wrap gap-2">
				<Button type="submit" disabled={action.busy || status !== 'open'}>
					<Plus />
					{t('integrations.submit')}
				</Button>
				<Button variant="outline" onClick={onCancel}>
					{t('common.cancel')}
				</Button>
			</div>
		</form>
	);
};

const NutServerModal = ({
	open,
	onDone,
	onClose,
}: {
	open: boolean;
	onDone: () => void;
	onClose: () => void;
}) => {
	const t = useT();

	return (
		<Dialog
			open={open}
			onClose={onClose}
			label={t('integrations.new')}
			className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-xl"
		>
			{open && (
				<div className="grid gap-4 p-5 sm:p-6">
					<h2 className="font-semibold text-base">{t('integrations.new')}</h2>
					<p className="text-muted-foreground text-sm">
						{t('integrations.hint')}
					</p>
					<NutServerForm onDone={onDone} onCancel={onClose} />
				</div>
			)}
		</Dialog>
	);
};

export default NutServerModal;
