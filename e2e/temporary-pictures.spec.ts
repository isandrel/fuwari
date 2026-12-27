import { test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";

const origin = `http://localhost:${draftPort}`;
const shots: [string, string, string | null, string][] = [
	["prompt", "posts/visual-blocks/", "#prompts-to-copy", "light"],
	["dark-stopped", "posts/your-ai-product-gets-one-surprise/", null, "dark"],
	["dark-moving", "posts/your-ai-product-gets-one-surprise/", null, "dark"],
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
		await page.waitForTimeout(1500);
		if (theme === "dark")
			console.log(
				"HEADER",
				project.name,
				await page
					.locator("#navbar > div")
					.evaluate((node) => {
						const all = [node, ...node.querySelectorAll("*")];
						return all.slice(0, 4).map((n) => `${n.className} ${getComputedStyle(n).backgroundColor}`).join(" | ");
					}),
			);
		const picture = await page.screenshot({
			animations: name === "dark-moving" ? "allow" : "disabled",
			style: "astro-dev-toolbar { display: none }",
			quality: 70,
			scale: "css",
			type: "jpeg",
		});
		console.log(
			`PICTURE ${project.name}-${name} ${picture.toString("base64")} END`,
		);
	});
