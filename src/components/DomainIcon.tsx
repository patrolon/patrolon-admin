import { Globe } from 'lucide-react';
import { useState } from 'react';
import { faviconOf } from '../utils/domains';

/** The favicon of a domain, or a globe when there is none to draw. */
const DomainIcon = ({ icon }: { icon?: string }) => {
	const [failed, setFailed] = useState<string>();
	const favicon = faviconOf(icon);

	return (
		<span
			aria-hidden="true"
			className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"
		>
			{favicon && favicon !== failed ? (
				<img
					src={favicon}
					alt=""
					className="size-5 object-contain"
					onError={() => setFailed(favicon)}
				/>
			) : (
				<Globe className="size-4" />
			)}
		</span>
	);
};

export default DomainIcon;
