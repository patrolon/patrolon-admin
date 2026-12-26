import type { Info } from '../types/protocol';

const isInfo = (value: unknown): value is Info =>
	typeof value === 'object' &&
	value !== null &&
	'version' in value &&
	typeof value.version === 'string' &&
	'apiVersion' in value &&
	typeof value.apiVersion === 'number';

export const fetchInfo = async (signal: AbortSignal): Promise<Info> => {
	const response = await fetch('/api/v1/info', { signal });
	if (!response.ok) {
		throw new Error(`HTTP ${response.status}`);
	}
	const body: unknown = await response.json();
	if (!isInfo(body)) {
		throw new Error('beklenmeyen yanıt');
	}
	return body;
};
