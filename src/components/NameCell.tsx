import type { LucideIcon } from 'lucide-react';

const NameCell = ({ icon: Icon, name }: { icon: LucideIcon; name: string }) => (
	<span className="flex items-center gap-3 font-medium">
		<span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
			<Icon className="size-4" />
		</span>
		<span className="max-w-64 truncate" title={name}>
			{name}
		</span>
	</span>
);

export default NameCell;
