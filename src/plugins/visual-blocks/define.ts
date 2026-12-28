import { z } from "astro/zod";
import type { Element, ElementContent } from "hast";
import { h } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";

const length = z.string();

/** Keys of config/default/theme/sizes.toml. The file of a block and a post can set them again. */
export const sizes = z
	.object({
		space: length,
		padding: length,
		gap: length,
		radius: length,
		bar: length,
		"bar-radius": length,
		name: length,
		body: length,
		caption: length,
	})
	.strict();

/** Keys of config/default/theme/motion.toml. Set again in the same way. */
export const motion = z
	.object({ enter: z.boolean(), hover: z.boolean(), duration: length })
	.strict();

export type Content = {
	title: ElementContent[] | undefined;
	data: Element;
	caption: ElementContent[];
};

export type Context = Content & {
	locale: string;
	/** Stops the build and names the block, the file and the line. */
	fail: (problem: string) => never;
	/** Gives an element the tone at this place, from the start again after the last. */
	paint: (element: Element, index: number) => Element;
};

export type Block = {
	/** The Markdown it is written around. */
	data: "table" | "ul" | "ol" | "p";
	tagName?: string;
	/** Draws the title itself, instead of getting it above. */
	// biome-ignore lint/suspicious/noExplicitAny: as for `draw`
	ownTitle?: boolean | ((options: any) => boolean);
	/** Keys of its file in config/default/blocks, besides `tones` and the sizes. */
	options: z.ZodRawShape;
	draw: (
		context: Context,
		// biome-ignore lint/suspicious/noExplicitAny: each block knows its options from its own schema
		options: any,
	) => (Element | null)[];
};

/** A part that a press on its title opens. The count says how much is inside. */
export const foldable = (
	title: ElementContent[] | string,
	count: number,
	open: boolean,
	content: Element,
): Element =>
	h("details", { class: "vb-fold", open }, [
		h("summary", [
			h("span", title),
			h("span", { class: "vb-count" }, String(count)),
		]),
		content,
	]);

/** Keeps the options of a block typed by its schema. */
export function defineBlock<Shape extends z.ZodRawShape>(
	block: Omit<Block, "options" | "draw"> & {
		options: Shape;
		draw: (
			context: Context,
			options: z.infer<z.ZodObject<Shape>> & {
				tones: string[];
				hover: boolean;
			},
		) => (Element | null)[];
	},
): Block {
	return block;
}

export const isElement = (
	node: ElementContent | undefined,
	...tagNames: string[]
): node is Element =>
	node?.type === "element" && tagNames.includes(node.tagName);

export const isBlank = (node: ElementContent) =>
	node.type === "text" && node.value.trim() === "";

export const isOnlyStrong = ({ children }: Element) =>
	children.length === 1 && isElement(children[0], "strong");

export const percent = (value: number, whole: number) =>
	`${((value / whole) * 100).toFixed(2)}%`;

/** Table rows as lists of cells, without the header row. */
export function readRows(
	{ data, fail }: Context,
	widths: number[],
): Element[][] {
	const only = (parent: Element, ...tagNames: string[]) =>
		parent.children.filter((node): node is Element =>
			isElement(node, ...tagNames),
		);
	const rows = only(data, "tbody")
		.flatMap((body) => only(body, "tr"))
		.map((row) => only(row, "td"));
	if (rows.length === 0) fail("needs at least one row");
	if (!widths.includes(rows[0].length))
		fail(`needs ${widths.join(" or ")} columns, not ${rows[0].length}`);
	return rows;
}

/**
 * Takes the columns with these names out of the table, and gives their cells for each
 * row. Case does not matter, and the other columns keep their places.
 */
export function takeColumns<Key extends string>(
	{ data }: Context,
	names: Record<Key, string>,
): Partial<Record<Key, Element>>[] {
	const rows = data.children
		.filter((node): node is Element => isElement(node, "thead", "tbody"))
		.flatMap(({ children }) => children)
		.filter((node): node is Element => isElement(node, "tr"));
	const cellsOf = (row: Element) =>
		row.children.filter((node): node is Element => isElement(node, "th", "td"));
	const plain = (text: string) => text.trim().toLowerCase();
	const heads = cellsOf(rows[0]).map((head) => plain(textOf(head)));
	const found = (Object.keys(names) as Key[])
		.map((key) => ({ key, at: heads.indexOf(plain(names[key])) }))
		.filter(({ at }) => at >= 0);
	return rows
		.map((row) => {
			const cells = cellsOf(row);
			const taken = found.map(({ key, at }) => [key, cells[at]]);
			row.children = cells.filter(
				(_, index) => !found.some(({ at }) => at === index),
			);
			return Object.fromEntries(taken) as Partial<Record<Key, Element>>;
		})
		.slice(1);
}

export const isFilled = (cell?: Element): cell is Element =>
	cell !== undefined && textOf(cell).trim() !== "";

export type Amount = { text: string; value: number; unit: string };

/** Reads "77%", "+77%", "$1,000" or "2.5 s" and keeps the text as written. */
export function readAmount({ fail }: Context, cell: Element): Amount {
	const text = textOf(cell).trim();
	const match = text.match(/^([^\d.-]*)(\d[\d,]*(?:\.\d+)?)(\D*)$/);
	if (!match) return fail(`cannot read "${text}" as a number of zero or more`);
	return {
		text,
		value: Number(match[2].replaceAll(",", "")),
		unit: match[1].replace("+", "") + match[3],
	};
}

export function requireOneUnit({ fail }: Context, amounts: Amount[]): void {
	const units = new Set(amounts.map(({ unit }) => unit));
	if (units.size > 1)
		fail(`mixes units: ${[...units].map((unit) => `"${unit}"`).join(", ")}`);
}

/** Turns list items that open with **a bold name** into a name and a body, each in its tone. */
export function readItems({ data, fail, paint }: Context): Element[] {
	return data.children
		.filter((node): node is Element => isElement(node, "li"))
		.map((item, index) => {
			const nodes = item.children.filter((node) => !isBlank(node));
			const first = nodes[0];
			const lead = isElement(first, "p") ? first.children : nodes;
			const [name] = lead;
			if (!isElement(name, "strong"))
				return fail(`items must open with **a bold name**: "${textOf(item)}"`);
			lead.shift();
			if (lead[0]?.type === "text") lead[0].value = lead[0].value.trimStart();
			const body = nodes.filter(
				(node) => !isElement(node, "p") || node.children.length > 0,
			);
			return paint(
				h("li", [
					h("p", { class: "vb-name" }, name.children),
					body.length > 0 ? h("div", { class: "vb-body" }, body) : null,
				]),
				index,
			);
		});
}

/** Options of blocks that set their items side by side. */
export const gridOptions = {
	"min-width": length,
	columns: z.number().int().min(0),
};

/** A list of cards, `columns` in a row when there is room. */
export function grid(
	items: Element[],
	options: { "min-width": string; columns: number },
): Element {
	// Four go two by two, so that none is left alone in a row.
	const columns = options.columns || (items.length === 4 ? 2 : 0);
	return h(
		"ul",
		{
			class: "vb-grid",
			style: `--vb-min-width:${options["min-width"]}${columns ? `;--vb-columns:${columns}` : ""}`,
		},
		items,
	);
}
