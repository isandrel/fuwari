import { z } from "astro/zod";
import type { Element } from "hast";
import { h } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";
import { defineBlock, isElement, readRows } from "./define";

/**
 * `| | One | Other |`: two things, row by row. The first row becomes the large
 * figures. It stays a table for screen readers, whatever its layout.
 */
export const compare = defineBlock({
	data: "table",
	options: { figure: z.string() },
	draw(context, { figure }) {
		const { data, fail, paint } = context;
		const [figures, ...rows] = readRows(context, [3]);
		const heads: Element[] = [];
		const collect = (node: Element) => {
			for (const child of node.children)
				if (isElement(child, "th")) heads.push(child);
				else if (isElement(child, "thead", "tr")) collect(child);
		};
		collect(data);
		const names = heads.slice(1);
		if (names.some((name) => textOf(name).trim() === ""))
			fail("needs a name over each of its two columns");

		const row = (type: string, cells: Element[]) =>
			h("tr", { class: type, role: "row" }, cells);
		const label = (cell: Element | undefined, type?: string) =>
			h(
				"th",
				{ class: type, scope: "row", role: "rowheader" },
				cell?.children ?? [],
			);
		return [
			h("table", { role: "table", style: `--vb-figure:${figure}` }, [
				h("thead", { role: "rowgroup" }, [
					row("vb-heads", [
						h("td", { class: "vb-hidden", role: "cell" }),
						...names.map((name, index) =>
							paint(
								h(
									"th",
									{ class: "vb-name", scope: "col", role: "columnheader" },
									name.children,
								),
								index,
							),
						),
					]),
				]),
				h("tbody", { role: "rowgroup" }, [
					row("vb-figures", [
						label(figures[0], "vb-hidden"),
						...figures
							.slice(1)
							.map((cell, index) =>
								paint(
									h("td", { role: "cell" }, [
										h("span", { class: "vb-figure" }, cell.children),
										h(
											"span",
											{ class: "vb-body", "aria-hidden": "true" },
											textOf(figures[0]),
										),
									]),
									index,
								),
							),
					]),
					...rows.map(([name, ...cells]) =>
						row("vb-row", [
							label(name, "vb-body"),
							...cells.map((cell) => h("td", { role: "cell" }, cell.children)),
						]),
					),
				]),
			]),
		];
	},
});
