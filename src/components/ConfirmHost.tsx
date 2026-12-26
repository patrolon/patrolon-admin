import { TriangleAlert } from 'lucide-react';
import { useEffect } from 'react';
import { useT } from '../hooks/useT';
import { settleConfirm, useConfirmRequest } from '../stores/confirm';
import Button from './ui/Button';
import Dialog from './ui/Dialog';

const ConfirmHost = () => {
	const t = useT();
	const request = useConfirmRequest();

	// Signing out must not leave a question open for the next session.
	useEffect(() => () => settleConfirm(false), []);

	return (
		<Dialog
			open={request !== null}
			onClose={() => settleConfirm(false)}
			label={request?.title ?? ''}
			className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl"
		>
			{request && (
				<div className="p-6">
					<span className="grid size-11 place-items-center rounded-full bg-destructive/10 text-destructive">
						<TriangleAlert className="size-5" />
					</span>
					<h2 className="mt-4 font-semibold text-lg">{request.title}</h2>
					<p className="mt-1 break-words text-muted-foreground text-sm">
						{request.description}
					</p>
					<div className="mt-6 flex justify-end gap-2">
						<Button
							variant="outline"
							autoFocus
							onClick={() => settleConfirm(false)}
						>
							{t('common.cancel')}
						</Button>
						<Button variant="destructive" onClick={() => settleConfirm(true)}>
							{request.confirmLabel}
						</Button>
					</div>
				</div>
			)}
		</Dialog>
	);
};

export default ConfirmHost;
