import { Clock, TimerOff, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { useNow } from '../hooks/useNow';
import { useT } from '../hooks/useT';
import type { MessageKey } from '../types/app';
import type { PairingCreated, PairingQR } from '../types/protocol';
import { formatDuration } from '../utils/format';
import CopyButton from './CopyButton';
import EmptyState from './EmptyState';
import Button from './ui/Button';
import Card from './ui/Card';

const PHONE_STEPS: readonly MessageKey[] = [
	'pairing.phoneStep1',
	'pairing.phoneStep2',
	'pairing.phoneStep3',
];
const AGENT_STEPS: readonly MessageKey[] = [
	'pairing.agentStep1',
	'pairing.agentStep2',
	'pairing.agentStep3',
];

const readAddresses = (qr: string): string[] => {
	try {
		return (JSON.parse(qr) as PairingQR).addresses ?? [];
	} catch {
		return [];
	}
};

const PairingCode = ({
	pairing,
	busy,
	onCancel,
}: {
	pairing: PairingCreated;
	busy: boolean;
	onCancel: () => void;
}) => {
	const t = useT();
	const now = useNow();
	const expiresAt = Date.parse(pairing.expiresAt);
	const [lifetime] = useState(() => Math.max(1, expiresAt - Date.now()));
	const remaining = expiresAt - now;

	if (remaining <= 0) {
		return (
			<output>
				<EmptyState
					icon={TimerOff}
					title={t('pairing.expired')}
					hint={t('pairing.expiredHint')}
				/>
			</output>
		);
	}

	const addresses = pairing.qr ? readAddresses(pairing.qr) : [];
	const steps = pairing.qr ? PHONE_STEPS : AGENT_STEPS;

	return (
		<Card>
			<div className="flex flex-col gap-8 md:flex-row">
				{pairing.qr && (
					<figure className="flex shrink-0 flex-col items-center gap-3 md:w-80">
						{/* QR readers need a light background, also in dark mode. */}
						<div className="w-full max-w-80 rounded-xl border bg-white p-2">
							<QRCodeSVG
								value={pairing.qr}
								size={320}
								marginSize={2}
								title={t('pairing.qr')}
								className="h-auto w-full"
							/>
						</div>
						<figcaption className="text-center text-muted-foreground text-xs">
							{t('pairing.secret')}
						</figcaption>
					</figure>
				)}
				<div className="grid min-w-0 flex-1 content-start gap-6">
					<ol className="grid gap-3">
						{steps.map((step, index) => (
							<li key={step} className="flex gap-3 text-sm">
								<span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground text-xs">
									{index + 1}
								</span>
								<span className="pt-0.5">{t(step)}</span>
							</li>
						))}
					</ol>
					<div className="rounded-lg bg-muted p-4">
						<p className="text-muted-foreground text-xs">{t('pairing.code')}</p>
						<div className="flex items-center justify-between gap-3">
							<code className="break-all font-semibold text-3xl tracking-widest">
								{pairing.code}
							</code>
							<CopyButton value={pairing.code} label={t('pairing.copyCode')} />
						</div>
					</div>
					{addresses.length > 0 && (
						<div>
							<p className="mb-1 text-muted-foreground text-xs">
								{t('pairing.addresses')}
							</p>
							<ul className="grid gap-2">
								{addresses.map((address) => (
									<li
										key={address}
										className="flex items-center justify-between gap-2 rounded-md border py-1 pr-1 pl-3"
									>
										<code className="break-all text-sm">{address}</code>
										<CopyButton
											value={address}
											label={t('pairing.copyAddress')}
										/>
									</li>
								))}
							</ul>
						</div>
					)}
					<div className="grid gap-2">
						<p className="flex items-center gap-2 text-sm tabular-nums">
							<Clock className="size-4 text-muted-foreground" />
							{t('pairing.remaining', { time: formatDuration(remaining) })}
						</p>
						<progress
							aria-hidden="true"
							max={lifetime}
							value={remaining}
							className="h-1.5 w-full appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
						/>
					</div>
					<Button
						variant="outline"
						className="justify-self-start"
						disabled={busy}
						onClick={onCancel}
					>
						<X />
						{t('pairing.cancel')}
					</Button>
				</div>
			</div>
		</Card>
	);
};

export default PairingCode;
