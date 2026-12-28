import { expect, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";
import { loadDesign } from "../src/plugins/visual-blocks/design";

// The example of a series is made of drafts, so it comes from the development server.
const origin = `http://localhost:${draftPort}`;
const { names } = loadDesign().series;

test("a post shows its place in a series and leads to the other parts", async ({
	page,
}, { project }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
	await page.goto(`${origin}/posts/example-my-take/`);
	const list = page.getByRole("navigation", { name: names.example });
	await expect(list.getByRole("listitem")).toHaveText([
		"Example of Reading Notes",
		"Example of My Take",
	]);
	await expect(list.locator('[aria-current="page"]')).toHaveText(
		"Example of My Take",
	);

	const place = page.getByRole("link", { name: "Part 2 of 2" });
	const box = await place.boundingBox();
	expect(Math.round(box?.height ?? 0)).toBeGreaterThanOrEqual(24);
	await place.click();
	await expect(list).toBeInViewport();
	await page.screenshot({
		path: `test-results/pictures/${project.name}/series.jpg`,
		quality: 80,
		type: "jpeg",
	});

	await list.getByRole("link").click();
	await expect(page).toHaveURL(`${origin}/posts/example-reading-notes/`);
	await expect(page.getByRole("link", { name: "Part 1 of 2" })).toBeVisible();
});

test("no published post tells of the example", async ({ request }) => {
	const text = await (await request.get("/llms.txt")).text();
	expect(text).not.toContain("example-my-take");
	expect(await (await request.get("/rss.xml")).text()).not.toContain(
		names.example,
	);
});
