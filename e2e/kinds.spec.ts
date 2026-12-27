import { expect, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";

// The examples are drafts, so they come from the development server.
const origin = `http://localhost:${draftPort}`;
const examples = [
	["example-reading-notes", "Reading notes", ".vb-read"],
	["example-my-take", "My take", ".vb-claim"],
];

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

for (const [slug, label, opening] of examples)
	test(`${label}: the kind shows on the first screen`, async ({ page }, {
		project,
	}) => {
		await page.goto(`${origin}/posts/${slug}/`);
		await expect(page.locator("#post-container .post-kind")).toHaveText(label);
		await expect(page.locator("#post-container .post-kind")).toBeInViewport();
		await expect(page.locator(opening)).toBeInViewport();
		await page.screenshot({
			path: `test-results/pictures/${project.name}/${slug}-top.jpg`,
			quality: 80,
			type: "jpeg",
		});
	});

test("the archive marks each kind, and leaves other posts alone", async ({
	page,
}, { project }) => {
	await page.goto(`${origin}/archive/`);
	for (const [slug, label] of examples) {
		const row = page.locator(`main a[href="/posts/${slug}/"]`);
		await expect(row.getByRole("img", { name: label })).toBeVisible();
	}
	await expect(
		page.locator('main a[href="/posts/visual-blocks/"] .post-kind'),
	).toHaveCount(0);
	await page.screenshot({
		path: `test-results/pictures/${project.name}/archive.jpg`,
		quality: 80,
		type: "jpeg",
	});
});

test("a short intro stands above the card of what was read", async ({
	page,
}) => {
	await page.goto(`${origin}/posts/example-reading-notes/`);
	const intro = page.getByText("Notes on a study of where work waits");
	await expect(intro).toBeInViewport();
	const [above, card] = await Promise.all([
		intro.boundingBox(),
		page.locator(".vb-read").boundingBox(),
	]);
	if (!above || !card) throw new Error("The intro or the card is missing");
	expect(above.y + above.height).toBeLessThanOrEqual(card.y);
});
