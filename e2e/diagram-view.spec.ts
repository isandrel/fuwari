import { expect, type Page, test } from "@playwright/test";
import { umamiConfig } from "../src/config";
import { loadDesign } from "../src/plugins/visual-blocks/design";

const post = "/posts/software-factory-ai-coding-agents/";
const names = loadDesign().diagram.view;

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

const button = (page: Page) =>
	page.getByRole("button", { name: names.open }).first();
const view = (page: Page) => page.locator("dialog.vb-view");
const drawing = (page: Page) => view(page).locator(".mermaid > svg");
/** What part of the diagram shows: x, y, width and height. */
const part = async (page: Page) =>
	((await drawing(page).getAttribute("viewBox")) ?? "").split(" ").map(Number);

/** The diagram is whole, on the screen, and not under a button. */
async function expectWhole(page: Page) {
	await expect
		.poll(() =>
			drawing(page).evaluate((svg) => {
				const { left, right, top, bottom } = svg.getBoundingClientRect();
				return (
					left >= 0 &&
					right <= window.innerWidth &&
					top >= 0 &&
					bottom <= window.innerHeight
				);
			}),
		)
		.toBe(true);
}

test("the button opens a diagram on the full screen, and Esc closes it", async ({
	page,
}, { project }) => {
	await page.goto(post);
	const inPost = await page.locator(".mermaid > svg").first().boundingBox();
	await button(page).click();
	await expect(view(page)).toHaveAccessibleName("Software factory loop");
	const box = await view(page).boundingBox();
	expect(box).toMatchObject({ x: 0, y: 0, ...page.viewportSize() });
	await expectWhole(page);
	if (project.name === "desktop")
		expect((await drawing(page).boundingBox())?.width).toBeGreaterThan(
			(inPost?.width ?? 0) * 1.05,
		);
	for (const isDark of [false, true]) {
		await page.evaluate(
			(isDark) => document.documentElement.classList.toggle("dark", isDark),
			isDark,
		);
		await page.screenshot({
			path: `test-results/pictures/${project.name}/diagram-view-${isDark ? "dark" : "light"}.jpg`,
			quality: 80,
			type: "jpeg",
		});
	}
	await page.keyboard.press("Escape");
	await expect(view(page)).toHaveCount(0);
	await expect(button(page)).toBeFocused();
});

test("a reader can zoom, move and see all of it again", async ({ page }) => {
	await page.goto(post);
	await button(page).click();
	const whole = await part(page);
	await view(page).getByRole("button", { name: names["zoom-in"] }).click();
	await view(page).getByRole("button", { name: names["zoom-in"] }).click();
	const zoomed = await part(page);
	expect(zoomed[3]).toBeLessThan(whole[3]);

	// Dragged up, the lower part comes into view.
	const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
	await page.mouse.move(width / 2, height / 2);
	await page.mouse.down();
	await page.mouse.move(width / 2, height / 2 - 60, { steps: 4 });
	await page.mouse.up();
	expect((await part(page))[1]).toBeGreaterThan(zoomed[1]);
	await expect(view(page), "a drag is no press").toBeVisible();

	await view(page).getByRole("button", { name: names.reset }).click();
	expect(await part(page)).toEqual(whole);
	await view(page).getByRole("button", { name: names.close }).click();
	await expect(view(page)).toHaveCount(0);
});

test("the keys zoom, and Esc shows all of it before it closes", async ({
	page,
	isMobile,
}) => {
	test.skip(isMobile, "No keys");
	await page.goto(post);
	await button(page).click();
	const whole = await part(page);
	await page.keyboard.press("+");
	expect((await part(page))[3]).toBeLessThan(whole[3]);
	await page.keyboard.press("Escape");
	expect(await part(page)).toEqual(whole);
	await page.keyboard.press("Escape");
	await expect(view(page)).toHaveCount(0);
});

test("a press on the diagram opens it, and one beside it closes it", async ({
	page,
}) => {
	await page.goto(post);
	await expect(button(page)).toBeVisible();
	await page.locator(".mermaid > svg").first().click();
	await expect(view(page)).toBeVisible();
	await page.mouse.click(4, 200);
	await expect(view(page)).toHaveCount(0);
});

test("the wheel zooms, and the page behind stays where it is", async ({
	page,
	isMobile,
}) => {
	test.skip(isMobile, "No wheel");
	await page.goto(post);
	await button(page).click();
	const before = await page.evaluate(() => window.scrollY);
	const whole = await part(page);
	await page.mouse.move(400, 400);
	await page.mouse.wheel(0, -300);
	await expect.poll(async () => (await part(page))[3]).toBeLessThan(whole[3]);
	expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("two fingers zoom in", async ({ page, context }, { project }) => {
	test.skip(project.name !== "android", "Only Chromium can send two fingers");
	await page.goto(post);
	await button(page).tap();
	const whole = await part(page);
	const session = await context.newCDPSession(page);
	const touch = (type: "touchStart" | "touchMove" | "touchEnd", gap: number) =>
		session.send("Input.dispatchTouchEvent", {
			type,
			touchPoints:
				type === "touchEnd"
					? []
					: [
							{ x: 200, y: 400 - gap, id: 1 },
							{ x: 200, y: 400 + gap, id: 2 },
						],
		});
	await touch("touchStart", 40);
	for (const gap of [60, 90, 120]) await touch("touchMove", gap);
	await touch("touchEnd", 0);
	expect((await part(page))[3]).toBeLessThan(whole[3]);
});

test("a turn of the device shows all of it again", async ({ page }) => {
	await page.setViewportSize({ width: 900, height: 700 });
	await page.goto(post);
	await button(page).click();
	await expectWhole(page);
	await page.setViewportSize({ width: 375, height: 700 });
	await expectWhole(page);
	await page.setViewportSize({ width: 700, height: 375 });
	await expectWhole(page);
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("there is no button that does nothing", async ({ page }) => {
		await page.goto(post);
		await expect(page.locator(".mermaid > svg").first()).toBeVisible();
		await expect(page.locator(".vb-view-open")).toHaveCount(0);
	});
});
