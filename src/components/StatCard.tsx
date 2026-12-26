import type { LucideIcon } from 'lucide-react';
import { cn } from '../utils/cn';

const StatCard = ({
	icon: Icon,
	label,
	value,
	total,
	className,
}: {
	icon: LucideIcon;
	label: string;
	/** Null while the list is loading. */
	value: number | null;
	total?: number;
	className?: string;
}) => (
	<div className="animate-enter rounded-xl border bg-card p-4 shadow-card sm:p-5">
		<div className="flex items-center justify-between gap-2 text-muted-foreground text-sm">
			{label}
			<Icon className={cn('size-5 text-primary', className)} />
		</div>
		<p className="mt-2 font-semibold text-3xl tabular-nums">
			{value ?? '–'}
			{value !== null && total !== undefined && (
				<span className="font-normal text-muted-foreground text-lg">
					{' '}
					/ {total}
				</span>
			)}
		</p>
	</div>
);

export default StatCard;
