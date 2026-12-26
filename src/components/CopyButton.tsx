import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useT } from '../hooks/useT';
import { toast } from '../stores/toast';
import { copyText } from '../utils/copy';
import Button from './ui/Button';

const CopyButton = ({ value, label }: { value: string; label: string }) => {
	const t = useT();
	const [copied, setCopied] = useState(false);

	const copy = () => {
		copyText(value)
			.then(() => {
				setCopied(true);
				toast(t('common.copied'));
			})
			.catch(() => toast(t('common.copyFailed')));
	};

	return (
		<Button
			variant="outline"
			size="icon"
			aria-label={label}
			title={label}
			onClick={copy}
		>
			{copied ? <Check /> : <Copy />}
		</Button>
	);
};

export default CopyButton;
