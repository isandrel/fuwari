import { expect, type Locator, type Page, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";

const post = "/posts/your-ai-product-gets-one-surprise/";
/** The examples are a draft, so they come from the development server. */
const example = `http://localhost:${draftPort}/posts/visual-blocks/`;

/** The WCAG minimum for normal text. */
const SMALLEST_CONTRAST = 4.5;

const sample = (page: Page, title: string) =>
	page.getByRole("figure", { name: title });
const color = (element: Locator) =>
	element.evaluate((node) => getComputedStyle(node).color);

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

/** What is outside its frame, and the lowest contrast, in every sample of the page. */
function inspect(page: Page) {
	return page.locator(".vb-embed > div").evaluateAll((hosts) => {
		const context = Object.assign(document.createElement("canvas"), {
			width: 1,
			height: 1,
		}).getContext("2d", { willReadFrequently: true });
		if (!context) throw new Error("No canvas");
		/** Paints the colors on top of each other and measures the result. */
		const luminance = (colors: string[]) => {
			for (const value of colors) {
				context.fillStyle = value;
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
		const outside: string[] = [];
		let contrast = 21;
		let texts = 0;
		for (const host of hosts) {
			const root = host.shadowRoot;
			if (!root) throw new Error("A sample is not open");
			const edge = host.getBoundingClientRect();
			for (const node of root.querySelectorAll(":not(style)")) {
				const box = node.getBoundingClientRect();
				if (box.width === 0) continue;
				if (box.left < edge.left - 1 || box.right > edge.right + 1)
					outside.push(`${node.tagName}: ${node.textContent?.trim()}`);
				if (
					node.scrollWidth > node.clientWidth + 1 &&
					getComputedStyle(node).display !== "inline" &&
					!(node instanceof SVGElement)
				)
					outside.push(`${node.tagName} is too narrow for its content`);
				const own = [...node.childNodes].some(
					(child) =>
						child.nodeType === Node.TEXT_NODE && child.nodeValue?.trim(),
				);
				if (!own || !node.checkVisibility({ visibilityProperty: true }))
					continue;
				if (node instanceof SVGElement) continue;
				texts += 1;
				const behind: string[] = [];
				for (
					let at: Element | null = node;
					at;
					at = at.parentElement ?? (at.getRootNode() as ShadowRoot).host ?? null
				)
					behind.unshift(getComputedStyle(at).backgroundColor);
				const back = luminance(behind);
				const text = luminance([...behind, getComputedStyle(node).color]);
				contrast = Math.min(
					contrast,
					(Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05),
				);
			}
		}
		return { outside, contrast, texts };
	});
}

for (const theme of ["light", "dark"])
	for (const address of [post, example])
		test(`samples on ${address} can be read in ${theme} mode`, async ({
			page,
		}) => {
			await page.addInitScript(
				(value) => localStorage.setItem("theme", value),
				theme,
			);
			await page.goto(address);
			const { outside, contrast, texts } = await inspect(page);
			expect(texts).toBeGreaterThan(0);
			expect(outside).toEqual([]);
			expect(contrast).toBeGreaterThanOrEqual(SMALLEST_CONTRAST);
		});

test("a sample follows the switch between light and dark", async ({ page }) => {
	await page.emulateMedia({ colorScheme: "light" });
	await page.addInitScript(() => {
		localStorage.theme ??= "light";
	});
	await page.goto(post);
	const text = sample(page, "One question, two shapes").locator(".answer");
	const light = await color(text);
	await page.locator("#scheme-switch").click();
	await expect.poll(() => color(text)).not.toBe(light);
});

test("a sample is there after a change of page without a reload", async ({
	page,
}) => {
	await page.goto("/archive/");
	await page.evaluate(() => {
		document.body.dataset.sameLoad = "yes";
	});
	await page.locator(`main a[href="${post}"]`).first().click();
	await expect(
		sample(page, "What one hidden button costs").getByText(
			"Before: New chat takes one tap",
		),
	).toBeVisible();
	await expect(page.locator(".vb-embed template")).toHaveCount(0);
	await expect(page.locator("body")).toHaveAttribute("data-same-load", "yes");
});

test("a tick stays while the rest of the answer arrives", async ({ page }) => {
	await page.goto(post);
	const answer = sample(page, "A tick must survive the rest of the answer");
	const { height } = (await answer.boundingBox()) ?? { height: 0 };
	const jacket = answer.getByLabel("Rain jacket");
	await expect(jacket).toBeHidden();
	await answer.getByLabel("Water").check();
	await answer.locator(".switch label", { hasText: "All" }).click();
	await expect(jacket).toBeVisible();
	await expect(answer.getByLabel("Water")).toBeChecked();
	expect((await answer.boundingBox())?.height).toBeCloseTo(height, 0);
});

test("each choice shows its own answer", async ({ page }) => {
	await page.goto(post);
	const phones = sample(page, "Find New chat three times");
	const time = phones.getByText("That is the usual time for the loop.");
	const list = phones.getByText("Pack light.");
	for (const [choice, shown, hidden] of [
		["2", list, time],
		["3", time, list],
	] as const) {
		await phones.locator(".switch label", { hasText: choice }).click();
		await expect(shown.first()).toBeVisible();
		await expect(hidden.first()).toBeHidden();
	}
});

test("the number of guests changes by keyboard", async ({ page }) => {
	await page.goto(post);
	const plans = sample(page, "Two lines, one number");
	const apart = plans.getByText("75 g apart", { exact: true });
	await expect(apart).toBeVisible();
	await plans.getByRole("radio", { name: "5" }).focus();
	await page.keyboard.press("ArrowRight");
	await expect(plans.getByText("They agree, by luck")).toBeVisible();
	await expect(apart).toBeHidden();
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("the samples are there and work", async ({ page }) => {
		await page.goto(post);
		const plans = sample(page, "Two lines, one number");
		await plans.getByText("6", { exact: true }).click();
		await expect(plans.getByText("They agree, by luck")).toBeVisible();
	});
});

test("the feed names a sample and holds its caption", async ({ request }) => {
	const feed = await (await request.get("/rss.xml")).text();
	expect(feed).toContain("Two lines, one number");
	expect(feed).toContain("With six, both versions look right");
	expect(feed).not.toContain(":::embed[Two lines");
});
