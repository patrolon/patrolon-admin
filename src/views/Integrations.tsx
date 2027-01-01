import AgentTable from '../components/AgentTable';
import NutServers from '../components/NutServers';
import PageHeader from '../components/PageHeader';
import { useT } from '../hooks/useT';

const Integrations = () => {
	const t = useT();

	return (
		<>
			<PageHeader
				title={t('nav.integrations')}
				description={t('integrations.description')}
			/>
			<div className="mb-6">
				<AgentTable />
			</div>
			<NutServers />
		</>
	);
};

export default Integrations;
