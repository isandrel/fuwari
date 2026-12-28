import type { Page } from "@playwright/test";

/** A border from this width on is a strip and no longer a line, in CSS pixels. */
const STRIP_WIDTH = 2;

/**
 * Boxes with a strip along some of their edges, code with the line beside its line
 * numbers but without the numbers, and tables with a band behind the column names. Leaves out the samples of `:::embed`, which look like their original.
 */
export function findStrips(page: Page) {
	return page.locator("#post-container *").evaluateAll((boxes, stripWidth) => {
		const found: string[] = [];
		for (const box of boxes) {
			// A sample is in a shadow root, and Playwright looks into those too.
			if (box.getRootNode() !== document) continue;
			if (!(box instanceof HTMLElement)) continue;
			const text = box.textContent?.trim().slice(0, 40);
			if (!text || box.matches("style, script")) continue;
			const name = `${box.tagName.toLowerCase()}: ${text}`;
			const style = getComputedStyle(box);
			const edges = (["Top", "Right", "Bottom", "Left"] as const).map((side) =>
				/^rgba.*, 0\)$|\/ 0\)$/.test(style[`border${side}Color`])
					? 0
					: Number.parseFloat(style[`border${side}Width`]),
			);
			if (box.closest("pre")) {
				// A marked line of code has a mark of its own.
				if (!box.matches(".ec-line:not(.mark, .ins, .del) > .code")) continue;
				const numbers = box.parentElement?.querySelector(".gutter");
				const isNumbered =
					numbers && getComputedStyle(numbers).display !== "none";
				if (edges[3] > 0 && !isNumbered) found.push(`strip on code: ${text}`);
				continue;
			}
			if (Math.max(...edges) >= stripWidth && new Set(edges).size > 1)
				found.push(`strip on ${name}`);
			if (style.boxShadow.includes("inset"))
				found.push(`inner shadow on ${name}`);
			if (!(box instanceof HTMLTableElement)) continue;
			const [head, body] = [box.tHead, box.tBodies[0]].map(
				(part) =>
					part?.rows[0] && getComputedStyle(part.rows[0]).backgroundColor,
			);
			if (head && body && head !== body) found.push(`band on ${name}`);
		}
		return found;
	}, STRIP_WIDTH);
}
