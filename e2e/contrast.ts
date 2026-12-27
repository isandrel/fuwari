import type { Page } from "@playwright/test";

/** The WCAG minimum for normal text. */
export const SMALLEST_CONTRAST = 4.5;

/** The lowest contrast between these elements and what is behind them. */
export function weakestContrast(page: Page, selector: string) {
	return page.locator(selector).evaluateAll((texts) => {
		const context = Object.assign(document.createElement("canvas"), {
			width: 1,
			height: 1,
		}).getContext("2d", { willReadFrequently: true });
		if (!context) throw new Error("No canvas");
		/** Paints the colors on top of each other and measures the result. */
		const luminance = (colors: string[]) => {
			for (const color of colors) {
				context.fillStyle = color;
				context.fillRect(0, 0, 1, 1);
			}
			const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map(
				(value) => {
					const part = value / 255;
					return part <= 0.04045
						? part / 12.92
						: ((part + 0.055) / 1.055) ** 2.4;
				},
			);
			return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
		};
		return Math.min(
			...texts.map((node) => {
				const behind: string[] = [];
				for (let box = node.parentElement; box; box = box.parentElement)
					behind.unshift(getComputedStyle(box).backgroundColor);
				const back = luminance(behind);
				const text = luminance([...behind, getComputedStyle(node).color]);
				return (Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05);
			}),
		);
	});
}
