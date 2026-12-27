import { expect, type Page, test } from "@playwright/test";
import { draftPort } from "../playwright.config";
import { publishedPaths } from "../scripts/drafts.mjs";
import { umamiConfig } from "../src/config";

const posts = [
	...(await publishedPaths()),
	// The examples are drafts, so they come from the development server.
	...["visual-blocks", "example-reading-notes", "example-my-take"].map(
		(slug) => `http://localhost:${draftPort}/posts/${slug}/`,
	),
];

/** Smallest text in a diagram that can still be read, in CSS pixels. */
const SMALLEST_LABEL = 11;

/** Longest picture, in CSS pixels. */
const PICTURE_HEIGHT = 5000;

/** The WCAG minimum for normal text. */
const SMALLEST_CONTRAST = 4.5;

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

/** The whole page in pieces, because a browser cannot draw a very long one at once. */
async function takePictures(page: Page, path: string) {
	const { width, height } = await page.evaluate(() => ({
		width: document.documentElement.clientWidth,
		height: document.documentElement.scrollHeight,
	}));
	for (let y = 0, part = 1; y < height; y += PICTURE_HEIGHT, part += 1)
		await page.screenshot({
			animations: "disabled",
			clip: { x: 0, y, width, height: Math.min(PICTURE_HEIGHT, height - y) },
			fullPage: true,
			path: `${path}-${part}.jpg`,
			quality: 60,
			scale: "css",
			style: "astro-dev-toolbar { display: none }",
			type: "jpeg",
		});
}

/** Text of the post that is cut off, outside the screen, or on top of other text. */
function findBrokenText(page: Page) {
	return page.locator("#post-container").evaluate((post) => {
		/** Rounding of letter shapes, which may reach a little past their box. */
		const slack = 2;
		type Box = { left: number; right: number; top: number; bottom: number };
		const seen: (Box & { text: string })[] = [];
		const cut: string[] = [];
		const screen = document.documentElement.clientWidth;

		const walker = document.createTreeWalker(post, NodeFilter.SHOW_TEXT);
		while (walker.nextNode()) {
			const text = walker.currentNode.textContent?.trim();
			const parent = walker.currentNode.parentElement;
			if (!text || !parent) continue;
			if (
				parent.closest("script, style, .anchor, .copy-btn, title, desc") ||
				!parent.checkVisibility({ opacityProperty: true })
			)
				continue;
			const range = document.createRange();
			range.selectNodeContents(walker.currentNode);

			// What the reader can see or scroll to.
			const limit = { left: 0, right: screen, scrolls: false, hidden: false };
			for (
				let box: Element = parent;
				box !== post;
				box = box.parentElement as Element
			) {
				const { overflowX, display, clipPath } = getComputedStyle(box);
				// Shown when the reader chooses its point.
				if (clipPath.startsWith("inset(50%")) limit.hidden = true;
				if (display.startsWith("inline") && display !== "inline-block")
					continue;
				if (overflowX === "auto" || overflowX === "scroll") {
					limit.scrolls = true;
					break;
				}
				if (overflowX === "visible") continue;
				const edge = box.getBoundingClientRect();
				// Text for screen readers only sits in a box of one pixel.
				if (edge.width <= 1) limit.hidden = true;
				limit.left = Math.max(limit.left, edge.left);
				limit.right = Math.min(limit.right, edge.right);
			}

			if (limit.hidden) continue;
			for (const rect of range.getClientRects()) {
				if (rect.width < 1 || rect.height < 1) continue;
				if (
					!limit.scrolls &&
					(rect.left < limit.left - slack || rect.right > limit.right + slack)
				)
					cut.push(text.slice(0, 60));
				seen.push({
					left: rect.left,
					right: rect.right,
					top: rect.top,
					bottom: rect.bottom,
					text: text.slice(0, 40),
				});
			}
		}

		const overlapping: string[] = [];
		seen.sort((a, b) => a.top - b.top);
		seen.forEach((a, index) => {
			for (const b of seen.slice(index + 1)) {
				if (b.top >= a.bottom) break;
				const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
				const height = a.bottom - b.top;
				const smaller = Math.min(a.bottom - a.top, b.bottom - b.top);
				if (width > slack && height > smaller / 3)
					overlapping.push(`"${a.text}" and "${b.text}"`);
			}
		});
		return { cut: [...new Set(cut)], overlapping };
	});
}

