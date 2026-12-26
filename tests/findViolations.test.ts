import { describe, expect, it } from 'vitest';
import { findViolations } from '../scripts/findViolations';

describe('findViolations', () => {
	it('kurala uyan component için boş döner', () => {
		const source =
			"import type { A } from '../types/app';\nexport default B;\n";
		expect(findViolations('src/components/B.tsx', source)).toEqual([]);
	});

	it('eksik default export ve types/ dışındaki tipi yakalar', () => {
		const source = 'interface Props {\n\ta: string;\n}\n';
		expect(findViolations('src/views/B.tsx', source)).toHaveLength(2);
	});
});
