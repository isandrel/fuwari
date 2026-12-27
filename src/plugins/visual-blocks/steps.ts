import { z } from "astro/zod";
import { h } from "hastscript";
import { defineBlock, readItems } from "./define";

/** A numbered list; every item is one short step. */
export const steps = defineBlock({
	data: "ol",
	options: { marker: z.string() },
	draw: (context, { marker }) => [
		h("ol", { style: `--vb-marker:${marker}` }, readItems(context)),
	],
});
