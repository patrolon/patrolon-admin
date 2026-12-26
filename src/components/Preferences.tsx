import { Languages, Monitor, Moon, Sun } from 'lucide-react';
import { useT } from '../hooks/useT';
import { setLocale, useLocale } from '../stores/locale';
import { setTheme, useTheme } from '../stores/theme';
import { cn } from '../utils/cn';

const THEMES = [
	{ id: 'system', label: 'theme.system', icon: Monitor },
	{ id: 'light', label: 'theme.light', icon: Sun },
	{ id: 'dark', label: 'theme.dark', icon: Moon },
] as const;

const Preferences = ({ className }: { className?: string }) => {
	const t = useT();
	const locale = useLocale();
	const theme = useTheme();

	return (
		<div className={cn('flex items-center justify-between gap-2', className)}>
			<fieldset className="flex gap-0.5 rounded-lg bg-muted p-0.5">
				<legend className="sr-only">{t('theme.label')}</legend>
				{THEMES.map(({ id, label, icon: Icon }) => (
					<button
						key={id}
						type="button"
						aria-label={t(label)}
						title={t(label)}
						aria-pressed={theme === id}
						onClick={() => setTheme(id)}
						className="grid size-8 place-items-center rounded-md text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
					>
						<Icon className="size-4" />
					</button>
				))}
			</fieldset>
			<div className="flex items-center gap-1.5 text-muted-foreground">
				<Languages className="size-4" />
				<select
					aria-label={t('app.language')}
					value={locale}
					onChange={(event) =>
						setLocale(event.target.value === 'tr' ? 'tr' : 'en')
					}
					className="h-9 rounded-md border border-input bg-card px-2 text-foreground text-sm"
				>
					<option value="en">English</option>
					<option value="tr">Türkçe</option>
				</select>
			</div>
		</div>
	);
};

export default Preferences;
