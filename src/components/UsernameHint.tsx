/** Lets password managers file the password under a name. */
const UsernameHint = () => (
	<input
		type="text"
		name="username"
		autoComplete="username"
		value="admin"
		readOnly
		tabIndex={-1}
		aria-hidden="true"
		className="sr-only"
	/>
);

export default UsernameHint;
