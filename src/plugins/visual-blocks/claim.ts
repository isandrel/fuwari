import { h } from "hastscript";
import { defineBlock } from "./define";

/** One paragraph with the sentence that the post argues for. */
export const claim = defineBlock({
	data: "p",
	tagName: "div",
	options: {},
	draw({ title, data, caption, fail }) {
		if (title || caption.length > 0)
			fail("holds one paragraph and nothing else");
		return [h("p", { class: "vb-name" }, data.children)];
	},
});
