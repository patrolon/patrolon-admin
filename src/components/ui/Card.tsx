import type { LucideIcon } from 'lucide-react';
import { type ReactNode, useId } from 'react';
import { cn } from '../../utils/cn';

const Card = ({
	title,
	description,
	icon: Icon,
	action,
	className,
	children,
}: {
	title?: string;
	description?: string;
	icon?: LucideIcon;
	action?: ReactNode;
	className?: string;
	children: ReactNode;
}) => {
	const id = useId();

	return (
		<section
			aria-labelledby={title ? id : undefined}
			className={cn(
				'animate-enter rounded-xl border bg-card p-5 shadow-card sm:p-6',
				className,
			)}
		>
			{title && (
				<header
					className={cn(
						'mb-5 flex flex-wrap gap-3',
						description ? 'items-start' : 'items-center',
					)}
				>
					{Icon && (
						<span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
							<Icon className="size-5" />
						</span>
					)}
					<div className="min-w-0 flex-1">
						<h2 id={id} className="font-semibold text-base leading-6">
							{title}
						</h2>
						{description && (
							<p className="text-muted-foreground text-sm">{description}</p>
						)}
					</div>
					{action}
				</header>
			)}
			{children}
		</section>
	);
};

export default Card;
