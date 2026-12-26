import { CircleAlert, RotateCw } from 'lucide-react';
import { useT } from '../hooks/useT';
import Alert from './ui/Alert';
import Button from './ui/Button';

const ErrorState = ({
	message,
	onRetry,
}: {
	message: string | null;
	onRetry?: () => void;
}) => {
	const t = useT();

	if (!message) {
		return null;
	}

	return (
		<Alert tone="danger" icon={CircleAlert} className="my-3">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<span className="break-words">{t('common.error', { message })}</span>
				{onRetry && (
					<Button variant="outline" size="sm" onClick={onRetry}>
						<RotateCw />
						{t('common.retry')}
					</Button>
				)}
			</div>
		</Alert>
	);
};

export default ErrorState;
