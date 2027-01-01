import { Search } from 'lucide-react';
import { useState } from 'react';
import { useT } from '../hooks/useT';
import { useRemoteIcons } from '../stores/remoteIcons';
import { ICON_TYPES, resizeIcon } from '../utils/icon';
import { fetchIcon } from '../utils/selfhst';
import AppIcon from './AppIcon';
import IconPicker from './IconPicker';
import Button from './ui/Button';
import Field from './ui/Field';

/** Upload, search or remove; a choice made here replaces the automatic one. */
const IconInput = ({
	name,
	icon,
	onChange,
}: {
	name: string;
	icon: string;
	onChange: (icon: string) => void;
}) => {
	const t = useT();
	const remote = useRemoteIcons();
	const [searching, setSearching] = useState(false);
	const [invalid, setInvalid] = useState<
		'apps.iconType' | 'apps.iconFailed' | null
	>(null);

	const take = async (load: () => Promise<string>) => {
		setInvalid(null);
		try {
			onChange(await load());
			setSearching(false);
		} catch {
			setInvalid('apps.iconFailed');
		}
	};

	return (
		<div className="grid content-start gap-3">
			<div className="flex flex-wrap items-end gap-3">
				<AppIcon name={name} icon={icon} />
				<Field
					label={t('apps.icon')}
					type="file"
					accept={ICON_TYPES.join(',')}
					className="min-w-0 flex-1"
					inputClassName="py-2"
					onChange={(event) => {
						const file = event.target.files?.[0];
						// The same file can be picked again afterwards.
						event.target.value = '';
						if (!file) {
							return;
						}
						if (ICON_TYPES.includes(file.type)) {
							take(() => resizeIcon(file));
						} else {
							setInvalid('apps.iconType');
						}
					}}
				/>
				{remote && (
					<Button
						variant="outline"
						aria-expanded={searching}
						onClick={() => setSearching(!searching)}
					>
						<Search />
						{t('icons.open')}
					</Button>
				)}
				{icon && (
					<Button variant="outline" onClick={() => onChange('')}>
						{t('apps.iconRemove')}
					</Button>
				)}
			</div>
			{remote && searching && (
				<IconPicker onPick={(slug) => take(() => fetchIcon(slug))} />
			)}
			{!remote && (
				<p className="text-muted-foreground text-xs">
					{t('icons.off')}{' '}
					<a href="#settings" className="underline">
						{t('nav.settings')}
					</a>
				</p>
			)}
			{invalid && (
				<p role="alert" className="text-destructive text-sm">
					{t(invalid)}
				</p>
			)}
		</div>
	);
};

export default IconInput;
