import { useT } from '../hooks/useT';
import type { DomainDraft } from '../types/app';
import DomainForm from './DomainForm';
import Dialog from './ui/Dialog';

const DomainModal = ({
	draft,
	onDone,
	onClose,
}: {
	/** null keeps the dialog closed. */
	draft: DomainDraft | null;
	onDone: () => void;
	onClose: () => void;
}) => {
	const t = useT();
	const title = draft?.id
		? t('domains.edit', { name: draft.name ?? '' })
		: t('domains.new');

	return (
		<Dialog
			open={draft !== null}
			onClose={onClose}
			label={title}
			className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-xl"
		>
			{draft && (
				<div className="grid gap-4 p-5 sm:p-6">
					<h2 className="break-words font-semibold text-base">{title}</h2>
					<DomainForm initial={draft} onDone={onDone} onCancel={onClose} />
				</div>
			)}
		</Dialog>
	);
};

export default DomainModal;
