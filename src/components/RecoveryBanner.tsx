import { LifeBuoy } from 'lucide-react';
import { useT } from '../hooks/useT';

const RecoveryBanner = () => {
	const t = useT();

	return (
		<p
			role="alert"
			className="flex items-center justify-center gap-2 border-destructive/30 border-b bg-destructive/10 px-4 py-2 text-destructive text-xs"
		>
			<LifeBuoy className="size-4 shrink-0" />
			{t('recovery.warning')}
		</p>
	);
};

export default RecoveryBanner;
