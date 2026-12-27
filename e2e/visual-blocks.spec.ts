import { expect, test } from "@playwright/test";
import { h } from "hastscript";
import { draftPort } from "../playwright.config";
import { umamiConfig, visualBlocksConfig } from "../src/config";
import { visualBlocks } from "../src/plugins/rehype-component-visual-blocks.mjs";

const blocks = visualBlocks({ ...visualBlocksConfig, locale: "en" });

// The examples are a draft, so they come from the development server.
const origin = `http://localhost:${draftPort}`;
const examples = `${origin}/posts/visual-blocks/`;

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

for (const theme of ["light", "dark"]) {
	test(`blocks fit the page in ${theme} mode`, async ({ page }, testInfo) => {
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
		await page.locator("#post-container").screenshot({
			animations: "disabled",
			path: `test-results/pictures/visual-blocks-${theme}-${testInfo.project.name}.png`,
			style: "astro-dev-toolbar { display: none }",
		});

		const outside = await page.locator(".vb").evaluateAll((blocks) =>
			blocks.flatMap((block) => {
				const edge = block.getBoundingClientRect();
				return [...block.querySelectorAll("*")]
					.filter((element) => {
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
	const widths = await page
		.locator(".vb-whole span")
		.evaluateAll((parts) =>
			parts.map((part) => part.getBoundingClientRect().width),
		);
	expect(widths[0] / widths[1]).toBeCloseTo(57 / 31, 1);
	const colors = await page
		.locator(".vb-whole span")
		.evaluateAll((parts) =>
			parts.map((part) => getComputedStyle(part).backgroundColor),
		);
	expect(new Set(colors).size).toBe(colors.length);
	await expect(page.locator(".vb-share")).toHaveText([
		"↓ 13%",
		"↓ 6%",
		"↓ 83%",
	]);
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
		expect(new Set(tops).size).toBe(isPhone ? tops.length : 1);
	}
});

test("four items never leave one alone in a row", async ({ page }) => {
	await page.goto(examples);
	for (const selector of [".vb-stats > ul", ".vb-split ul"]) {
		const tops = await page
			.locator(`${selector} > li`)
			.evaluateAll((items) =>
				items.map((item) => Math.round(item.getBoundingClientRect().top)),
			);
		expect(tops).toHaveLength(4);
		const perRow = tops.filter((top) => top === tops[0]).length;
		expect([1, 2, 4]).toContain(perRow);
	}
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
	expect(feed).not.toMatch(
		new RegExp(`:::(${Object.keys(blocks).join("|")})\\[`),
	);
});

const table = (...rows: string[][]) =>
	h("table", [
		h(
			"tbody",
			rows.map((cells) =>
				h(
					"tr",
					cells.map((cell) => h("td", cell)),
				),
			),
		),
	]);

test("settings change the limits and the number format", () => {
	const { funnel, split } = visualBlocks({
		colors: [
			{ hue: 0, light: 0.5, dark: 0.7 },
			{ hue: 90, light: 0.6, dark: 0.6 },
		],
		split: { tolerance: 0 },
		funnel: { shareDigits: 1 },
		locale: "tr",
	});
	expect(() => split({}, [table(["A", "50%"], ["B", "49%"])])).toThrow(
		"adds up to 99%",
	);
	expect(() =>
		split({}, [table(["A", "50%"], ["B", "30%"], ["C", "20%"])]),
	).toThrow("up to 2 parts");
	expect(
		JSON.stringify(funnel({}, [table(["A", "80"], ["B", "10"])])),
	).toContain("↓ %10");
});

test("wrong data stops the build with a reason", () => {
	const { bars, cards, funnel, split, takeaways } = blocks;
	const list = () => h("ul", [h("li", "No bold name")]);

	expect(() => bars({}, [table(["A", "many"])])).toThrow("cannot read");
	expect(() => bars({}, [table(["A", "-5%"])])).toThrow("cannot read");
	expect(() => bars({}, [table(["A", "5%"], ["B", "5 s"])])).toThrow(
		"mixes units",
	);
	expect(() => bars({}, [table(["A", "5", "6", "7"])])).toThrow(
		"outside its range",
	);
	expect(() => bars({ unit: "%" }, [table(["A", "5"])])).toThrow("no options");
	expect(() => split({}, [table(["A", "50%"], ["B", "20%"])])).toThrow(
		"adds up to 70%",
	);
	expect(() => bars({}, [list()])).toThrow("must start with a <table>");
	expect(() => funnel({}, [table(["A", "5"], ["B", "6"])])).toThrow("goes up");
	expect(() => cards({}, [list()])).toThrow("bold name");
	expect(() => takeaways({}, [list()])).toThrow("needs a title");
});
