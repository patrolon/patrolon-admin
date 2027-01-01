import {
	Globe,
	KeyRound,
	LayoutGrid,
	LogOut,
	type LucideIcon,
	MonitorSmartphone,
	PlugZap,
	QrCode,
	Send,
	Settings,
} from 'lucide-react';
import { ROUTES } from '../config/routes';
import { useT } from '../hooks/useT';
import type { RouteId, SocketStatus } from '../types/app';
import { cn } from '../utils/cn';
import CoreStatus from './CoreStatus';
import Logo from './Logo';
import Preferences from './Preferences';
import Button from './ui/Button';

const ICONS: Record<RouteId, LucideIcon> = {
	pairing: QrCode,
	apps: LayoutGrid,
	domains: Globe,
	devices: MonitorSmartphone,
	integrations: PlugZap,
	channels: Send,
	apikeys: KeyRound,
	settings: Settings,
};

const DOTS: Record<SocketStatus, string> = {
	open: 'bg-primary',
	connecting: 'bg-warning animate-pulse',
	closed: 'bg-destructive',
};

const SidebarContent = ({
	current,
	status,
	onNavigate,
	onLogout,
}: {
	current: RouteId;
	status: SocketStatus;
	onNavigate?: () => void;
	onLogout: () => void;
}) => {
	const t = useT();

	return (
		<div className="flex h-full flex-col gap-6 overflow-y-auto p-4">
			<div className="flex items-center gap-3 px-2 pt-1">
				<Logo />
				<div>
					<p className="font-semibold leading-5">Patrolon</p>
					<p className="flex items-center gap-1.5 text-muted-foreground text-xs">
						<span className={cn('size-1.5 rounded-full', DOTS[status])} />
						{t(`status.${status}`)}
					</p>
				</div>
			</div>
			<nav aria-label={t('app.menu')} className="grid gap-1">
				{ROUTES.map((route) => {
					const Icon = ICONS[route.id];
					return (
						<a
							key={route.id}
							href={`#${route.id}`}
							onClick={onNavigate}
							aria-current={route.id === current ? 'page' : undefined}
							className="flex items-center gap-3 rounded-md px-3 py-2.5 font-medium text-muted-foreground text-sm transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
						>
							<Icon className="size-4.5" />
							{t(route.label)}
						</a>
					);
				})}
			</nav>
			<div className="mt-auto grid gap-3 border-t pt-4">
				<CoreStatus className="px-2" />
				<Preferences />
				<Button variant="ghost" className="justify-start" onClick={onLogout}>
					<LogOut />
					{t('app.logout')}
				</Button>
			</div>
		</div>
	);
};

export default SidebarContent;
