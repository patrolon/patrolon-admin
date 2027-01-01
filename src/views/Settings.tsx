import { Image, LockKeyhole } from 'lucide-react';
import AdminStatusError from '../components/AdminStatusError';
import PageHeader from '../components/PageHeader';
import PasswordForm from '../components/PasswordForm';
import Card from '../components/ui/Card';
import Switch from '../components/ui/Switch';
import { useT } from '../hooks/useT';
import { useAdminStatus } from '../stores/adminStatus';
import { setRemoteIcons, useRemoteIcons } from '../stores/remoteIcons';
import { useSession } from '../stores/session';
import { toast } from '../stores/toast';

const Settings = () => {
	const t = useT();
	const { session } = useSession();
	const admin = useAdminStatus();
	const remoteIcons = useRemoteIcons();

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
			<Card icon={Image} title={t('icons.setting')} className="mt-6">
				<div className="grid justify-items-start gap-3">
					<Switch
						label={t('icons.settingSwitch')}
						checked={remoteIcons}
						onChange={(event) => setRemoteIcons(event.target.checked)}
					/>
					<p className="max-w-2xl text-muted-foreground text-sm">
						{t('icons.privacy')}
					</p>
				</div>
			</Card>
		</>
	);
};

export default Settings;
