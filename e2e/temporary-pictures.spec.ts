import { test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";

const origin = `http://localhost:${draftPort}`;
const shots: [string, string, string | null, string][] = [
	["real-reading", "posts/agent-distraction/", null, "light"],
	["real-idea", "posts/your-ai-product-gets-one-surprise/", null, "light"],
	["real-idea-dark", "posts/your-ai-product-gets-one-surprise/", null, "dark"],
	["real-objection", "posts/your-ai-product-gets-one-surprise/", "#the-best-objection", "light"],
	["real-prompt", "posts/your-ai-product-gets-one-surprise/", "#two-prompts-to-copy", "light"],
	["real-archive", "archive/", null, "light"],
	["home", "", null, "light"],
	["example-reading", "posts/example-reading-notes/", null, "light"],
	["example-take", "posts/example-my-take/", null, "light"],
	["prompt", "posts/visual-blocks/", "#prompts-to-copy", "light"],
	["fold", "posts/visual-blocks/", ".vb-table:has(.vb-fold)", "light"],
	["fold-dark", "posts/visual-blocks/", ".vb-table:has(.vb-fold)", "dark"],
];
for (const [name, address, place, theme] of shots)
	test(`picture ${name}`, async ({ page }, { project }) => {
		test.skip(!["iphone", "desktop"].includes(project.name));
		await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
		await page.addInitScript(
			(value) => localStorage.setItem("theme", value),
			theme,
		);
		await page.setViewportSize({
			width: project.name === "desktop" ? 1440 : 402,
			height: 1300,
		});
		await page.goto(`${origin}/${address}`);
		await page.evaluate(() => document.fonts.ready);
		if (name === "fold") await page.locator(".vb-table summary").click();
		if (place)
			await page
				.locator(place)
				.evaluate((node) => node.scrollIntoView({ block: "center" }));
		await page.waitForTimeout(500);
		const picture = await page.screenshot({
			animations: "disabled",
			style: "astro-dev-toolbar { display: none }",
			quality: 70,
			scale: "css",
			type: "jpeg",
		});
		console.log(
			`PICTURE ${project.name}-${name} ${picture.toString("base64")} END`,
		);
	});
