import { mkdirSync } from "node:fs";
import { test } from "@playwright/test";
const c = ".custom-md .vb-cards";
const looks: Record<string, string> = {
	A: "",
	B: `${c} > ul > li { border-color: transparent } ${c} .vb-name { color: var(--vb-ink); font-size: 1.0625rem } ${c} .vb-point { color: var(--vb-accent) } ${c} .vb-point strong { color: inherit }`,
	C: `${c} > ul > li { background: none; border-color: var(--vb-line); overflow: hidden } ${c} .vb-point { margin: auto -1.125rem -1rem; padding: .625rem 1.125rem; background: var(--vb-tint) } ${c} .vb-body p + .vb-point { margin-top: auto } ${c} .vb-point strong { color: var(--vb-accent) } ${c} .vb-body { gap: .875rem }`,
};
for (const theme of ["light", "dark"])
	test(`cards ${theme}`, async ({ page }, info) => {
		mkdirSync("test-results/pictures/tmp", { recursive: true });
		await page.addInitScript((v) => localStorage.setItem("theme", v), theme);
		await page.goto("/posts/coding-agents-review-bottleneck/");
		for (const [name, css] of Object.entries(looks)) {
			const tag = await page.addStyleTag({ content: css || "x{}" });
			await page.locator(".vb-cards").first().screenshot({
				path: `test-results/pictures/tmp/${name}-${theme}-${info.project.name}.jpg`,
				type: "jpeg",
				quality: 90,
			});
			await tag.evaluate((node) => (node as Element).remove());
		}
	});
