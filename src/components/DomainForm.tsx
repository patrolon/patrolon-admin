import { Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useAction } from '../hooks/useAction';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { toast } from '../stores/toast';
import type { DomainDraft } from '../types/app';
import type { Domain, DomainRequest } from '../types/protocol';
import ErrorState from './ErrorState';
import Button from './ui/Button';
import Field from './ui/Field';

const DomainForm = ({
	initial,
	onDone,
	onCancel,
}: {
	initial: DomainDraft;
	onDone: () => void;
	onCancel: () => void;
}) => {
	const t = useT();
	const { client, status } = useSocket();
	const action = useAction();
	const [name, setName] = useState(initial.name ?? '');
	// Only a date entered by hand is editable; a published one is left to Core.
	const [expiresOn, setExpiresOn] = useState(
		initial.expirySource === 'manual'
			? (initial.expiresAt?.slice(0, 10) ?? '')
			: '',
	);

	const save = (event: FormEvent) => {
		event.preventDefault();
		const request: DomainRequest = {
			id: initial.id,
			name: name.trim(),
			expiresOn: expiresOn || undefined,
		};
		action.run(async () => {
			const saved = await client.request<Domain>('domains.save', request);
			toast(t('domains.savedToast', { name: saved.name }));
			onDone();
		});
	};

	return (
		<form onSubmit={save} className="grid gap-4">
			<Field
				label={t('domains.name')}
				required
				maxLength={253}
				placeholder="example.com"
				autoCapitalize="none"
				spellCheck={false}
				value={name}
				onChange={(event) => setName(event.target.value)}
			/>
			<Field
				label={t('domains.expiresOn')}
				hint={t('domains.expiresOnHint')}
				type="date"
				value={expiresOn}
				onChange={(event) => setExpiresOn(event.target.value)}
			/>
			<ErrorState message={action.error} />
			<div className="flex flex-wrap gap-2">
				<Button type="submit" disabled={action.busy || status !== 'open'}>
					{!initial.id && <Plus />}
					{t(initial.id ? 'common.save' : 'domains.add')}
				</Button>
				<Button variant="outline" onClick={onCancel}>
					{t('common.cancel')}
				</Button>
			</div>
		</form>
	);
};

export default DomainForm;
