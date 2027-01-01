import { isIcon } from '../utils/apps';

const AppIcon = ({ name, icon }: { name: string; icon?: string }) => (
	<span
		aria-hidden="true"
		className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary/10 font-semibold text-lg text-primary"
	>
		{isIcon(icon) ? (
			<img src={icon} alt="" className="size-full object-contain" />
		) : (
			(Array.from(name.trim())[0] ?? '?').toLocaleUpperCase()
		)}
	</span>
);

export default AppIcon;
