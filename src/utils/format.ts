import type { Locale } from '../types/app';

export const formatDate = (value: string, locale: Locale): string =>
	new Date(value).toLocaleString(locale);

export const formatDuration = (milliseconds: number): string => {
	const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

/** A calendar day, read in UTC so that it is the same in every time zone. */
export const formatDay = (value: string, locale: Locale): string =>
	new Date(value).toLocaleDateString(locale, { timeZone: 'UTC' });

/** Whole days until the moment; negative once it has passed. */
export const daysUntil = (value: string, now: number): number =>
	Math.floor((new Date(value).getTime() - now) / 86_400_000);
