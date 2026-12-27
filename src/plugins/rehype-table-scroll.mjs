import { h } from "hastscript";
import { SKIP, visit } from "unist-util-visit";

/** Puts every table in a box of its own, so a wide one scrolls instead of being cut off. */
export function rehypeTableScroll() {
	return (tree) => {
		visit(tree, { tagName: "table" }, (node, index, parent) => {
			// A visual block lays out its own table.
			if (node.properties.role) return;
			parent.children[index] = h("div", { class: "table-scroll" }, node);
			return SKIP;
		});
	};
}
