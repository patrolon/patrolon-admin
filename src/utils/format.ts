import type { Locale } from '../types/app';

export const formatDate = (value: string, locale: Locale): string =>
	new Date(value).toLocaleString(locale);

export const formatDuration = (milliseconds: number): string => {
	const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
