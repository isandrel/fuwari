import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { publishedPaths } from "../scripts/drafts.mjs";
import { loadDesign } from "../src/plugins/visual-blocks/design";

const { width, height, border, padding } = loadDesign().share;

test("each page has a picture that can be read", async ({ page, request }, {
	project,
}) => {
	test.skip(project.name !== "desktop", "The picture is the same everywhere");
	mkdirSync("test-results/pictures/share", { recursive: true });
	const seen = new Set<string>();
	for (const path of ["/", ...(await publishedPaths())]) {
		const html = await (await request.get(path)).text();
		const address = html.match(/property="og:image" content="([^"]+)"/)?.[1];
		expect(address, path).toBeTruthy();
		const { pathname } = new URL(address as string);
		const answer = await request.get(pathname);
		expect(answer.headers()["content-type"], path).toBe("image/png");
		const file = await answer.body();
		seen.add(file.toString("base64"));
		writeFileSync(
			`test-results/pictures/share/${pathname.split("/").at(-1)}`,
			file,
		);

		/** How much ink is where the title stands, and in the empty edge of the card. */
		const ink = await page.evaluate(
			async ({ source, width, height, border, padding }) => {
				const image = new Image();
				image.src = source;
				await image.decode();
				const context = Object.assign(document.createElement("canvas"), {
					width,
					height,
				}).getContext("2d");
				if (!context) throw new Error("No canvas");
				context.drawImage(image, 0, 0);
				const dark = (x: number, y: number, w: number, h: number) => {
					const { data } = context.getImageData(x, y, w, h);
					let count = 0;
					for (let i = 0; i < data.length; i += 4)
						if (data[i] + data[i + 1] + data[i + 2] < 300) count++;
					return count / (w * h);
				};
				const start = border + padding;
				return {
					size: [image.width, image.height],
					title: dark(start, start, width - 2 * start, height / 2 - start),
					right: dark(width - start + 2, 0, start - 2, height),
					below: dark(0, height - start + 2, width, start - 2),
				};
			},
			{
				source: `data:image/png;base64,${file.toString("base64")}`,
				width,
				height,
				border,
				padding,
			},
		);
		expect(ink.size, path).toEqual([width, height]);
		expect(ink.title, `${path}: the title is there`).toBeGreaterThan(0.01);
		expect(ink.right, `${path}: nothing runs out of the card`).toBe(0);
		expect(ink.below, `${path}: nothing runs out of the card`).toBe(0);
	}
	expect(seen.size).toBe((await publishedPaths()).length + 1);
});
