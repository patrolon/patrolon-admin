import { ShieldAlert } from 'lucide-react';
import { useT } from '../hooks/useT';

const InsecureWarning = ({ protocol }: { protocol: string }) => {
	const t = useT();

	if (protocol !== 'http:') {
		return null;
	}

	return (
		<p
			role="alert"
			className="flex items-center justify-center gap-2 border-warning/30 border-b bg-warning/10 px-4 py-2 text-warning text-xs"
		>
			<ShieldAlert className="size-4 shrink-0" />
			{t('insecure.warning')}
		</p>
	);
};

export default InsecureWarning;
