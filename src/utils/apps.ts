import type { App } from '../types/protocol';

const ICON = /^data:image\/(png|jpeg|webp);base64,/;

export const isHttpUrl = (value: string): boolean => {
	try {
		const { protocol } = new URL(value);
		return protocol === 'http:' || protocol === 'https:';
	} catch {
		return false;
	}
};

/** Anything but an inline raster image is ignored, so nothing is fetched. */
export const isIcon = (value: string | undefined): value is string =>
	ICON.test(value ?? '');

export const byPosition = (apps: readonly App[]): App[] =>
	[...apps].sort(
		(a, b) => a.position - b.position || a.name.localeCompare(b.name),
	);

/** The server computes the status fields, so they are not sent back. */
export const toSavable = ({
	status: _status,
	statusSince: _statusSince,
	uptimePercent: _uptimePercent,
	...app
}: App): App => app;

/**
 * Moves one entry and returns the apps whose position has to be saved. All
 * positions are renumbered, so equal or sparse ones are repaired on the way.
 */
export const moveApp = (
	sorted: readonly App[],
	from: number,
	to: number,
): App[] => {
	const next = [...sorted];
	const [moved] = next.splice(from, 1);
	if (!moved || to < 0 || to >= sorted.length) {
		return [];
	}
	next.splice(to, 0, moved);
	return next.flatMap((app, position) =>
		app.position === position ? [] : [toSavable({ ...app, position })],
	);
};

export const nextPosition = (apps: readonly App[]): number =>
	apps.reduce((max, app) => Math.max(max, app.position + 1), 0);
