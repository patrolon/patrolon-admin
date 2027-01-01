import { useT } from '../hooks/useT';
import type { AppDraft } from '../types/app';
import type { Resource } from '../types/protocol';
import AppForm from './AppForm';
import ErrorState from './ErrorState';
import Dialog from './ui/Dialog';

const AppModal = ({
	draft,
	position,
	resources,
	resourcesError,
	onDone,
	onClose,
}: {
	/** null keeps the dialog closed. */
	draft: AppDraft | null;
	position: number;
	resources: Resource[];
	resourcesError: string | null;
	onDone: () => void;
	onClose: () => void;
}) => {
	const t = useT();
	const title = draft?.app.id
		? t('apps.edit', { name: draft.app.name ?? '' })
		: t('apps.new');

	return (
		<Dialog
			open={draft !== null}
			onClose={onClose}
			label={title}
			className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto overscroll-contain rounded-xl"
		>
			{draft && (
				<div className="grid gap-4 p-5 sm:p-6">
					<h2 className="break-words font-semibold text-base">{title}</h2>
					<ErrorState message={resourcesError} />
					<AppForm
						key={draft.key}
						initial={draft.app}
						position={position}
						resources={resources}
						onDone={onDone}
						onCancel={onClose}
					/>
				</div>
			)}
		</Dialog>
	);
};

export default AppModal;
