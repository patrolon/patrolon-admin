import type { ComponentProps } from 'react';

const Switch = ({
	label,
	...props
}: ComponentProps<'input'> & { label: string }) => (
	<label className="flex cursor-pointer items-center gap-2 text-sm">
		<span className="text-muted-foreground">{label}</span>
		<input
			type="checkbox"
			role="switch"
			aria-checked={Boolean(props.checked)}
			className="relative h-6 w-11 cursor-pointer appearance-none rounded-full bg-input transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:shadow before:transition-transform checked:bg-primary checked:before:translate-x-5"
			{...props}
		/>
	</label>
);

export default Switch;
