import { cn } from '../utils/cn';

const Logo = ({ className }: { className?: string }) => (
	<svg
		viewBox="0 0 1024 1024"
		fill="none"
		stroke="currentColor"
		strokeWidth="68"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		className={cn('size-8 text-primary', className)}
	>
		<path d="M214 284 512 172l298 112v216c-6 170-108 280-298 362-190-82-292-192-298-362Z" />
		<path d="M300 512h116l60-120 80 248 56-128h112" />
	</svg>
);

export default Logo;
