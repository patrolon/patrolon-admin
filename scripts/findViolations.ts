const TYPE_DECLARATION =
	/^\s*(export\s+)?(declare\s+)?(type\s+\w+\s*(<.*>)?\s*=|interface\s+\w+)/m;
const DEFAULT_EXPORT = /^\s*export\s+default\b|\bas\s+default\b/gm;

export const findViolations = (path: string, source: string): string[] => {
	const violations: string[] = [];

	if (/^src\/(components|views)\/.+\.tsx$/.test(path)) {
		const count = source.match(DEFAULT_EXPORT)?.length ?? 0;
		if (count !== 1) {
			violations.push(`${path}: tek default export olmalı (bulunan: ${count})`);
		}
	}

	const isTypeFile = path.startsWith('src/types/') && path.endsWith('.d.ts');
	if (!isTypeFile && TYPE_DECLARATION.test(source)) {
		violations.push(`${path}: tip tanımları yalnız src/types/*.d.ts içinde`);
	}

	return violations;
};
