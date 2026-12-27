import { expect, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";

const pages = {
	before: `http://localhost:${draftPort}/posts/agent-distraction-before/`,
	after: "/posts/agent-distraction/",
};
for (const [name, address] of Object.entries(pages))
	test(`picture ${name}`, async ({ page }, { project }) => {
		test.skip(!["iphone", "desktop"].includes(project.name));
		await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
		await page.addInitScript(() => localStorage.setItem("theme", "light"));
		await page.setViewportSize({
			width: project.name === "desktop" ? 1440 : 402,
			height: 1500,
		});
		await page.goto(address);
		await page.evaluate(() => document.fonts.ready);
		const shoot = async (part: string) => {
			const box = await page.locator("#post-container").boundingBox();
			if (!box) throw new Error("No post");
			const picture = await page.screenshot({
				animations: "disabled",
				style: "astro-dev-toolbar { display: none }",
				clip: { x: box.x, y: 0, width: box.width, height: 1500 },
				quality: 72,
				scale: "css",
				type: "jpeg",
			});
			console.log(
				`PICTURE ${project.name}-${name}-${part} ${picture.toString("base64")} END`,
			);
		};
		const end = page.getByRole("heading", {
			name: "What would change my mind",
		});
		await end.evaluate((node) => node.scrollIntoView({ block: "start" }));
		await shoot("end");
		if (name === "before") return;
		await page.locator(".vb-references summary").click();
		await end.evaluate((node) => node.scrollIntoView({ block: "start" }));
		await shoot("open");
		await page.setViewportSize({
			width: project.name === "desktop" ? 1440 : 402,
			height: 760,
		});
		const mark = page.locator("#cite-3-1 a");
		await mark.evaluate((node) => node.scrollIntoView({ block: "center" }));
		await mark.click();
		await expect(page.locator(".vb-peek")).toBeVisible();
		await shoot("card");
	});
