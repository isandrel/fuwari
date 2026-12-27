import { expect, test } from "@playwright/test";
import { umamiConfig } from "../src/config";

// Invented numbers; the tests never contact the real statistics service.
const stats = { pageviews: 1234, visitors: 56 };

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) =>
		new URL(route.request().url()).pathname === "/public-stats"
			? route.fulfill({
					json: stats,
					headers: { "Access-Control-Allow-Origin": "*" },
				})
			: route.abort(),
	);
});

test("counters show the numbers from the statistics service", async ({
	page,
}, testInfo) => {
	await page.goto("/");
	await expect(page.locator("#total-pageviews")).toHaveText("1.2k");
	await expect(page.locator("#total-visitors")).toHaveText("56");
	await expect(page.locator(".post-pv").first()).toHaveText("1234");
	await expect(page.locator(".post-uv").first()).toHaveText("56");
	await page.screenshot({
		path: `test-results/pictures/home-${testInfo.project.name}.png`,
		fullPage: true,
	});
});

test("counters never show a negative number while counting up", async ({
	page,
}) => {
	await page.addInitScript(() => {
		// Browsers may pass a frame time from before the animation started.
		const original = window.requestAnimationFrame.bind(window);
		window.requestAnimationFrame = (callback) =>
			original((time) => callback(time - 100));
		const seen: string[] = [];
		Object.assign(window, { seenCounterTexts: seen });
		document.addEventListener("DOMContentLoaded", () => {
			const counter = document.querySelector("#total-pageviews");
			if (!counter) return;
			new MutationObserver(() => seen.push(counter.textContent ?? "")).observe(
				counter,
				{ childList: true, characterData: true, subtree: true },
			);
		});
	});
	await page.goto("/");
	await expect(page.locator("#total-pageviews")).toHaveText("1.2k");
	const seen = await page.evaluate(
		() => (window as unknown as { seenCounterTexts: string[] }).seenCounterTexts,
	);
	expect(seen.length).toBeGreaterThan(1);
	expect(seen.filter((text) => text.startsWith("-"))).toEqual([]);
});

test("the theme's example posts are hidden", async ({ page }) => {
	for (const path of ["/", "/archive/", "/about/"]) {
		await page.goto(path);
		await expect(page.locator("#config-carrier")).toBeAttached();
		await expect(page.locator('a[href*="category=Examples"]')).toHaveCount(0);
	}
	await page.goto("/archive/");
	await expect(page.locator('main a[href^="/posts/"]').first()).toBeVisible();
	await expect(page.locator('a[href="/posts/markdown-extended/"]')).toHaveCount(
		0,
	);
	expect((await page.request.get("/posts/markdown-extended/")).status()).toBe(
		404,
	);
});

test("an unknown address shows the not-found page", async ({
	page,
}, testInfo) => {
	const response = await page.goto("/posts/no-such-post/");
	expect(response?.status()).toBe(404);
	await expect(
		page.getByRole("heading", { level: 1, name: "Page not found" }),
	).toBeVisible();
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
		"content",
		"noindex",
	);
	const main = page.locator("main");
	await expect(main.getByRole("link", { name: "Home" })).toHaveAttribute(
		"href",
		"/",
	);
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth - window.innerWidth,
		),
	).toBeLessThanOrEqual(0);
	await page.screenshot({
		path: `test-results/pictures/not-found-${testInfo.project.name}.png`,
		fullPage: true,
	});

	await main.getByRole("link", { name: "Archive" }).click();
	await expect(page).toHaveURL(/\/archive\/$/);
	await expect(page.locator('main a[href^="/posts/"]').first()).toBeVisible();
});
