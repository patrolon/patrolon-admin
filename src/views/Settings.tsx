import { LockKeyhole } from 'lucide-react';
import AdminStatusError from '../components/AdminStatusError';
import PageHeader from '../components/PageHeader';
import PasswordForm from '../components/PasswordForm';
import Card from '../components/ui/Card';
import { useT } from '../hooks/useT';
import { useAdminStatus } from '../stores/adminStatus';
import { useSession } from '../stores/session';
import { toast } from '../stores/toast';

const Settings = () => {
	const t = useT();
	const { session } = useSession();
	const admin = useAdminStatus();

	return (
		<>
			<PageHeader
				title={t('nav.settings')}
				description={t('settings.description')}
			/>
			{admin.phase === 'error' && <AdminStatusError message={admin.message} />}
			{session && admin.phase === 'ready' && (
				<Card icon={LockKeyhole} title={t('password.change')}>
					<PasswordForm
						accessToken={session.accessToken}
						// The token opens the way only while recovery is on.
						requireCurrent={!(admin.status.recovery && session.viaToken)}
						submitLabel={t('password.change')}
						onSaved={() => toast(t('password.saved'))}
					/>
				</Card>
			)}
		</>
	);
};

export default Settings;
