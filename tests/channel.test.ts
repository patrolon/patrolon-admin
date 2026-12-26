import { describe, expect, it } from 'vitest';
import { isPublicNtfy } from '../src/utils/channel';

describe('isPublicNtfy', () => {
	it('yalnız ntfy.sh için doğru döner', () => {
		expect(isPublicNtfy('https://ntfy.sh')).toBe(true);
		expect(isPublicNtfy('NTFY.sh/topic')).toBe(true);
		expect(isPublicNtfy('https://ntfy.example.com')).toBe(false);
		expect(isPublicNtfy('')).toBe(false);
	});
});
