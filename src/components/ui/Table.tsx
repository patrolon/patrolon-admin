import type { ReactNode } from 'react';

const Table = ({
	headers,
	children,
}: {
	headers: string[];
	children: ReactNode;
}) => (
	<div className="-mx-5 overflow-x-auto sm:-mx-6">
		<table className="w-full text-left text-sm [&_td:first-child]:pl-5 [&_td:last-child]:pr-5 [&_td]:px-3 [&_td]:py-3 [&_th:first-child]:pl-5 [&_th:last-child]:pr-5 [&_th]:px-3 [&_th]:pb-2 sm:[&_td:first-child]:pl-6 sm:[&_td:last-child]:pr-6 sm:[&_th:first-child]:pl-6 sm:[&_th:last-child]:pr-6">
			<thead>
				<tr className="border-b text-muted-foreground text-xs">
					{headers.map((header) => (
						<th key={header} scope="col" className="font-medium">
							{header}
						</th>
					))}
				</tr>
			</thead>
			<tbody className="[&_tr:hover]:bg-muted/50 [&_tr]:border-b [&_tr:last-child]:border-0">
				{children}
			</tbody>
		</table>
	</div>
);

export default Table;
