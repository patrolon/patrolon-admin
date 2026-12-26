import '../stores/theme';
import { useSession } from '../stores/session';
import Login from '../views/Login';
import Gate from './Gate';
import InsecureWarning from './InsecureWarning';
import Toaster from './Toaster';

const App = () => {
	const { session } = useSession();

	return (
		<>
			{session ? (
				<Gate session={session} />
			) : (
				<div className="flex min-h-dvh flex-col">
					<InsecureWarning protocol={window.location.protocol} />
					<Login />
				</div>
			)}
			<Toaster />
		</>
	);
};

export default App;
