const NAMES: Record<string, string> = {
	traefik: 'Traefik',
	speedtest: 'Speedtest Tracker',
	truenas: 'TrueNAS',
};

/** What an agent monitors, from its host's os. Null while the os is unknown. */
export const agentType = (os: string | undefined): string | null =>
	os ? (NAMES[os] ?? 'Linux') : null;
