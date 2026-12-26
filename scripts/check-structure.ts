import { findViolations } from './findViolations';

const violations: string[] = [];
for await (const path of new Bun.Glob('src/**/*.{ts,tsx}').scan('.')) {
	violations.push(...findViolations(path, await Bun.file(path).text()));
}

if (violations.length > 0) {
	process.stderr.write(`${violations.join('\n')}\n`);
	process.exit(1);
}
