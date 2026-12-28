import { expect, type Locator, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";
import { SMALLEST_CONTRAST, weakestContrast } from "./contrast";

const examples = `http://localhost:${draftPort}/posts/visual-blocks/`;

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
	await page.goto(examples);
});

/** Kept with the pictures of the pages, for the states that those do not show. */
const takePicture = (block: Locator, device: string, name: string) =>
	block.screenshot({
		animations: "disabled",
		path: `test-results/pictures/${device}/${name}.jpg`,
		quality: 70,
		scale: "css",
		style: "astro-dev-toolbar { display: none }",
		type: "jpeg",
	});

const isFaded = (item: Locator) =>
	item.evaluate((node) => Number(getComputedStyle(node).opacity) < 0.5);

test("a press on a name in the legend shows its bars alone", async ({
	page,
	hasTouch,
}, { project }) => {
	const bars = page.locator(".vb-bars:has(.vb-key)");
	const names = bars.getByRole("button");
	await expect(names).toHaveText(["People", "Machines", "Outside"]);
	const items = bars.getByRole("listitem");
	const faded = async () => {
		const all = await items.all();
		return Promise.all(all.map(isFaded));
	};
	expect(await faded()).toEqual(Array(6).fill(false));

	const machines = names.nth(1);
	await (hasTouch ? machines.tap() : machines.click());
	await expect(machines).toHaveAttribute("aria-pressed", "true");
	await expect.poll(faded).toEqual([true, true, false, false, true, true]);
	await takePicture(bars, project.name, "bars-legend-pressed");

	// The card of a faded bar can be read, because its bar comes back with it.
	const first = items.first().locator(".vb-track");
	await (hasTouch ? first.tap() : first.hover());
	await expect(bars.locator(".vb-detail").first()).toBeVisible();
	await expect.poll(() => isFaded(items.first())).toBe(false);
	const title = page.getByRole("heading", { level: 1 });
	await (hasTouch ? title.tap() : title.hover());
	await expect.poll(faded).toEqual([true, true, false, false, true, true]);

	// Another name takes its place, and a second press brings all of them back.
	await names.first().focus();
	await page.keyboard.press("Enter");
	await expect(machines).toHaveAttribute("aria-pressed", "false");
	await expect.poll(faded).toEqual([false, false, true, true, true, true]);
	await page.keyboard.press("Enter");
	await expect.poll(faded).toEqual(Array(6).fill(false));
});

test("each kind has its color in the legend and in the bars", async ({
	page,
}) => {
	const bars = page.locator(".vb-bars:has(.vb-key)");
	const colorsOf = (parts: Locator) =>
		parts.evaluateAll((nodes) =>
			nodes.map((node) => getComputedStyle(node).backgroundColor),
		);
	const [people, machines, outside] = await colorsOf(
		bars.locator(".vb-swatch"),
	);
	expect(new Set([people, machines, outside]).size).toBe(3);
	expect(await colorsOf(bars.locator(".vb-fill"))).toEqual([
		people,
		people,
		machines,
		machines,
		outside,
		outside,
	]);
});

test("the detail of a bar opens under the pointer, a finger and the Tab key", async ({
	page,
	hasTouch,
	browserName,
}, { project }) => {
	const bars = page.locator(".vb-bars:has(.vb-detail)");
	await expect(bars).toHaveAttribute("data-ready", "");
	const items = bars.getByRole("listitem");
	const cards = bars.locator(".vb-detail");
	await expect(cards).toHaveCount(5);
	await expect(cards.first()).toBeHidden();

	for (const index of [0, 3, 4]) {
		const track = items.nth(index).locator(".vb-track");
		await (hasTouch ? track.tap() : track.hover());
		await expect(cards.nth(index)).toBeVisible();
		await expect(bars.locator(".vb-detail:visible")).toHaveCount(1);
		const inside = await cards.nth(index).evaluate((card) => {
			const chart = card.closest(".vb")?.getBoundingClientRect();
			const { left, right, top, bottom } = card.getBoundingClientRect();
			return (
				chart &&
				left >= chart.left &&
				right <= chart.right &&
				top >= chart.top &&
				bottom <= chart.bottom
			);
		});
		expect(inside, `card ${index} stays in the chart`).toBe(true);
		await takePicture(bars, project.name, `bars-detail-${index}`);
	}
	const title = page.getByRole("heading", { level: 1 });
	await (hasTouch ? title.tap() : title.hover());
	await expect(bars.locator(".vb-detail:visible")).toHaveCount(0);

	await items.first().focus();
	await expect(cards.first()).toBeVisible();
	// Safari leaves plain items out of the Tab order unless the reader changes a setting.
	if (browserName === "webkit") return;
	await page.keyboard.press("Tab");
	await expect(cards.nth(1)).toBeVisible();
	await expect(cards.first()).toBeHidden();
});

test("on paper the details stand under their bars", async ({ page }) => {
	await page.emulateMedia({ media: "print" });
	const cards = page.locator(".vb-bars .vb-detail");
	for (const card of await cards.all()) await expect(card).toBeVisible();
	await expect(cards.first()).toHaveCSS("position", "static");
});

test("the words of a pointer stand over their part of the split", async ({
	page,
}, { project }) => {
	const split = page.locator(".vb-split:has(.vb-pointer)");
	const distance = await split.evaluate((block) => {
		const box = block.querySelector(".vb-pointer p")?.getBoundingClientRect();
		const part = block
			.querySelector(".vb-focus .vb-part")
			?.getBoundingClientRect();
		if (!box || !part) throw new Error("No pointer");
		const at = Number(
			getComputedStyle(
				block.querySelector(".vb-pointer") as Element,
			).getPropertyValue("--vb-at"),
		);
		return Math.abs(
			box.left + (box.width * at) / 100 - (part.left + part.width / 2),
		);
	});
	expect(distance).toBeLessThan(3);
	await takePicture(split, project.name, "split-pointer");
});

for (const theme of ["light", "dark"])
	test(`the new text keeps its contrast in ${theme} mode`, async ({ page }) => {
		await page.evaluate((value) => localStorage.setItem("theme", value), theme);
		await page.reload();
		await page.locator(".vb-bars:has(.vb-detail) li").first().focus();
		expect(
			await weakestContrast(
				page,
				".vb :is(.vb-key, .vb-hint, .vb-side, .vb-pointer p, .vb-pointer strong, .vb-title strong, .vb-detail-head, .vb-detail-head span)",
			),
		).toBeGreaterThanOrEqual(SMALLEST_CONTRAST);
	});
