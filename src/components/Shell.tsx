import { Menu, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useHashRoute } from '../hooks/useHashRoute';
import { SocketContext } from '../hooks/useSocket';
import { useT } from '../hooks/useT';
import { endSession } from '../stores/session';
import type { AdminSession, SocketClient, SocketStatus } from '../types/app';
import { fetchInfo } from '../utils/fetchInfo';
import { logout } from '../utils/logout';
import { createSocketClient } from '../utils/socketClient';
import ApiKeys from '../views/ApiKeys';
import Apps from '../views/Apps';
import Channels from '../views/Channels';
import Devices from '../views/Devices';
import Domains from '../views/Domains';
import Integrations from '../views/Integrations';
import Pairing from '../views/Pairing';
import Settings from '../views/Settings';
import ConfirmHost from './ConfirmHost';
import InsecureWarning from './InsecureWarning';
import Logo from './Logo';
import RecoveryBanner from './RecoveryBanner';
import SidebarContent from './SidebarContent';
import Alert from './ui/Alert';
import Button from './ui/Button';
import Dialog from './ui/Dialog';

const VIEWS = {
	pairing: Pairing,
	apps: Apps,
	domains: Domains,
	devices: Devices,
	integrations: Integrations,
	channels: Channels,
	apikeys: ApiKeys,
	settings: Settings,
};

const MAX_REJECTED_HANDSHAKES = 3;

const Shell = ({
	session,
	recovery,
}: {
	session: AdminSession;
	recovery: boolean;
}) => {
	const t = useT();
	const current = useHashRoute();
	const [client, setClient] = useState<SocketClient | null>(null);
	const [status, setStatus] = useState<SocketStatus>('connecting');
	const [menuOpen, setMenuOpen] = useState(false);
	const View = VIEWS[current];

	useEffect(() => {
		const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws';
		const next = createSocketClient({
			url: `${scheme}://${window.location.host}/api/v1/stream`,
			token: session.accessToken,
			onStatus: setStatus,
			onHandshakeFailure: (failures) => {
				if (failures < MAX_REJECTED_HANDSHAKES) {
					return;
				}
				// Browsers hide the status code. A reachable Core that keeps
				// refusing the socket no longer accepts the token.
				fetchInfo(AbortSignal.timeout(5000))
					.then(() => endSession(true))
					.catch(() => undefined);
			},
		});
		setClient(next);
		return () => next.close();
	}, [session]);

	const sidebar = {
		current,
		status,
		onLogout: () => logout(session.accessToken),
	};

	return (
		<div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
			<aside className="sticky top-0 hidden h-dvh border-r bg-card lg:block">
				<SidebarContent {...sidebar} />
			</aside>
			<div className="min-w-0">
				<InsecureWarning protocol={window.location.protocol} />
				{recovery && <RecoveryBanner />}
				<header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-card px-3 py-2 lg:hidden">
					<Button
						variant="ghost"
						size="icon"
						aria-label={t('app.openMenu')}
						onClick={() => setMenuOpen(true)}
					>
						<Menu />
					</Button>
					<Logo className="size-6" />
					<span className="font-semibold">Patrolon</span>
				</header>
				<main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-10">
					{status !== 'open' && (
						<Alert tone="warning" icon={WifiOff} className="mb-4">
							{t(`socket.${status}`)}
						</Alert>
					)}
					{client && (
						<SocketContext value={{ client, status }}>
							<View />
						</SocketContext>
					)}
				</main>
			</div>
			<Dialog
				open={menuOpen}
				onClose={() => setMenuOpen(false)}
				label={t('app.menu')}
				className="m-0 h-dvh max-h-dvh w-72 max-w-[85vw] border-y-0 border-l-0"
			>
				<SidebarContent {...sidebar} onNavigate={() => setMenuOpen(false)} />
			</Dialog>
			<ConfirmHost />
		</div>
	);
};

export default Shell;
