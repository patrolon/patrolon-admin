import {
	type Announcements,
	closestCenter,
	DndContext,
	type DragEndEvent,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
} from '@dnd-kit/core';
import {
	rectSortingStrategy,
	SortableContext,
	sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { useT } from '../hooks/useT';
import type { MessageKey } from '../types/app';
import type { App } from '../types/protocol';
import AppCard from './AppCard';

/** The catalog as a grid that is reordered by dragging or with the keyboard. */
const AppGrid = ({
	apps,
	disabled,
	onMove,
	onEdit,
	onRemove,
}: {
	apps: App[];
	disabled: boolean;
	onMove: (from: number, to: number) => void;
	onEdit: (app: App) => void;
	onRemove: (app: App) => void;
}) => {
	const t = useT();
	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);
	const ids = apps.map((app) => app.id ?? '');
	const describe = (key: MessageKey, id: unknown, over?: unknown) =>
		t(key, {
			name: apps[ids.indexOf(String(id))]?.name ?? '',
			position: ids.indexOf(String(over ?? id)) + 1,
			total: ids.length,
		});
	const announcements: Announcements = {
		onDragStart: ({ active }) => describe('apps.dragStart', active.id),
		onDragOver: ({ active, over }) =>
			over ? describe('apps.dragOver', active.id, over.id) : undefined,
		onDragEnd: ({ active, over }) =>
			describe('apps.dragEnd', active.id, over?.id),
		onDragCancel: ({ active }) => describe('apps.dragCancel', active.id),
	};

	const drop = ({ active, over }: DragEndEvent) => {
		if (over) {
			onMove(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
		}
	};

	return (
		<DndContext
			sensors={sensors}
			collisionDetection={closestCenter}
			accessibility={{
				announcements,
				screenReaderInstructions: { draggable: t('apps.dragHelp') },
			}}
			onDragEnd={drop}
		>
			<SortableContext items={ids} strategy={rectSortingStrategy}>
				<ul className="grid gap-3 sm:grid-cols-2">
					{apps.map((app) => (
						<AppCard
							key={app.id}
							app={app}
							disabled={disabled}
							onEdit={() => onEdit(app)}
							onRemove={() => onRemove(app)}
						/>
					))}
				</ul>
			</SortableContext>
		</DndContext>
	);
};

export default AppGrid;