/** First lines of code that run under the language badge. */
function findCoveredCode(page: Page) {
	return page.locator("pre[data-language]").evaluateAll((blocks) =>
		blocks.flatMap((block) => {
			const badge = getComputedStyle(block, "::before");
			if (badge.display === "none" || badge.opacity === "0") return [];
			const line = block.querySelector(".ec-line .code");
			if (!line) return [];
			const size = (value: string) => Number.parseFloat(value) || 0;
			const start =
				block.getBoundingClientRect().right -
				size(badge.right) -
				size(badge.marginRight) -
				size(badge.width) -
				size(badge.paddingLeft) -
				size(badge.paddingRight);
			const text = document.createRange();
			text.selectNodeContents(line);
			const end = Math.max(
				...[...text.getClientRects()].map((rect) => rect.right),
			);
			return end > start ? [line.textContent?.slice(0, 60)] : [];
		}),
	);
}

/** Diagrams that fit this screen, as opposed to the picture from the build. */
const drawn = '.mermaid[data-live="drawn"] > svg';

/** The lowest contrast between a link or the text of a visual block and what is behind it. */
function weakestContrast(page: Page) {
	return page
		.locator(
			".markdown-content a:not(.no-styling, .anchor), .vb-cite a, .post-kind, .bdm-title, .admonition p, .vb :is(th, td, .vb-title, .vb-name, .vb-label, .vb-value, .vb-body, figcaption)",
		)
		.evaluateAll((texts) => {
			const context = Object.assign(document.createElement("canvas"), {
				width: 1,
				height: 1,
			}).getContext("2d", { willReadFrequently: true });
			if (!context) throw new Error("No canvas");
			/** Paints the colors on top of each other and measures the result. */
			const luminance = (colors: string[]) => {
				for (const color of colors) {
					context.fillStyle = color;
					context.fillRect(0, 0, 1, 1);
				}
				const [red, green, blue] = [
					...context.getImageData(0, 0, 1, 1).data,
				].map((value) => {
					const part = value / 255;
					return part <= 0.04045
						? part / 12.92
						: ((part + 0.055) / 1.055) ** 2.4;
				});
				return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
			};
			return Math.min(
				...texts.map((node) => {
					const behind: string[] = [];
					for (let box = node.parentElement; box; box = box.parentElement)
						behind.unshift(getComputedStyle(box).backgroundColor);
					const back = luminance(behind);
					const text = luminance([...behind, getComputedStyle(node).color]);
					return (Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05);
				}),
			);
		});
}

for (const address of posts) {
	const name = new URL(address, "http://localhost").pathname
		.replace("/posts/", "")
		.replaceAll("/", "");

	for (const theme of ["light", "dark"]) {
		test(`${name} can be read in ${theme} mode`, async ({ page }, testInfo) => {
			await page.addInitScript(
				(value) => localStorage.setItem("theme", value),
				theme,
			);
			await page.goto(address);
			const diagrams = page.locator(".mermaid");
			await expect(page.locator(drawn)).toHaveCount(await diagrams.count());
			await page.evaluate(() => document.fonts.ready);
			await takePictures(
				page,
				`test-results/pictures/${testInfo.project.name}/${name}-${theme}`,
			);

			const { content, screen } = await page.evaluate(() => ({
				content: document.documentElement.scrollWidth,
				screen: document.documentElement.clientWidth,
			}));
			expect(content, "the page scrolls sideways").toBeLessThanOrEqual(screen);
			expect(await findBrokenText(page)).toEqual({ cut: [], overlapping: [] });
			expect(await findCoveredCode(page), "code under the badge").toEqual([]);

			expect(await weakestContrast(page)).toBeGreaterThanOrEqual(
				SMALLEST_CONTRAST,
			);

			const labels = await diagrams
				.locator(".pele-label, .pele-edge-label text")
				.evaluateAll((texts) =>
					texts.map((text) => {
						const { ownerSVGElement: svg } = text as SVGTextElement;
						if (!svg) return 0;
						const scale =
							svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
						return scale * Number.parseFloat(getComputedStyle(text).fontSize);
					}),
				);
			for (const size of labels)
				expect(size).toBeGreaterThanOrEqual(SMALLEST_LABEL);
		});
	}
}

