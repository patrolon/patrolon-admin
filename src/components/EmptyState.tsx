import type { LucideIcon } from 'lucide-react';

const EmptyState = ({
	icon: Icon,
	title,
	hint,
}: {
	icon: LucideIcon;
	title: string;
	hint?: string;
}) => (
	<div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-10 text-center">
		<span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
			<Icon className="size-6" />
		</span>
		<p className="font-medium text-sm">{title}</p>
		{hint && <p className="max-w-sm text-muted-foreground text-sm">{hint}</p>}
	</div>
);

export default EmptyState;
