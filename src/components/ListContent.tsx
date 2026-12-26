import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '../hooks/useT';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import Skeleton from './ui/Skeleton';

/** Loading, error and empty states shared by every list. */
const ListContent = <T,>({
	items,
	error,
	onRetry,
	emptyIcon,
	emptyTitle,
	emptyHint,
	children,
}: {
	items: T[] | null;
	error: string | null;
	onRetry: () => void;
	emptyIcon: LucideIcon;
	emptyTitle: string;
	emptyHint?: string;
	children: (items: T[]) => ReactNode;
}) => {
	const t = useT();

	const content = () => {
		if (!items) {
			return (
				!error && (
					<output className="grid gap-3">
						<span className="sr-only">{t('common.loading')}</span>
						<Skeleton className="h-10" />
						<Skeleton className="h-10" />
						<Skeleton className="h-10 w-2/3" />
					</output>
				)
			);
		}
		return items.length > 0 ? (
			children(items)
		) : (
			<EmptyState icon={emptyIcon} title={emptyTitle} hint={emptyHint} />
		);
	};

	return (
		<>
			<ErrorState message={error} onRetry={onRetry} />
			{content()}
		</>
	);
};

export default ListContent;
