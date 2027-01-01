import { useT } from '../hooks/useT';
import { useLocale } from '../stores/locale';
import type { Domain } from '../types/protocol';
import { daysUntil, formatDay } from '../utils/format';

/** Expiry date, days left and where the date comes from. */
const DomainExpiry = ({ domain, now }: { domain: Domain; now: number }) => {
	const t = useT();
	const locale = useLocale();
	if (!domain.expiresAt) {
		return <span className="text-muted-foreground">-</span>;
	}
	const days = daysUntil(domain.expiresAt, now);

	return (
		<div>
			<p>{formatDay(domain.expiresAt, locale)}</p>
			<p className="text-muted-foreground text-xs">
				{days < 0 ? t('domains.expired') : t('domains.daysLeft', { days })}
				{domain.expirySource &&
					` · ${t(`domains.source.${domain.expirySource}`)}`}
			</p>
		</div>
	);
};

export default DomainExpiry;
