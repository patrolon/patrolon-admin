import { ChevronRight, Server, Smartphone } from 'lucide-react';
import { useEffect, useEffectEvent, useId, useState } from 'react';
import ErrorState from '../components/ErrorState';
import PageHeader from '../components/PageHeader';
import PairingCode from '../components/PairingCode';
import { useAction } from '../hooks/useAction';
import { useSocket } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { toast } from '../stores/toast';
import type { PairingCreated } from '../types/protocol';

const CHOICES = [
	{
		kind: 'device',
		icon: Smartphone,
		title: 'pairing.device',
		hint: 'pairing.deviceHint',
	},
	{
		kind: 'agent',
		icon: Server,
		title: 'pairing.agent',
		hint: 'pairing.agentChoiceHint',
	},
] as const;

const Pairing = () => {
	const t = useT();
	const id = useId();
	const { client, status } = useSocket();
	const action = useAction();
	const [pairing, setPairing] = useState<PairingCreated | null>(null);
	const disabled = action.busy || status !== 'open';

	const cancel = async () => {
		if (pairing && Date.parse(pairing.expiresAt) > Date.now()) {
			await client.request('pairing.cancel', { id: pairing.id });
		}
		setPairing(null);
	};

	const create = (kind: 'device' | 'agent') =>
		action.run(async () => {
			// Only one code on screen, so the previous one must not stay valid.
			await cancel().catch(() => setPairing(null));
			setPairing(
				await client.request<PairingCreated>('pairing.create', { kind }),
			);
		});

	// "Add agent" elsewhere links here with the kind already chosen.
	const createRequested = useEffectEvent(() => {
		if (window.location.hash === '#pairing/agent') {
			window.history.replaceState(null, '', '#pairing');
			create('agent');
		}
	});

	useEffect(() => {
		if (status === 'open') {
			createRequested();
		}
	}, [status]);

	const cancelByUser = () =>
		action.run(async () => {
			await cancel();
			toast(t('pairing.cancelled'));
		});

	return (
		<>
			<PageHeader
				title={t('pairing.title')}
				description={t('pairing.description')}
			/>
			<div className="mb-6 grid gap-3 sm:grid-cols-2">
				{CHOICES.map(({ kind, icon: Icon, title, hint }) => (
					<button
						key={kind}
						type="button"
						disabled={disabled}
						aria-label={t(title)}
						aria-describedby={`${id}-${kind}`}
						onClick={() => create(kind)}
						className="group flex items-center gap-4 rounded-xl border bg-card p-4 text-left shadow-card transition-colors hover:border-primary disabled:opacity-60 sm:p-5"
					>
						<span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
							<Icon className="size-6" />
						</span>
						<span className="min-w-0 flex-1">
							<span className="block font-semibold">{t(title)}</span>
							<span
								id={`${id}-${kind}`}
								className="block text-muted-foreground text-sm"
							>
								{t(hint)}
							</span>
						</span>
						<ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
					</button>
				))}
			</div>
			<ErrorState message={action.error} />
			{pairing && (
				<PairingCode
					key={pairing.id}
					pairing={pairing}
					busy={disabled}
					onCancel={cancelByUser}
				/>
			)}
		</>
	);
};

export default Pairing;
