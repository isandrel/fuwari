import { expect, type Locator, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";

const examples = `http://localhost:${draftPort}/posts/visual-blocks/`;

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

const opacity = (part: Locator) =>
	part.evaluate((node) => Number(getComputedStyle(node).opacity));

test("the bar under the pointer or the finger stands out", async ({
	page,
	hasTouch,
}) => {
	await page.goto(examples);
	const bars = page.locator(".vb-bars").first();
	await expect(bars).toHaveAttribute("data-ready", "");
	const item = bars.getByRole("listitem").nth(1);
	const tracks = bars.locator(".vb-track");
	expect(await opacity(tracks.first())).toBe(1);
	await (hasTouch ? item.tap() : item.hover());
	await expect.poll(() => opacity(tracks.first())).toBeCloseTo(0.35, 2);
	expect(await opacity(tracks.nth(1))).toBe(1);

	const title = page.getByRole("heading", { level: 1 });
	await (hasTouch ? title.tap() : title.hover());
	await expect.poll(() => opacity(tracks.first())).toBe(1);
});

test("a part of a split and its explanation stand out together", async ({
	page,
	hasTouch,
}) => {
	await page.goto(examples);
	const split = page.locator(".vb-split").first();
	await expect(split).toHaveAttribute("data-ready", "");
	const parts = split.locator(".vb-part");
	await (hasTouch ? parts.first().tap() : parts.first().hover());
	const swatches = split.locator(".vb-swatch");
	await expect.poll(() => opacity(swatches.nth(1))).toBeCloseTo(0.35, 2);
	expect(await opacity(swatches.first())).toBe(1);
});

test("every point of a trend can be read", async ({ page, hasTouch }) => {
	await page.goto(examples);
	const trend = page.locator(".vb-trend").first();
	await expect(trend).toHaveAttribute("data-ready", "");
	const points = trend.getByRole("listitem");
	const isShown = (index: number) =>
		points
			.nth(index)
			.locator(".vb-point-text")
			.evaluate((text) => {
				const { clipPath, opacity } = getComputedStyle(text);
				return clipPath === "none" && opacity === "1";
			});
	expect(await isShown(0)).toBe(true);
	expect(await isShown(4)).toBe(false);

	await (hasTouch ? points.nth(4).tap() : points.nth(4).hover());
	await expect.poll(() => isShown(4)).toBe(true);
	await expect.poll(() => isShown(0)).toBe(false);
	const title = page.getByRole("heading", { level: 1 });
	await (hasTouch ? title.tap() : title.hover());
	await expect.poll(() => isShown(4)).toBe(false);

	await points.last().focus();
	await page.keyboard.press("ArrowLeft");
	await expect(points.nth(6)).toBeFocused();
	await expect.poll(() => isShown(6)).toBe(true);
	await page.keyboard.press("Home");
	await expect(points.first()).toBeFocused();
	await expect(trend.locator('li[tabindex="0"]')).toHaveCount(1);
});

test.describe("with motion", () => {
	test.use({ contextOptions: { reducedMotion: "no-preference" } });

	test("a block is drawn once, when it comes into view", async ({ page }) => {
		await page.goto(examples);
		const bars = page.locator(".vb-bars").first();
		await expect(bars).toHaveAttribute("data-enter", "waiting");
		const height = await bars.evaluate((block) => block.clientHeight);
		await bars.scrollIntoViewIfNeeded();
		await page.evaluate(() => window.scrollBy(0, 200));
		await expect(bars).toHaveAttribute("data-enter", "");
		await expect
			.poll(() =>
				bars
					.locator(".vb-fill")
					.first()
					.evaluate(
						(fill) => new DOMMatrix(getComputedStyle(fill).transform).a,
					),
			)
			.toBe(1);
		expect(await bars.evaluate((block) => block.clientHeight)).toBe(height);
	});

	test("figures end at the number in the post", async ({ page }) => {
		await page.goto(examples);
		const stats = page.locator(".vb-stats").first();
		const names = await stats.locator(".vb-name").allTextContents();
		await stats.scrollIntoViewIfNeeded();
		await expect(stats).toHaveAttribute("data-enter", "");
		await expect(stats.locator(".vb-name")).toHaveText(names);
		await expect(stats.locator(".vb-name").first()).not.toHaveAttribute(
			"style",
			/height/,
		);
	});
});

test("nothing moves for a reader who asked for less motion", async ({
	page,
}) => {
	await page.goto(examples);
	await expect(page.locator(".vb-bars").first()).toHaveAttribute(
		"data-ready",
		"",
	);
	await expect(page.locator('.vb[data-enter="waiting"]')).toHaveCount(0);
});
