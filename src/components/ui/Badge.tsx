import { cva } from 'class-variance-authority';
import type { ReactNode } from 'react';
import type { Tone } from '../../types/app';
import { cn } from '../../utils/cn';

const variants = cva(
	'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 font-medium text-xs',
	{
		variants: {
			tone: {
				success: 'bg-primary/10 text-primary',
				warning: 'bg-warning/10 text-warning',
				danger: 'bg-destructive/10 text-destructive',
				info: 'bg-info/10 text-info',
				neutral: 'bg-muted text-muted-foreground',
			},
		},
	},
);

const Badge = ({
	tone = 'neutral',
	className,
	children,
}: {
	tone?: Tone;
	className?: string;
	children: ReactNode;
}) => <span className={cn(variants({ tone }), className)}>{children}</span>;

export default Badge;