test("a diagram follows the switch between light and dark", async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: "light" });
	await page.addInitScript(() => {
		localStorage.theme ??= "light";
	});
	await page.goto("/posts/software-factory-ai-coding-agents/");
	await expect(page.locator(drawn)).toHaveCount(
		await page.locator(".mermaid").count(),
	);
	const look = () =>
		page
			.locator(".mermaid .pele-node rect")
			.first()
			.evaluate((box) => getComputedStyle(box).fill);
	const light = await look();

	// The button goes from light to dark to System and back to light.
	const button = page.locator("#scheme-switch");
	await button.click();
	await expect.poll(look, "dark").not.toBe(light);
	const dark = await look();
	await button.click();
	await expect.poll(look, "System on a light device").toBe(light);
	await page.emulateMedia({ colorScheme: "dark" });
	await expect.poll(look, "System on a dark device").toBe(dark);
	await button.click();
	await expect.poll(look, "light on a dark device").toBe(light);
});

test("a diagram follows a turn of the device and a change of page", async ({
	page,
}) => {
	const wide = { width: 900, height: 700 };
	const narrow = { width: 375, height: 700 };
	await page.setViewportSize(wide);
	await page.goto("/posts/deploy-cloudflare-temp-email-with-github-actions/");
	const diagram = page.locator(drawn);
	await expect(diagram).toHaveCount(1);
	const fits = () =>
		diagram.evaluate((svg) => {
			const box = svg.parentElement?.getBoundingClientRect();
			const { left, right } = svg.getBoundingClientRect();
			return box && left >= box.left && right <= box.right;
		});
	expect(await fits()).toBe(true);
	await page.setViewportSize(narrow);
	await expect.poll(fits).toBe(true);
	await page.setViewportSize(wide);
	await expect.poll(fits).toBe(true);

	// Links inside the site change the page without a reload.
	await page.evaluate(() => {
		document.body.dataset.sameLoad = "yes";
	});
	await page.locator('a[href="/"]').first().click();
	await expect(page.locator(".mermaid")).toHaveCount(0);
	await page
		.locator('a[href="/posts/make-it-a-check-the-second-time/"]')
		.first()
		.click();
	await expect(page.locator(drawn)).toHaveCount(1);
	await expect(page.locator("body")).toHaveAttribute("data-same-load", "yes");
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("a diagram and its description are there", async ({ page }) => {
		await page.goto("/posts/make-it-a-check-the-second-time/");
		await expect(page.locator(".mermaid > svg")).toBeVisible();
		await expect(page.locator(".mermaid > svg title")).toHaveText(
			"When a correction becomes a check",
		);
	});
});

test("the menu works by touch", async ({ page, hasTouch }) => {
	test.skip(!hasTouch, "no touch screen");
	await page.goto(posts[0]);
	const menu = page.getByRole("button", { name: "Menu", exact: true });
	const archive = (await menu.isVisible())
		? page.locator("#nav-menu-panel").getByRole("link", { name: "Archive" })
		: page.locator("#navbar").getByRole("link", { name: "Archive" }).first();
	if (await menu.isVisible()) await menu.tap();
	await archive.tap();
	await expect(page).toHaveURL(/\/archive\/$/);
});
