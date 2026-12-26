import { useEffect } from 'react';
import { useT } from '../hooks/useT';
import { loadAdminStatus, useAdminStatus } from '../stores/adminStatus';
import { endSession } from '../stores/session';
import type { AdminSession } from '../types/app';
import PasswordSetup from '../views/PasswordSetup';
import AdminStatusError from './AdminStatusError';
import InsecureWarning from './InsecureWarning';
import RecoveryBanner from './RecoveryBanner';
import Shell from './Shell';
import Skeleton from './ui/Skeleton';

/** Keeps the pages closed until a password exists. */
const Gate = ({ session }: { session: AdminSession }) => {
	const t = useT();
	const admin = useAdminStatus();

	useEffect(() => {
		loadAdminStatus();
		const expiry = setTimeout(
			() => endSession(true),
			Date.parse(session.expiresAt) - Date.now(),
		);
		return () => clearTimeout(expiry);
	}, [session]);

	if (admin.phase === 'ready' && admin.status.passwordSet) {
		return <Shell session={session} recovery={admin.status.recovery} />;
	}

	const content = () => {
		switch (admin.phase) {
			case 'ready':
				return <PasswordSetup accessToken={session.accessToken} />;
			case 'error':
				return (
					<main className="mx-auto w-full max-w-sm p-6">
						<AdminStatusError message={admin.message} />
					</main>
				);
			default:
				return (
					<output className="mx-auto grid w-full max-w-sm gap-3 p-6">
						<span className="sr-only">{t('common.loading')}</span>
						<Skeleton className="h-10" />
						<Skeleton className="h-10" />
					</output>
				);
		}
	};

	return (
		<div className="flex min-h-dvh flex-col">
			<InsecureWarning protocol={window.location.protocol} />
			{admin.phase === 'ready' && admin.status.recovery && <RecoveryBanner />}
			{content()}
		</div>
	);
};

export default Gate;
