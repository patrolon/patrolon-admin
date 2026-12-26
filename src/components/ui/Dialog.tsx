import { type ReactNode, useEffect, useRef } from 'react';
import { cn } from '../../utils/cn';

/**
 * Native modal dialog: focus trap, Escape and top layer come from the browser,
 * without the injected styles that the content security policy would block.
 */
const Dialog = ({
	open,
	onClose,
	label,
	className,
	children,
}: {
	open: boolean;
	onClose: () => void;
	label: string;
	className?: string;
	children: ReactNode;
}) => {
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = ref.current;
		if (open && dialog && !dialog.open) {
			dialog.showModal();
		} else if (!open && dialog?.open) {
			dialog.close();
		}
	}, [open]);

	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: Escape is handled by onCancel
		<dialog
			ref={ref}
			aria-label={label}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget) {
					onClose();
				}
			}}
			className={cn(
				'border bg-card p-0 text-foreground shadow-2xl open:animate-enter',
				className,
			)}
		>
			{open && children}
		</dialog>
	);
};

export default Dialog;
