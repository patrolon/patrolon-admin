/** An entry of the selfh.st/icons index. Only validated slugs are kept. */
export interface IconEntry {
	slug: string;
	name: string;
	tags: string;
}

export interface IconIndexState {
	entries: IconEntry[] | null;
	failed: boolean;
}

export interface IconMatch {
	id: string;
	name: string;
	slug: string;
	data: string;
}
