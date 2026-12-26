const PageHeader = ({
	title,
	description,
}: {
	title: string;
	description: string;
}) => (
	<header className="mb-6">
		<h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
			{title}
		</h1>
		<p className="mt-1 max-w-2xl text-muted-foreground text-sm">
			{description}
		</p>
	</header>
);

export default PageHeader;
