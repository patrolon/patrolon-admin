import { KeyRound, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import CopyButton from '../components/CopyButton';
import ErrorState from '../components/ErrorState';
import ListContent from '../components/ListContent';
import NameCell from '../components/NameCell';
import PageHeader from '../components/PageHeader';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Field from '../components/ui/Field';
import Table from '../components/ui/Table';
import { useAction } from '../hooks/useAction';
import { useList } from '../hooks/useList';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { confirm } from '../stores/confirm';
import { useLocale } from '../stores/locale';
import { toast } from '../stores/toast';
import type { APIKey } from '../types/protocol';
import { formatDate } from '../utils/format';

const ApiKeys = () => {
	const t = useT();
	const locale = useLocale();
	const { client, status } = useSocket();
	const { items, error, reload } = useList<APIKey>('apikeys.list');
	const action = useAction();
	const [name, setName] = useState('');
	const [created, setCreated] = useState<APIKey | null>(null);
	const disabled = action.busy || status !== 'open';

	const create = (event: FormEvent) => {
		event.preventDefault();
		action.run(async () => {
			setCreated(
				await client.request<APIKey>('apikeys.create', { name: name.trim() }),
			);
			toast(t('apikeys.added'));
			setName('');
			reload();
		});
	};

	const revoke = async (key: APIKey) => {
		const agreed = await confirm({
			title: t('apikeys.revokeTitle'),
			description: t('apikeys.revokeConfirm', { name: key.name }),
			confirmLabel: t('apikeys.revoke'),
		});
		if (!agreed) {
			return;
		}
		action.run(async () => {
			await client.request('apikeys.revoke', { id: key.id });
			toast(t('apikeys.revoked', { name: key.name }));
			if (created?.id === key.id) {
				setCreated(null);
			}
			reload();
		});
	};

	return (
		<>
			<PageHeader
				title={t('apikeys.title')}
				description={t('apikeys.description')}
			/>
			<div className="grid grid-cols-1 gap-6">
				<Card icon={Plus} title={t('apikeys.new')}>
					<form onSubmit={create} className="flex flex-wrap items-end gap-3">
						<Field
							label={t('common.name')}
							required
							maxLength={100}
							value={name}
							onChange={(event) => setName(event.target.value)}
							className="min-w-56 flex-1"
						/>
						<Button type="submit" disabled={disabled}>
							<Plus />
							{t('apikeys.create')}
						</Button>
					</form>
					{created?.key && (
						<div className="mt-5 animate-enter rounded-lg border border-primary/40 bg-primary/10 p-4">
							<p className="font-medium text-sm">{t('apikeys.once')}</p>
							<div className="my-3 flex items-center gap-2 rounded-md border bg-card py-1 pr-1 pl-3">
								<code className="min-w-0 flex-1 break-all text-sm">
									{created.key}
								</code>
								<CopyButton value={created.key} label={t('apikeys.copy')} />
							</div>
							<Button
								variant="outline"
								size="sm"
								onClick={() => setCreated(null)}
							>
								{t('apikeys.done')}
							</Button>
						</div>
					)}
					<ErrorState message={action.error} />
				</Card>
				<Card icon={KeyRound} title={t('apikeys.title')}>
					<ListContent
						items={items}
						error={error}
						onRetry={reload}
						emptyIcon={KeyRound}
						emptyTitle={t('apikeys.empty')}
						emptyHint={t('apikeys.emptyHint')}
					>
						{(keys) => (
							<Table
								headers={[
									t('common.name'),
									t('apikeys.created'),
									t('apikeys.lastUsed'),
									t('common.actions'),
								]}
							>
								{keys.map((key) => (
									<tr key={key.id}>
										<td>
											<NameCell icon={KeyRound} name={key.name} />
										</td>
										<td className="whitespace-nowrap text-muted-foreground">
											{formatDate(key.createdAt, locale)}
										</td>
										<td className="whitespace-nowrap text-muted-foreground">
											{key.lastUsedAt
												? formatDate(key.lastUsedAt, locale)
												: t('common.never')}
										</td>
										<td>
											<Button
												variant="danger"
												size="sm"
												disabled={disabled}
												onClick={() => revoke(key)}
											>
												<Trash2 />
												{t('apikeys.revoke')}
											</Button>
										</td>
									</tr>
								))}
							</Table>
						)}
					</ListContent>
				</Card>
			</div>
		</>
	);
};

export default ApiKeys;
