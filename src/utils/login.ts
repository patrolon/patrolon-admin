import type { AdminSession } from '../types/app';
import type { AdminLoginRequest, TokenResponse } from '../types/protocol';

export const login = async (
	credentials: AdminLoginRequest,
): Promise<AdminSession> => {
	const response = await fetch('/api/v1/auth/admin', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(credentials),
		signal: AbortSignal.timeout(10_000),
	});
	if (!response.ok) {
		throw new Error(`HTTP ${response.status}`);
	}
	const token = (await response.json()) as TokenResponse;
	return { ...token, viaToken: 'adminToken' in credentials };
};
