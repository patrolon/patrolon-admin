import { en } from '../config/en';
import { tr } from '../config/tr';
import type { Locale, Translate } from '../types/app';

const MESSAGES = { en, tr };

export const createTranslate =
	(locale: Locale): Translate =>
	(key, params) =>
		MESSAGES[locale][key].replace(/\{(\w+)\}/g, (match, name: string) =>
			String(params?.[name] ?? match),
		);
