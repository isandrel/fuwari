import { expect, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";
import { blocks } from "../src/plugins/visual-blocks/blocks";

// The examples are a draft, so they come from the development server.
const origin = `http://localhost:${draftPort}`;
const examples = `${origin}/posts/visual-blocks/`;

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

for (const theme of ["light", "dark"]) {
	test(`blocks fit the page in ${theme} mode`, async ({ page }) => {
		await page.addInitScript(
			(value) => localStorage.setItem("theme", value),
			theme,
		);
		await page.goto(examples);
		for (const name of Object.keys(blocks))
			await expect(page.locator(`.vb-${name}`).first()).toBeVisible();
		await expect(page.locator("html")).toHaveClass(
			theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/,
		);
		const outside = await page.locator(".vb").evaluateAll((blocks) =>
			blocks.flatMap((block) => {
				const edge = block.getBoundingClientRect();
				return [...block.querySelectorAll("*")]
					.filter((element) => {
						// A wide table scrolls in its box.
						if (element.closest(".vb-scroll > *")) return false;
						const box = element.getBoundingClientRect();
						return (
							box.width > 0 &&
							(box.left < edge.left - 1 || box.right > edge.right + 1)
						);
					})
					.map((element) => `${element.className}: ${element.textContent}`);
			}),
		);
		expect(outside).toEqual([]);
	});
}

test("charts are drawn to scale", async ({ page }) => {
	await page.goto(examples);
	const share = (block: string, row: number, part: string) =>
		page
			.locator(block)
			.first()
			.locator("li")
			.nth(row)
			.evaluate((item, selector) => {
				const track = item.querySelector(".vb-track");
				const mark = item.querySelector(selector);
				if (!track || !mark) throw new Error(`No ${selector}`);
				return (
					mark.getBoundingClientRect().width /
					track.getBoundingClientRect().width
				);
			}, part);
	// The longest range ends at 126%.
	expect(await share(".vb-bars", 1, ".vb-fill")).toBeCloseTo(77 / 126, 2);
	expect(await share(".vb-bars", 1, ".vb-range")).toBeCloseTo(36 / 126, 2);
	expect(await share(".vb-funnel", 1, ".vb-fill")).toBeCloseTo(0.13, 2);
	const parts = page.locator(".vb-split").first().locator(".vb-part");
	const widths = await parts.evaluateAll((parts) =>
		parts.map((part) => part.getBoundingClientRect().width),
	);
	expect(widths[0] / widths[1]).toBeCloseTo(57 / 31, 1);
	const colors = await parts.evaluateAll((parts) =>
		parts.map((part) => getComputedStyle(part).backgroundColor),
	);
	expect(new Set(colors).size).toBe(colors.length);
	await expect(
		page.locator(".vb-funnel").first().locator(".vb-share"),
	).toHaveText(["↓ 13%", "↓ 6%", "↓ 83%"]);
});

test("a trend is drawn to scale and names its note", async ({ page }) => {
	await page.goto(examples);
	const trend = page.locator(".vb-trend").first();
	const heights = await trend.locator(".vb-dot").evaluateAll((dots) => {
		const area = dots[0].closest(".vb-area")?.getBoundingClientRect();
		if (!area) throw new Error("No area");
		return dots.map((dot) => {
			const { top, height } = dot.getBoundingClientRect();
			return (area.bottom - top - height / 2) / area.height;
		});
	});
	// From 0 to 30: Week 1 has 26 hours and Week 8 has 15.
	expect(heights[0]).toBeCloseTo(26 / 30, 1);
	expect(heights[7]).toBeCloseTo(15 / 30, 1);
	await expect(trend.locator(".vb-note")).toBeVisible();
	await expect(trend.getByRole("listitem").nth(2)).toHaveText(
		"A limit on open items Week 3 24 h",
	);
});

test("a comparison is a table with aligned columns", async ({ page }) => {
	await page.goto(examples);
	const table = page.locator(".vb-compare").first().getByRole("table");
	await expect(table.getByRole("columnheader")).toHaveText(["Small", "Large"]);
	await expect(table.getByRole("rowheader")).toHaveText([
		"Median time to merge",
		"Comments for each review",
		"Good for",
	]);
	const lefts = await table
		.locator("[data-tone]:nth-child(3)")
		.evaluateAll((cells) =>
			cells.map((cell) => cell.getBoundingClientRect().left),
		);
	expect(new Set(lefts.map(Math.round)).size).toBe(1);
});

test("neighbors differ in color and follow the theme color", async ({
	page,
}) => {
	await page.goto(examples);
	const colors = () =>
		page
			.locator(".vb-cards")
			.first()
			.locator("ul > li")
			.evaluateAll((cards) =>
				cards.map((card) => getComputedStyle(card).backgroundColor),
			);
	const before = await colors();
	expect(new Set(before).size).toBe(before.length);
	await page.evaluate(() =>
		document.documentElement.style.setProperty("--hue", "20"),
	);
	await expect.poll(async () => (await colors())[0]).not.toBe(before[0]);
	expect(new Set(await colors()).size).toBe(before.length);
});

test("cards stack on a phone and sit side by side on wider screens", async ({
	page,
}) => {
	const isPhone = (page.viewportSize()?.width ?? 0) < 600;
	await page.goto(examples);
	for (const block of await page.locator(".vb-cards").all()) {
		const tops = await block
			.locator("ul > li")
			.evaluateAll((cards) =>
				cards.map((card) => card.getBoundingClientRect().top),
			);
		const columns = await block
			.locator("ul")
			.first()
			.evaluate((list) =>
				getComputedStyle(list).getPropertyValue("--vb-columns"),
			);
		const isStacked = isPhone || columns === "1";
		expect(new Set(tops).size).toBe(isStacked ? tops.length : 1);
	}
});

test("four items never leave one alone in a row", async ({ page }) => {
	await page.goto(examples);
	for (const selector of [".vb-stats ul", ".vb-split ul"]) {
		const tops = await page
			.locator(selector)
			.first()
			.locator("> li")
			.evaluateAll((items) =>
				items.map((item) => Math.round(item.getBoundingClientRect().top)),
			);
		expect(tops).toHaveLength(4);
		const perRow = tops.filter((top) => top === tops[0]).length;
		expect([1, 2, 4]).toContain(perRow);
	}
});

test("a prompt wraps, and the copy button gives its lines back", async ({
	page,
	context,
	browserName,
}) => {
	test.skip(browserName !== "chromium", "only Chromium lets a test read it");
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await page.goto(examples);
	const prompt = page.locator("figure.frame", {
		hasText: "what are we waiting for",
	});
	await prompt.first().hover();
	await prompt.first().locator(".copy-btn").click();
	const copied = await page.evaluate(() => navigator.clipboard.readText());
	expect(copied.split("\n")).toHaveLength(5);
	expect(copied).toContain("a person, a check, or a decision.\n\n- Name");
	const fits = await prompt
		.first()
		.locator("pre")
		.evaluate((box) => box.scrollWidth <= box.clientWidth + 1);
	expect(fits).toBe(true);
	await expect(prompt.first().locator(".prompt-blank")).toHaveText(
		"<your review queue>",
	);
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("every label and number can be read", async ({ page }) => {
		await page.goto(examples);
		await expect(page.locator(".vb-bars li").nth(1)).toHaveText(
			"Medium +77% 60%–96%",
		);
		await expect(page.locator(".vb-split li").first()).toHaveText(
			"57% Waiting in a queue A limit on open items helps.",
		);
		await expect(page.locator(".vb-funnel li").nth(1)).toHaveText(
			"↓ 13% Put something in the cart 1,300",
		);
		for (const block of await page.locator(".vb").all())
			await expect(block).toBeVisible();
	});
});

test("the feed holds the data as plain tables and lists", async ({
	request,
}) => {
	const feed = await (await request.get(`${origin}/rss.xml`)).text();
	expect(feed).toContain("Large batches took longer");
	// The guide shows how a block is written, and its samples stay as they are.
	const text = feed.replace(/&lt;pre&gt;.*?&lt;\/pre&gt;/gs, "");
	expect(text).not.toMatch(
		new RegExp(`:::(${Object.keys(blocks).join("|")})(\\[|\\n)`),
	);
});

test("a folded table opens under its title and shows its rows", async ({
	page,
}) => {
	await page.goto(examples);
	const table = page.locator(".vb-table:has(.vb-fold)");
	const row = table.locator("tbody tr").last();
	await expect(table.locator("summary")).toHaveText(/Every folder.*5/);
	await expect(row).toBeHidden();
	await table.locator("summary").focus();
	await page.keyboard.press("Enter");
	await expect(row).toBeVisible();
	await table.locator("summary").click();
	await expect(row).toBeHidden();
});
