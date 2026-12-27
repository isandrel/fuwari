/* Lets a press on a column name sort the rows, in tables with `sortable`. */

const NUMBER = /\d[\d,]*(?:\.\d+)?/;
const words = new Intl.Collator(undefined, { numeric: true });

const textAt = (row: HTMLTableRowElement, column: number) =>
	row.cells[column]?.textContent?.trim() ?? "";

/** The number of a cell that shows an amount, with its sign. */
function amountOf(text: string): number {
	const found = text.match(NUMBER);
	if (!found) return Number.NEGATIVE_INFINITY;
	const sign = /^[−-]/.test(text) ? -1 : 1;
	return sign * Number(found[0].replaceAll(",", ""));
}

function sortBy(table: HTMLTableElement, head: HTMLTableCellElement): void {
	const down = head.getAttribute("aria-sort") === "ascending";
	for (const other of table.querySelectorAll("th[aria-sort]"))
		other.removeAttribute("aria-sort");
	head.setAttribute("aria-sort", down ? "descending" : "ascending");

	const body = table.tBodies[0];
	const column = head.cellIndex;
	const compare = head.matches(".vb-number")
		? (a: string, b: string) => amountOf(a) - amountOf(b)
		: words.compare;
	const rows = [...body.rows].sort(
		(a, b) => compare(textAt(a, column), textAt(b, column)) * (down ? -1 : 1),
	);
	body.append(...rows);
}

export function setUpSorting(boxes: Iterable<Element>): void {
	for (const box of boxes) {
		const table = box.querySelector("table");
		if (!table || table.querySelector("th button")) continue;
		for (const head of table.querySelectorAll("th")) {
			if (!head.textContent?.trim()) continue;
			const button = document.createElement("button");
			button.type = "button";
			button.append(...head.childNodes);
			button.addEventListener("click", () => sortBy(table, head));
			head.append(button);
		}
	}
}
