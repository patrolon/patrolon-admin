import { Send } from 'lucide-react';
import ChannelForm from '../components/ChannelForm';
import ListContent from '../components/ListContent';
import PageHeader from '../components/PageHeader';
import { CHANNELS } from '../config/channels';
import { useList } from '../hooks/useList';
import { useT } from '../hooks/useT';
import type { Channel } from '../types/protocol';

const Channels = () => {
	const t = useT();
	const { items, error, reload } = useList<Channel>('channels.list');

	return (
		<>
			<PageHeader
				title={t('channels.title')}
				description={t('channels.description')}
			/>
			<ListContent
				// Every channel type has a form, also when none is stored yet.
				items={items && CHANNELS.slice()}
				error={error}
				onRetry={reload}
				emptyIcon={Send}
				emptyTitle={t('common.empty')}
			>
				{(definitions) => (
					<div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
						{definitions.map((definition) => {
							const channel = items?.find(
								(item) => item.type === definition.type,
							);
							return (
								<ChannelForm
									// A channel saved for the first time gets fresh form state.
									key={`${definition.type}:${channel ? 'saved' : 'new'}`}
									definition={definition}
									channel={channel}
									onSaved={reload}
								/>
							);
						})}
					</div>
				)}
			</ListContent>
		</>
	);
};

export default Channels;
