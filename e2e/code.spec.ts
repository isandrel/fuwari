import { expect, type Page, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";
import { SMALLEST_CONTRAST, weakestContrast } from "./contrast";
import { findStrips } from "./strips";

const post = "/posts/estimate-the-best-case/";
// Every feature of a code block. A draft, so it comes from the development server.
const examples = `http://localhost:${draftPort}/posts/expressive-code/`;

/** Code in cards, on a published page, and beside ordinary code on a draft. */
const cards = "/posts/make-it-a-check-the-second-time/";
const blocks = `http://localhost:${draftPort}/posts/visual-blocks/`;

/** Colored output keeps the colors of the program that wrote it, where it names them itself. */
const CODE_TEXT = [
	".ec-line .code span",
	".prompt-blank",
	".ln",
	"figcaption .title",
	"summary",
]
	.map((part) => `pre:not([data-language="ansi"]) ${part}`)
	.join()
	.replace('pre:not([data-language="ansi"]) figcaption', "figcaption");

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

const choose = (page: Page, theme: string) =>
	page.addInitScript((value) => {
		localStorage.theme ??= value;
	}, theme);

/** How light the panel is, from 0 to 1, and its hue. */
const panel = (page: Page) =>
	page
		.locator("figure.frame pre")
		.first()
		.evaluate((box) => {
			const [light, , hue] = (
				getComputedStyle(box).backgroundColor.match(/[\d.]+/g) ?? []
			).map(Number);
			return { light, hue };
		});

for (const theme of ["light", "dark"])
	test(`code can be read in ${theme} mode with any theme color`, async ({
		page,
	}, { project }) => {
		await choose(page, theme);
		for (const address of [post, examples]) {
			await page.goto(address);
			for (let hue = 0; hue < 360; hue += 30) {
				await page.evaluate((value) => {
					document.documentElement.style.setProperty("--hue", `${value}`);
				}, hue);
				expect(
					await weakestContrast(page, CODE_TEXT),
					`${address} with the hue ${hue}`,
				).toBeGreaterThanOrEqual(SMALLEST_CONTRAST);
			}
		}
		await page.goto(examples);
		await page.evaluate(() => document.fonts.ready);
		for (const [name, hue] of [
			["code", 250],
			["code-pink", 345],
		] as const) {
			await page.evaluate((value) => {
				document.documentElement.style.setProperty("--hue", `${value}`);
			}, hue);
			await page.screenshot({
				animations: "disabled",
				fullPage: true,
				path: `test-results/pictures/${project.name}/${name}-${theme}.jpg`,
				quality: 60,
				scale: "css",
				type: "jpeg",
			});
		}
	});

test("code follows the switch between light and dark, and the theme color", async ({
	page,
}) => {
	await choose(page, "light");
	await page.goto(post);
	expect((await panel(page)).light).toBeGreaterThan(0.9);
	await page.locator("#scheme-switch").click();
	await expect.poll(async () => (await panel(page)).light).toBeLessThan(0.4);

	await page.getByRole("button", { name: "Display Settings" }).click();
	await page.getByRole("slider", { name: "Theme Color" }).fill("345");
	await expect.poll(async () => (await panel(page)).hue).toBe(345);
	await page.reload();
	expect(await panel(page)).toMatchObject({ hue: 345 });
});

test("closed lines open, and the copy button brings them all", async ({
	page,
	context,
	browserName,
}) => {
	await page.goto(post);
	const code = page.locator("figure.frame", { hasText: "wait_or_work.py" });
	const first = code.getByText("import hashlib");
	await expect(first).toBeHidden();
	await code.getByText("29 collapsed lines").click();
	await expect(first).toBeVisible();

	const button = code.getByRole("button", { name: "Copy code" });
	await code.hover();
	await expect(button).not.toHaveCSS("opacity", "0");
	const [bar, inside] = await Promise.all([
		code.locator(".header").boundingBox(),
		button.boundingBox(),
	]);
	if (!bar || !inside)
		throw new Error("The title bar or the button is missing");
	expect(inside.y + inside.height).toBeLessThanOrEqual(bar.y + bar.height);
	if (browserName !== "chromium") return; // the others hide the clipboard
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await button.click();
	const copied = await page.evaluate(() => navigator.clipboard.readText());
	expect(copied.split("\n")).toHaveLength(40);
	expect(copied).toMatch(/^import hashlib/);
});

for (const theme of ["light", "dark"])
	test(`code in a card looks like code outside it in ${theme} mode`, async ({
		page,
	}) => {
		await choose(page, theme);
		await page.goto(blocks);
		// A title bar changes the upper corners, so only code without one is compared.
		const looks = await page
			.locator("figure.frame:not(.has-title, .is-terminal) pre")
			.evaluateAll((boxes) =>
				boxes.map((box) => {
					const { backgroundColor, border, borderRadius, color } =
						getComputedStyle(box);
					return {
						inCard: box.closest(".vb-cards") !== null,
						look: [backgroundColor, border, borderRadius, color].join(),
					};
				}),
			);
		const of = (inCard: boolean) => [
			...new Set(
				looks.filter((box) => box.inCard === inCard).map(({ look }) => look),
			),
		];
		expect(of(true)).toHaveLength(1);
		expect(of(true)).toEqual(of(false));
	});

test("hidden line numbers leave no strip beside the code", async ({ page }) => {
	await page.goto(cards);
	await expect(page.locator(".vb-cards figure.frame")).toHaveCount(2);
	expect(await findStrips(page)).toEqual([]);

	// What cards did before: the numbers hidden by a style, and their line still there.
	await page.goto(post);
	expect(await findStrips(page)).toEqual([]);
	await page.addStyleTag({
		content: ".expressive-code .ec-line .gutter { display: none }",
	});
	await expect(page.locator(".gutter:visible")).toHaveCount(0);
	expect(await findStrips(page)).toContainEqual(
		expect.stringMatching(/^strip on code: /),
	);
});

test("the copy button works in a card and covers no code", async ({
	page,
	context,
	browserName,
	isMobile,
}) => {
	await page.goto(cards);
	const code = page.locator(".vb-cards figure.frame", {
		hasText: "no-restricted-imports",
	});
	const button = code.getByRole("button", { name: "Copy code" });
	if (isMobile) {
		// No pointer brings it, so it is always there, and the code ends before it.
		await expect(button).toHaveCSS("opacity", "0.8");
		const end = await code
			.locator(".ec-line .code")
			.first()
			.evaluate((line) => {
				const text = document.createRange();
				text.selectNodeContents(line);
				return text.getBoundingClientRect().right;
			});
		const box = await button.boundingBox();
		expect(end).toBeLessThanOrEqual(box?.x ?? 0);
	} else {
		await expect(button).toHaveCSS("opacity", "0");
		await code.hover();
		await expect(button).toHaveCSS("opacity", "1");
	}
	if (browserName !== "chromium") return; // the others hide the clipboard
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await button.click();
	await expect(button).toHaveClass(/success/);
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
		`"no-restricted-imports": ["error", {
  name: "axios",
  message: "Use src/http.js. It sets the timeout.",
}]`,
	);
});
