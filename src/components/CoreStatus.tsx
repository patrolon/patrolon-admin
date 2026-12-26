import { useCoreInfo } from '../hooks/useCoreInfo';
import { useT } from '../hooks/useT';
import { cn } from '../utils/cn';

const DOTS = {
	loading: 'bg-muted-foreground animate-pulse',
	ready: 'bg-primary',
	error: 'bg-destructive',
};

const CoreStatus = ({ className }: { className?: string }) => {
	const t = useT();
	const state = useCoreInfo();

	const text = () => {
		switch (state.status) {
			case 'loading':
				return t('core.checking');
			case 'ready':
				return t('core.ready', {
					version: state.info.version,
					api: state.info.apiVersion,
				});
			default:
				return t('core.unreachable', { message: state.message });
		}
	};

	return (
		<output
			className={cn(
				'flex items-center gap-2 text-muted-foreground text-xs',
				className,
			)}
		>
			<span
				className={cn('size-2 shrink-0 rounded-full', DOTS[state.status])}
			/>
			{text()}
		</output>
	);
};

export default CoreStatus;
