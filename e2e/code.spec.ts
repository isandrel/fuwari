import { expect, type Page, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";
import { SMALLEST_CONTRAST, weakestContrast } from "./contrast";

const post = "/posts/estimate-the-best-case/";
// Every feature of a code block. A draft, so it comes from the development server.
const examples = `http://localhost:${draftPort}/posts/expressive-code/`;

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
