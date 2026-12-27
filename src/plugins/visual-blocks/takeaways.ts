import { defineBlock } from "./define";

/** A bullet list with the few points a hurried reader should leave with. */
export const takeaways = defineBlock({
	data: "ul",
	tagName: "section",
	options: {},
	draw({ title, data, caption, fail }) {
		if (!title) fail("needs a title, as in :::takeaways[In short]");
		if (caption.length > 0) fail("holds one list and nothing else");
		return [data];
	},
});
