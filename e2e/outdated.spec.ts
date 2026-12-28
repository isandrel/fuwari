import { expect, type Page, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";
import { loadDesign } from "../src/plugins/visual-blocks/design";

const guide = "/posts/setting-up-nodewarden-on-cloudflare-workers/";
const { after } = loadDesign().outdated;
const DAY_MS = 24 * 60 * 60 * 1000;

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

const note = (page: Page) => page.locator("post-age");

/** Opens a page as many days after its date as the reader comes. */
async function openAfter(page: Page, address: string, days: number) {
	await page.goto(address);
	const from = await note(page).getAttribute("data-from");
	await page.clock.setFixedTime(Date.parse(from ?? "") + days * DAY_MS);
	await page.reload();
}

test("a guide warns the reader once it is old", async ({ page }, {
	project,
}) => {
	await openAfter(page, guide, after - 1);
	await expect(note(page)).toBeHidden();

	await openAfter(page, guide, 250);
	await expect(note(page)).toHaveText(/last updated 8 months ago\./);
	const { width } = page.viewportSize() ?? { width: 0 };
	const box = await note(page).boundingBox();
	expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
	for (const isDark of [false, true]) {
		await page.evaluate(
			(isDark) => document.documentElement.classList.toggle("dark", isDark),
			isDark,
		);
		await page.screenshot({
			path: `test-results/pictures/${project.name}/outdated-${isDark ? "dark" : "light"}.jpg`,
			quality: 80,
			type: "jpeg",
		});
	}

	await openAfter(page, guide, 800);
	await expect(note(page)).toContainText("2 years ago");
});

test("the note also shows after a move from another page", async ({ page }) => {
	await page.goto(`http://localhost:${draftPort}/archive/`);
	await page
		.locator('a[href="/posts/draft/"]')
		.first()
		.evaluate((link: HTMLElement) => link.click());
	await expect(note(page)).toContainText("years ago");
});

test("a post with a view has no note", async ({ page }) => {
	await page.goto("/posts/agent-distraction/");
	await expect(page.locator("h1, .markdown-content").first()).toBeVisible();
	await expect(note(page)).toHaveCount(0);
});
