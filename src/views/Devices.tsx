import { Radio, Smartphone } from 'lucide-react';
import DeviceTable from '../components/DeviceTable';
import PageHeader from '../components/PageHeader';
import PresenceTable from '../components/PresenceTable';
import StatCard from '../components/StatCard';
import { useList } from '../hooks/useList';
import { useT } from '../hooks/useT';
import type { Device, Presence } from '../types/protocol';

const RELOAD_ON = ['presence.changed'] as const;

const Devices = () => {
	const t = useT();
	const connections = useList<Presence>('presence.list', RELOAD_ON);
	// Agents are listed with the integrations.
	const presence = {
		...connections,
		items: connections.items?.filter((item) => item.kind !== 'agent') ?? null,
	};
	const devices = useList<Device>('devices.list', RELOAD_ON);
	const online = (items: { online: boolean }[] | null) =>
		items?.filter((item) => item.online).length ?? null;

	return (
		<>
			<PageHeader
				title={t('nav.devices')}
				description={t('devices.description')}
			/>
			<div className="mb-6 grid gap-3 sm:grid-cols-2">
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
			</div>
			<div className="grid grid-cols-1 gap-6">
				<PresenceTable list={presence} />
				<DeviceTable list={devices} />
			</div>
		</>
	);
};

export default Devices;
