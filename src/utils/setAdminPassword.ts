import type { AdminPasswordRequest } from '../types/protocol';

export const setAdminPassword = async (
	accessToken: string,
	body: AdminPasswordRequest,
): Promise<void> => {
	const response = await fetch('/api/v1/auth/admin/password', {
		method: 'PUT',
		headers: {
			Authorization: `Bearer ${accessToken}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(10_000),
	});
	if (!response.ok) {
		throw new Error(`HTTP ${response.status}`);
	}
};
