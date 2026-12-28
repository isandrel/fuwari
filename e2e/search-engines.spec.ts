import { expect, test } from "@playwright/test";

const posts = 'main a[href^="/posts/"]';

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("the archive links every post in the sitemap", async ({ page }) => {
		const sitemap = await (await page.request.get("/sitemap.xml")).text();
		const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
			.map(([, address]) => new URL(address).pathname)
			.filter((path) => path.startsWith("/posts/"));
		expect(paths.length).toBeGreaterThan(0);

		await page.goto("/archive/");
		const links = await page
			.locator(posts)
			.evaluateAll((all) => all.map((link) => link.getAttribute("href")));
		expect(links.sort()).toEqual(paths.sort());
	});
});

test.describe("in Los Angeles", () => {
	test.use({ timezoneId: "America/Los_Angeles" });

	test("the archive narrows to a tag and keeps the dates of the posts", async ({
		page,
	}) => {
		await page.goto("/archive/");
		const all = await page.locator(posts).count();
		await page.goto("/archive/?tag=Cloudflare");
		await expect.poll(() => page.locator(posts).count()).toBeLessThan(all);

		const post = page.locator(posts).first();
		await expect(post).toBeVisible();
		const day = (await post.innerText()).match(/\d\d-\d\d/)?.[0];
		await post.click();
		await expect(page).toHaveURL(/\/posts\//);
		await expect(page.locator("#post-container")).toContainText(`-${day}`);
	});
});
