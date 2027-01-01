import { type ComponentProps, useId } from 'react';

const SelectField = ({
	label,
	hint,
	...props
}: ComponentProps<'select'> & { label: string; hint?: string }) => {
	const id = useId();

	return (
		<div className="grid content-start gap-1.5">
			<label htmlFor={id} className="font-medium text-sm">
				{label}
			</label>
			<select
				id={id}
				aria-describedby={hint ? `${id}-hint` : undefined}
				className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm"
				{...props}
			/>
			{hint && (
				<p id={`${id}-hint`} className="text-muted-foreground text-xs">
					{hint}
				</p>
			)}
		</div>
	);
};

export default SelectField;
