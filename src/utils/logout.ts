import { endSession } from '../stores/session';

/** Revokes the token on Core. The local session ends even if that fails. */
export const logout = async (accessToken: string): Promise<void> => {
	try {
		await fetch('/api/v1/auth/logout', {
			method: 'POST',
			headers: { Authorization: `Bearer ${accessToken}` },
			keepalive: true,
			signal: AbortSignal.timeout(5000),
		});
	} catch {
		// Core is unreachable; the token expires on its own.
	} finally {
		endSession();
	}
};
