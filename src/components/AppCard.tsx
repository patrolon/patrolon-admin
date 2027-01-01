import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import { useT } from '../hooks/useT';
import { useLocale } from '../stores/locale';
import type { App } from '../types/protocol';
import { isHttpUrl } from '../utils/apps';
import { cn } from '../utils/cn';
import { formatDate } from '../utils/format';
import AppIcon from './AppIcon';
import Badge from './ui/Badge';
import Button from './ui/Button';

const TONES = {
	healthy: 'success',
	degraded: 'warning',
	down: 'danger',
	unknown: 'neutral',
} as const;

const AppCard = ({
	app,
	disabled,
	onEdit,
	onRemove,
}: {
	app: App;
	disabled: boolean;
	onEdit: () => void;
	onRemove: () => void;
}) => {
	const t = useT();
	const locale = useLocale();
	const {
		attributes,
		listeners,
		setNodeRef,
		setActivatorNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: app.id ?? '', disabled });

	return (
		<li
			ref={setNodeRef}
			style={{ transform: CSS.Translate.toString(transform), transition }}
			className={cn(
				'flex min-w-0 flex-col gap-3 rounded-lg border bg-card p-4',
				isDragging && 'relative z-10 border-primary shadow-2xl',
			)}
		>
			<div className="flex items-start gap-3">
				<AppIcon name={app.name} icon={app.icon} />
				<div className="min-w-0 flex-1">
					<p className="truncate font-semibold" title={app.name}>
						{app.name}
					</p>
					{isHttpUrl(app.url) ? (
						<a
							href={app.url}
							target="_blank"
							rel="noreferrer"
							className="block truncate text-info text-xs hover:underline"
						>
							{app.url}
						</a>
					) : (
						<span className="block truncate text-muted-foreground text-xs">
							{app.url}
						</span>
					)}
					{app.description && (
						<p className="mt-1 break-words text-muted-foreground text-sm">
							{app.description}
						</p>
					)}
				</div>
			</div>
			<div className="flex flex-wrap items-center gap-2 text-muted-foreground text-xs">
				{app.status && (
					<Badge tone={TONES[app.status]}>{t(`apps.${app.status}`)}</Badge>
				)}
				{app.version && <Badge tone="info">{app.version}</Badge>}
				{app.uptimePercent !== undefined && (
					<span>
						{t('apps.uptime', {
							percent: Math.round(app.uptimePercent * 100) / 100,
						})}
					</span>
				)}
				{app.statusSince && (
					<span>
						{t('apps.since', { time: formatDate(app.statusSince, locale) })}
					</span>
				)}
			</div>
			<div className="mt-auto flex flex-wrap items-center gap-1 border-t pt-3">
				<button
					ref={setActivatorNodeRef}
					type="button"
					{...attributes}
					{...listeners}
					aria-label={t('apps.drag', { name: app.name })}
					className="grid size-9 cursor-grab touch-none place-items-center rounded-md text-muted-foreground hover:bg-muted aria-disabled:opacity-50"
				>
					<GripVertical className="size-4" />
				</button>
				<Button variant="ghost" size="sm" className="ml-auto" onClick={onEdit}>
					<Pencil />
					{t('apps.edit.action')}
				</Button>
				<Button
					variant="danger"
					size="sm"
					disabled={disabled}
					onClick={onRemove}
				>
					<Trash2 />
					{t('apps.remove')}
				</Button>
			</div>
		</li>
	);
};

export default AppCard;
