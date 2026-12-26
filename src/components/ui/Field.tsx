import { type ComponentProps, type ReactNode, useId } from 'react';
import { cn } from '../../utils/cn';

const Field = ({
	label,
	hint,
	action,
	className,
	inputClassName,
	...props
}: ComponentProps<'input'> & {
	label: string;
	hint?: string;
	action?: ReactNode;
	inputClassName?: string;
}) => {
	const id = useId();

	return (
		<div className={cn('grid content-start gap-1.5', className)}>
			<label htmlFor={id} className="font-medium text-sm">
				{label}
			</label>
			<div className="flex gap-2">
				<input
					id={id}
					aria-describedby={hint ? `${id}-hint` : undefined}
					className={cn(
						'h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground disabled:opacity-60',
						inputClassName,
					)}
					{...props}
				/>
				{action}
			</div>
			{hint && (
				<p id={`${id}-hint`} className="text-muted-foreground text-xs">
					{hint}
				</p>
			)}
		</div>
	);
};

export default Field;
