import { useT } from '../hooks/useT';
import type { Domain } from '../types/protocol';
import DomainHistory from './DomainHistory';
import DomainIcon from './DomainIcon';
import Button from './ui/Button';
import Dialog from './ui/Dialog';

const RECORDS = ['a', 'aaaa', 'mx', 'ns'] as const;

const DomainDetails = ({
	domain,
	onClose,
}: {
	/** null keeps the dialog closed. */
	domain: Domain | null;
	onClose: () => void;
}) => {
	const t = useT();
	const title = domain ? t('domains.details', { name: domain.name }) : '';

	return (
		<Dialog
			open={domain !== null}
			onClose={onClose}
			label={title}
			className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto overscroll-contain rounded-xl"
		>
			{domain && (
				<div className="grid gap-5 p-5 sm:p-6">
					<div className="flex items-center gap-3">
						<DomainIcon icon={domain.icon} />
						<h2 className="min-w-0 break-words font-semibold text-base">
							{title}
						</h2>
					</div>
					{domain.certIssuer && (
						<p className="break-words text-sm">
							{t('domains.issuer')}: {domain.certIssuer}
						</p>
					)}
					<section className="grid gap-2">
						<h3 className="font-semibold text-sm">{t('domains.records')}</h3>
						<dl className="grid grid-cols-[4rem_minmax(0,1fr)] gap-2 text-sm">
							{RECORDS.map((kind) => (
								<div key={kind} className="contents">
									<dt className="text-muted-foreground">
										{kind.toUpperCase()}
									</dt>
									<dd className="break-all">
										{domain[kind]?.join(', ') || t('domains.noRecords')}
									</dd>
								</div>
							))}
						</dl>
					</section>
					<DomainHistory key={domain.id} id={domain.id} />
					<div>
						<Button variant="outline" onClick={onClose}>
							{t('domains.close')}
						</Button>
					</div>
				</div>
			)}
		</Dialog>
	);
};

export default DomainDetails;
