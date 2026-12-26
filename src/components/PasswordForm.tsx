import { CircleAlert } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useAction } from '../hooks/useAction';
import { useT } from '../hooks/useT';
import { endSession } from '../stores/session';
import { setAdminPassword } from '../utils/setAdminPassword';
import UsernameHint from './UsernameHint';
import Alert from './ui/Alert';
import Button from './ui/Button';
import Field from './ui/Field';

const MIN = 12;
const MAX = 128;

const PasswordForm = ({
	accessToken,
	requireCurrent,
	submitLabel,
	onSaved,
}: {
	accessToken: string;
	requireCurrent: boolean;
	submitLabel: string;
	onSaved: () => void;
}) => {
	const t = useT();
	const action = useAction();
	const [current, setCurrent] = useState('');
	const [next, setNext] = useState('');
	const [repeat, setRepeat] = useState('');
	const [invalid, setInvalid] = useState<
		'password.mismatch' | 'password.length' | null
	>(null);

	const submit = (event: FormEvent) => {
		event.preventDefault();
		const length = [...next].length;
		if (length < MIN || length > MAX) {
			setInvalid('password.length');
			return;
		}
		if (next !== repeat) {
			setInvalid('password.mismatch');
			return;
		}
		setInvalid(null);
		action.run(async () => {
			try {
				await setAdminPassword(accessToken, {
					password: next,
					...(requireCurrent && { currentPassword: current }),
				});
			} catch (error) {
				if (error instanceof Error && error.message === 'HTTP 401') {
					endSession(true);
				}
				throw error;
			}
			setCurrent('');
			setNext('');
			setRepeat('');
			onSaved();
		});
	};

	const errorText = () => {
		if (invalid) {
			return t(invalid);
		}
		switch (action.error) {
			case null:
				return null;
			case 'HTTP 400':
				return t('password.length');
			case 'HTTP 403':
				return t('password.wrongCurrent');
			case 'HTTP 429':
				return t('login.limited');
			default:
				return t('common.error', { message: action.error });
		}
	};
	const message = errorText();

	return (
		<form
			onSubmit={submit}
			aria-label={submitLabel}
			className="grid max-w-sm gap-4"
		>
			<UsernameHint />
			{requireCurrent && (
				<Field
					label={t('password.current')}
					type="password"
					autoComplete="current-password"
					required
					value={current}
					onChange={(event) => setCurrent(event.target.value)}
				/>
			)}
			<Field
				label={t('password.new')}
				hint={t('password.hint')}
				type="password"
				autoComplete="new-password"
				required
				minLength={MIN}
				maxLength={MAX}
				value={next}
				onChange={(event) => setNext(event.target.value)}
			/>
			<Field
				label={t('password.repeat')}
				type="password"
				autoComplete="new-password"
				required
				maxLength={MAX}
				value={repeat}
				onChange={(event) => setRepeat(event.target.value)}
			/>
			{message && (
				<Alert tone="danger" icon={CircleAlert}>
					{message}
				</Alert>
			)}
			<Button type="submit" disabled={action.busy}>
				{submitLabel}
			</Button>
		</form>
	);
};

export default PasswordForm;
