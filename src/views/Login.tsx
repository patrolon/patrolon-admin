import { CircleAlert, Clock, KeyRound, QrCode, Send } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import AdminStatusError from '../components/AdminStatusError';
import CoreStatus from '../components/CoreStatus';
import Logo from '../components/Logo';
import Preferences from '../components/Preferences';
import RecoveryBanner from '../components/RecoveryBanner';
import UsernameHint from '../components/UsernameHint';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import Skeleton from '../components/ui/Skeleton';
import { useAction } from '../hooks/useAction';
import { useT } from '../hooks/useT';
import { loadAdminStatus, useAdminStatus } from '../stores/adminStatus';
import { startSession, useSession } from '../stores/session';
import { login } from '../utils/login';

const HIGHLIGHTS = [
	{ icon: QrCode, label: 'login.pairing' },
	{ icon: Send, label: 'login.channels' },
	{ icon: KeyRound, label: 'login.keys' },
] as const;

const Login = () => {
	const t = useT();
	const { expired } = useSession();
	const action = useAction();
	const admin = useAdminStatus();
	const [secret, setSecret] = useState('');
	const [preferToken, setPreferToken] = useState(false);
	const status = admin.phase === 'ready' ? admin.status : null;
	// Without a password only the token works; recovery allows either one.
	const useToken =
		status !== null &&
		(!status.passwordSet || (status.recovery && preferToken));

	useEffect(() => {
		loadAdminStatus();
	}, []);

	const submit = (event: FormEvent) => {
		event.preventDefault();
		action.run(async () =>
			startSession(
				await login(useToken ? { adminToken: secret } : { password: secret }),
			),
		);
	};

	const errorText = () => {
		switch (action.error) {
			case 'HTTP 401':
				return t(useToken ? 'login.wrong' : 'login.wrongPassword');
			case 'HTTP 429':
				return t('login.limited');
			default:
				return t('login.failed', { message: action.error ?? '' });
		}
	};

	return (
		<>
			{status?.recovery && <RecoveryBanner />}
			<div className="grid flex-1 lg:grid-cols-2">
				<aside className="hidden flex-col justify-center gap-10 border-r bg-radial-[at_20%_20%] from-primary/15 to-card p-12 lg:flex xl:p-20">
					<Logo className="size-16" />
					<div>
						<p className="max-w-md font-semibold text-4xl tracking-tight">
							{t('login.tagline')}
						</p>
						<p className="mt-3 max-w-md text-muted-foreground">
							{t('login.about')}
						</p>
					</div>
					<ul className="grid gap-4 text-sm">
						{HIGHLIGHTS.map(({ icon: Icon, label }) => (
							<li key={label} className="flex items-center gap-3">
								<span className="grid size-10 place-items-center rounded-lg border bg-card text-primary">
									<Icon className="size-5" />
								</span>
								{t(label)}
							</li>
						))}
					</ul>
				</aside>
				<main className="flex flex-col items-center justify-center gap-6 px-4 py-10">
					<div className="w-full max-w-sm animate-enter rounded-xl border bg-card p-6 shadow-card sm:p-8">
						<Logo className="size-10 lg:hidden" />
						<h1 className="mt-4 font-semibold text-2xl tracking-tight lg:mt-0">
							{t('login.title')}
						</h1>
						<CoreStatus className="mt-2" />
						{expired && (
							<Alert tone="warning" icon={Clock} className="mt-4">
								{t('login.expired')}
							</Alert>
						)}
						{admin.phase === 'loading' && (
							<output className="mt-6 grid gap-3">
								<span className="sr-only">{t('common.loading')}</span>
								<Skeleton className="h-10" />
								<Skeleton className="h-11" />
							</output>
						)}
						{admin.phase === 'error' && (
							<AdminStatusError message={admin.message} />
						)}
						{status && (
							<form onSubmit={submit} className="mt-6 grid gap-4">
								{!useToken && <UsernameHint />}
								<Field
									key={useToken ? 'token' : 'password'}
									label={t(useToken ? 'login.token' : 'login.password')}
									hint={useToken ? t('login.hint') : undefined}
									type="password"
									autoComplete={useToken ? 'off' : 'current-password'}
									autoFocus
									required
									value={secret}
									onChange={(event) => setSecret(event.target.value)}
								/>
								{action.error && (
									<Alert tone="danger" icon={CircleAlert}>
										{errorText()}
									</Alert>
								)}
								<Button type="submit" size="lg" disabled={action.busy}>
									{t('login.submit')}
								</Button>
								{status.passwordSet && status.recovery && (
									<Button
										variant="ghost"
										onClick={() => {
											setPreferToken(!preferToken);
											setSecret('');
										}}
									>
										{t(preferToken ? 'login.usePassword' : 'login.useToken')}
									</Button>
								)}
							</form>
						)}
					</div>
					<Preferences className="w-full max-w-sm" />
				</main>
			</div>
		</>
	);
};

export default Login;
