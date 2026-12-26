import { useT } from '../hooks/useT';
import { loadAdminStatus } from '../stores/adminStatus';
import ErrorState from './ErrorState';

const AdminStatusError = ({ message }: { message: string }) => {
	const t = useT();

	return (
		<ErrorState
			message={message === 'HTTP 429' ? t('login.limited') : message}
			onRetry={loadAdminStatus}
		/>
	);
};

export default AdminStatusError;
