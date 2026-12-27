import { test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { umamiConfig } from "../src/config";
const dev = `http://localhost:${draftPort}`;
for (const theme of ["light", "dark"])
	test(`look ${theme}`, async ({ page }, { project }) => {
		await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
		await page.addInitScript((v) => localStorage.setItem("theme", v), theme);
		const shot = async (name: string, sel: string, n = 0) => {
			await page.locator(sel).nth(n).scrollIntoViewIfNeeded();
			await page.locator(sel).nth(n).screenshot({ path: `look/${project.name}-${name}-${theme}.jpg`, type: "jpeg", quality: 70, scale: "css", animations: "disabled" });
		};
		await page.goto("/posts/estimate-the-best-case/");
		await page.evaluate(() => document.fonts.ready);
		await shot("py", "figure.frame:has-text('wait_or_work')");
		await shot("prompt", "figure.frame:has(pre[data-language=prompt])");
		await page.goto("/posts/chatgpt-interface-design/");
		await shot("cards", ".vb:has(.frame)");
		await page.goto("/posts/when-should-an-ai-agent-ask-for-approval/");
		await page.screenshot({ path: `look/${project.name}-top-${theme}.jpg`, type: "jpeg", quality: 60, scale: "css" });
		await page.goto(`${dev}/posts/expressive-code/`);
		await page.evaluate(() => document.fonts.ready);
		await page.locator(".markdown-content").screenshot({ path: `look/${project.name}-all-${theme}.jpg`, type: "jpeg", quality: 55, scale: "css", animations: "disabled" });
		await page.goto(`${dev}/posts/visual-blocks/`);
		await page.evaluate(() => document.fonts.ready);
		const sel = "figure.frame:has(pre[data-language=markdown]):has-text('Smaller figures, other colors')";
		const found = await page.locator(sel).evaluateAll((all) => all.map((f) => {
			const pre = f.querySelector("pre"), line = f.querySelector(".ec-line .code");
			if (!pre || !line) return null;
			const r = document.createRange(); r.selectNodeContents(line);
			const b = getComputedStyle(pre, "::before"), p = pre.getBoundingClientRect(), c = line.getBoundingClientRect();
			return { text: line.textContent, pre: [p.left, p.right], code: [c.left, c.right], pad: getComputedStyle(line).padding, badge: [b.right, b.marginRight, b.width, b.paddingLeft, b.opacity], rects: [...r.getClientRects()].map((x) => [x.left, x.right, x.top]) };
		}));
		console.log(`DIAG ${project.name} ${JSON.stringify(found)}`);
		await shot("badge", sel);
	});
