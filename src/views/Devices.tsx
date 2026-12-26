import { Radio, Server, Smartphone } from 'lucide-react';
import DeviceTable from '../components/DeviceTable';
import PageHeader from '../components/PageHeader';
import PresenceTable from '../components/PresenceTable';
import StatCard from '../components/StatCard';
import { useList } from '../hooks/useList';
import { useT } from '../hooks/useT';
import type { Agent, Device, Presence } from '../types/protocol';

const RELOAD_ON = ['presence.changed'] as const;

const Devices = () => {
	const t = useT();
	const presence = useList<Presence>('presence.list', RELOAD_ON);
	const devices = useList<Device>('devices.list', RELOAD_ON);
	const agents = useList<Agent>('agents.list', RELOAD_ON);
	const online = (items: { online: boolean }[] | null) =>
		items?.filter((item) => item.online).length ?? null;

	return (
		<>
			<PageHeader
				title={t('nav.devices')}
				description={t('devices.description')}
			/>
			<div className="mb-6 grid gap-3 sm:grid-cols-3">
				<StatCard
					icon={Radio}
					label={t('presence.title')}
					value={online(presence.items)}
				/>
				<StatCard
					icon={Smartphone}
					label={t('devices.onlinePhones')}
					value={online(devices.items)}
					total={devices.items?.length}
				/>
				<StatCard
					icon={Server}
					label={t('devices.onlineAgents')}
					value={online(agents.items)}
					total={agents.items?.length}
				/>
			</div>
			<div className="grid grid-cols-1 gap-6">
				<PresenceTable list={presence} />
				<DeviceTable kind="devices" list={devices} />
				<DeviceTable kind="agents" list={agents} />
			</div>
		</>
	);
};

export default Devices;
