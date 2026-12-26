import { LogOut } from 'lucide-react';
import Logo from '../components/Logo';
import PasswordForm from '../components/PasswordForm';
import Preferences from '../components/Preferences';
import Button from '../components/ui/Button';
import { useT } from '../hooks/useT';
import { markPasswordSet } from '../stores/adminStatus';
import { toast } from '../stores/toast';
import { logout } from '../utils/logout';

/** Shown after signing in while no password exists; it cannot be skipped. */
const PasswordSetup = ({ accessToken }: { accessToken: string }) => {
	const t = useT();

	return (
		<main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10">
			<div className="w-full max-w-sm animate-enter rounded-xl border bg-card p-6 shadow-card sm:p-8">
				<Logo className="size-10" />
				<h1 className="mt-4 font-semibold text-2xl tracking-tight">
					{t('password.setupTitle')}
				</h1>
				<p className="mt-2 mb-6 text-muted-foreground text-sm">
					{t('password.setupAbout')}
				</p>
				<PasswordForm
					accessToken={accessToken}
					requireCurrent={false}
					submitLabel={t('password.set')}
					onSaved={() => {
						toast(t('password.saved'));
						markPasswordSet();
					}}
				/>
			</div>
			<Preferences className="w-full max-w-sm" />
			<Button variant="ghost" onClick={() => logout(accessToken)}>
				<LogOut />
				{t('app.logout')}
			</Button>
		</main>
	);
};

export default PasswordSetup;
