import { useMemo } from 'react';
import { useLocale } from '../stores/locale';
import type { Translate } from '../types/app';
import { createTranslate } from '../utils/translate';

export const useT = (): Translate => {
	const locale = useLocale();
	return useMemo(() => createTranslate(locale), [locale]);
};
