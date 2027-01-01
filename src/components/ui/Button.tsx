import { cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import type { ButtonSize, ButtonVariant } from '../../types/app';
import { cn } from '../../utils/cn';

const variants = cva(
	'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium text-sm transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
	{
		variants: {
			variant: {
				default: 'bg-primary text-primary-foreground hover:bg-primary/90',
				outline: 'border border-input bg-card hover:bg-muted',
				ghost: 'text-muted-foreground hover:bg-muted hover:text-foreground',
				danger: 'text-destructive hover:bg-destructive/10',
				destructive:
					'bg-destructive text-destructive-foreground hover:bg-destructive/90',
			},
			size: {
				default: 'h-10 px-4',
				sm: 'h-8 px-3',
				md: 'h-9 px-3',
				lg: 'h-11 px-5 text-base',
				icon: 'size-9',
			},
		},
		defaultVariants: { variant: 'default', size: 'default' },
	},
);

const Button = ({
	variant,
	size,
	className,
	type = 'button',
	...props
}: ComponentProps<'button'> & {
	variant?: ButtonVariant;
	size?: ButtonSize;
}) => (
	<button
		type={type}
		className={cn(variants({ variant, size }), className)}
		{...props}
	/>
);

export default Button;
