import { expect, type Page, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";

// The examples are a draft, so they come from the development server.
const examples = `http://localhost:${draftPort}/posts/visual-blocks/`;

const card = (page: Page) => page.locator(".vb-peek");
const list = (page: Page) => page.locator(".vb-references details");
/** The number of the first link to a source, or another one. */
const number = (page: Page, id = "cite-1-1") => page.locator(`#${id} a`);

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

async function open(page: Page) {
	await page.goto(examples);
	await expect(card(page)).toHaveAttribute("data-ready", "");
}

/** The card is on the screen and beside its link, not on top of it. */
async function expectBeside(link: ReturnType<typeof number>) {
	const { box, at, screen } = await link.evaluate((node) => {
		const edges = (element: Element | null) =>
			(element as Element).getBoundingClientRect().toJSON();
		return {
			at: edges(node),
			box: edges(document.querySelector(".vb-peek")),
			screen: {
				width: document.documentElement.clientWidth,
				height: document.documentElement.clientHeight,
			},
		};
	});
	expect(box.left).toBeGreaterThanOrEqual(0);
	expect(box.right).toBeLessThanOrEqual(screen.width);
	expect(box.top).toBeGreaterThanOrEqual(0);
	expect(box.bottom).toBeLessThanOrEqual(screen.height);
	expect(box.top >= at.bottom || box.bottom <= at.top).toBe(true);
}

for (const theme of ["light", "dark"])
	test(`a press on a number shows its source in ${theme} mode`, async ({
		page,
		hasTouch,
	}, testInfo) => {
		await page.addInitScript(
			(value) => localStorage.setItem("theme", value),
			theme,
		);
		await open(page);
		const press = (link: ReturnType<typeof number>) =>
			hasTouch ? link.tap() : link.click();
		const first = number(page);
		await first.scrollIntoViewIfNeeded();
		await press(first);
		await expect(card(page)).toBeVisible();
		await expect(first).toHaveAttribute("aria-expanded", "true");
		await expect(card(page)).toContainText(
			"Example Study: Where the Waiting Comes From",
		);
		await expect(card(page)).toContainText("example.com");
		await expect(card(page).getByRole("link").first()).toHaveAttribute(
			"href",
			"https://example.com/study",
		);
		await expectBeside(first);
		await page.screenshot({
			path: `test-results/pictures/${testInfo.project.name}/reference-card-${theme}.jpg`,
			quality: 80,
			type: "jpeg",
		});

		// Another number takes the card over, and a second press closes it.
		const second = number(page, "cite-2-1");
		await press(second);
		await expect(card(page)).toContainText("Example Survey: Fourteen Teams");
		await expect(first).toHaveAttribute("aria-expanded", "false");
		await press(second);
		await expect(card(page)).toBeHidden();

		await press(second);
		await expect(card(page)).toBeVisible();
		await page.mouse.click(2, 300);
		await expect(card(page)).toBeHidden();
	});

test("the card leads to the list, and the list back to the text", async ({
	page,
}, testInfo) => {
	await open(page);
	await expect(list(page)).not.toHaveAttribute("open");
	const mark = number(page, "cite-1-3");
	await mark.click();
	await card(page).getByRole("link", { name: "All references" }).click();
	await expect(card(page)).toBeHidden();
	await expect(list(page)).toHaveAttribute("open");
	await expect(page.locator("#ref-1")).toBeInViewport();
	expect(new URL(page.url()).hash).toBe("#ref-1");
	await page.screenshot({
		path: `test-results/pictures/${testInfo.project.name}/reference-list.jpg`,
		quality: 80,
		type: "jpeg",
	});

	await page.getByRole("link", { name: "Back to the text, place 3" }).click();
	await expect(mark).toBeInViewport();
	await expect(mark).toBeFocused();

	await page.goBack();
	await page.goBack();
	expect(new URL(page.url()).hash).toBe("");
	await expect(page.locator(".vb-references")).toHaveCount(1);
});

test("the keyboard opens and leaves the card", async ({ page }) => {
	await open(page);
	const mark = number(page);
	await mark.focus();
	await page.keyboard.press("Enter");
	await expect(card(page)).toBeVisible();
	await card(page).getByRole("link").first().focus();
	await expect(card(page)).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(card(page)).toBeHidden();
	await expect(mark).toBeFocused();
	// The card stands right after its number, so Tab goes into it.
	await page.keyboard.press("Enter");
	expect(
		await mark.evaluate(
			(link) => link.parentElement?.nextElementSibling?.className,
		),
	).toBe("vb-peek");
	await page.locator(".vb-references summary").focus();
	await expect(card(page)).toBeHidden();
});

test("a pointer that rests on a link shows its card", async ({
	page,
	hasTouch,
}, testInfo) => {
	test.skip(!!hasTouch, "no pointer to rest");
	await open(page);
	await number(page).hover();
	await expect(card(page)).toBeVisible();
	// The pointer can go into the card, and the card stays.
	await card(page).hover();
	await page.waitForTimeout(400);
	await expect(card(page)).toBeVisible();
	await page.mouse.move(2, 2);
	await expect(card(page)).toBeHidden();

	const other = page.locator('a[data-preview="post"]').first();
	await other.scrollIntoViewIfNeeded();
	await other.hover();
	await expect(card(page)).toContainText("Expressive Code Example");
	await expect(card(page)).toContainText("How code blocks look");
	await expect(card(page)).toContainText("2024-04-10");
	await expect(card(page).getByRole("link")).toHaveCount(0);
	await expectBeside(other);
	await page.screenshot({
		path: `test-results/pictures/${testInfo.project.name}/post-card.jpg`,
		quality: 80,
		type: "jpeg",
	});
	await page.keyboard.press("Escape");
	await expect(card(page)).toBeHidden();
	await other.click();
	await expect(page).toHaveURL(/\/posts\/expressive-code\/$/);
});

test("an address with a source opens the list at it", async ({ page }) => {
	await page.goto(`${examples}#ref-2`);
	await expect(list(page)).toHaveAttribute("open");
	await expect(page.locator("#ref-2")).toBeInViewport();
});

test("a published post shows its sources and the posts that link to it", async ({
	page,
}, testInfo) => {
	await page.goto("/posts/agent-distraction/");
	await expect(card(page)).toHaveAttribute("data-ready", "");
	const mentions = page.getByRole("navigation", { name: "Mentioned in" });
	await expect(mentions.getByRole("link")).toHaveText([
		"Make It a Check the Second Time",
	]);
	const mark = number(page, "cite-3-1");
	await mark.evaluate((link) => link.scrollIntoView({ block: "center" }));
	await mark.click();
	await expect(card(page)).toBeVisible();
	await expectBeside(mark);
	const picture = (name: string) =>
		page.screenshot({
			path: `test-results/pictures/${testInfo.project.name}/agent-distraction-${name}.png`,
		});
	await picture("card");
	await page.keyboard.press("Escape");
	await mentions.evaluate((nav) => nav.scrollIntoView({ block: "end" }));
	await picture("closed");
	await page.locator(".vb-references summary").click();
	await mentions.evaluate((nav) => nav.scrollIntoView({ block: "end" }));
	await picture("open");
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("numbers are links and the list opens", async ({ page }) => {
		await page.goto(examples);
		await expect(card(page)).toBeHidden();
		await expect(number(page)).toHaveAttribute("href", "#ref-1");
		await page.locator(".vb-references summary").click();
		await expect(page.locator("#ref-1")).toBeVisible();
	});
});
