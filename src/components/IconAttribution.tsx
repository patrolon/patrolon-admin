import { useT } from '../hooks/useT';

/** CC BY 4.0 asks for the source, the licence and a note about changes. */
const IconAttribution = () => {
	const t = useT();

	return (
		<p className="text-muted-foreground text-xs">
			{t('icons.attribution')}{' '}
			<a
				href="https://selfh.st/icons"
				target="_blank"
				rel="noreferrer"
				className="underline"
			>
				selfh.st/icons
			</a>
			{', '}
			<a
				href="https://creativecommons.org/licenses/by/4.0/"
				target="_blank"
				rel="noreferrer"
				className="underline"
			>
				CC BY 4.0
			</a>
		</p>
	);
};

export default IconAttribution;
