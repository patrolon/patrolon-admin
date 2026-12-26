import { CircleCheck, X } from 'lucide-react';
import { useT } from '../hooks/useT';
import { dismissToast, useToasts } from '../stores/toast';

const Toaster = () => {
	const t = useT();
	const toasts = useToasts();

	return (
		<div
			aria-live="polite"
			className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2"
		>
			{toasts.map((item) => (
				<div
					key={item.id}
					className="pointer-events-auto flex w-full max-w-sm animate-enter items-center gap-3 rounded-lg border bg-card p-3 text-sm shadow-2xl"
				>
					<CircleCheck className="size-5 shrink-0 text-primary" />
					<span className="flex-1">{item.message}</span>
					<button
						type="button"
						aria-label={t('common.dismiss')}
						onClick={() => dismissToast(item.id)}
						className="rounded p-1 text-muted-foreground hover:text-foreground"
					>
						<X className="size-4" />
					</button>
				</div>
			))}
		</div>
	);
};

export default Toaster;
