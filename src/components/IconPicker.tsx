import { useState } from 'react';
import { useIconIndex } from '../hooks/useIconIndex';
import { useT } from '../hooks/useT';
import { iconUrl, searchIcons } from '../utils/selfhst';
import IconAttribution from './IconAttribution';
import Field from './ui/Field';

const IconPicker = ({ onPick }: { onPick: (slug: string) => void }) => {
	const t = useT();
	const [query, setQuery] = useState('');
	const { entries, failed } = useIconIndex(true);
	const results = searchIcons(entries ?? [], query);

	return (
		<div className="grid gap-3 rounded-lg border p-3">
			<Field
				label={t('icons.search')}
				type="search"
				value={query}
				onChange={(event) => setQuery(event.target.value)}
				// Enter must not submit the surrounding app form.
				onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
			/>
			{failed && (
				<p role="alert" className="text-destructive text-sm">
					{t('icons.failed')}
				</p>
			)}
			{query && entries && results.length === 0 && (
				<p className="text-muted-foreground text-sm">{t('icons.none')}</p>
			)}
			{results.length > 0 && (
				<ul className="grid max-h-64 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-6">
					{results.map((entry) => (
						<li key={entry.slug}>
							<button
								type="button"
								title={entry.name}
								onClick={() => onPick(entry.slug)}
								className="grid w-full justify-items-center gap-1 rounded-md border p-2 hover:border-primary"
							>
								<img
									src={iconUrl(entry.slug)}
									alt=""
									loading="lazy"
									referrerPolicy="no-referrer"
									className="size-8 object-contain"
								/>
								<span className="w-full truncate text-xs">{entry.name}</span>
							</button>
						</li>
					))}
				</ul>
			)}
			<IconAttribution />
		</div>
	);
};

export default IconPicker;
