import { cva } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Tone } from '../../types/app';
import { cn } from '../../utils/cn';

const variants = cva('flex items-start gap-3 rounded-lg border p-3 text-sm', {
	variants: {
		tone: {
			success: 'border-primary/30 bg-primary/10',
			warning: 'border-warning/30 bg-warning/10',
			danger: 'border-destructive/30 bg-destructive/10',
			info: 'border-info/30 bg-info/10',
			neutral: 'bg-muted',
		},
	},
});

const ICON_TONES = {
	success: 'text-primary',
	warning: 'text-warning',
	danger: 'text-destructive',
	info: 'text-info',
	neutral: 'text-muted-foreground',
};

const Alert = ({
	tone = 'neutral',
	icon: Icon,
	className,
	children,
}: {
	tone?: Tone;
	icon: LucideIcon;
	className?: string;
	children: ReactNode;
}) => (
	<div role="alert" className={cn(variants({ tone }), className)}>
		<Icon className={cn('mt-0.5 size-4 shrink-0', ICON_TONES[tone])} />
		<div className="min-w-0 flex-1">{children}</div>
	</div>
);

export default Alert;
