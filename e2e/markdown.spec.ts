import { expect, type Page, test } from "@playwright/test";
import { wantsMarkdown } from "../functions/posts/_middleware";
import { draftPort, pagesPort } from "../playwright.config";
import { draftPaths, publishedPaths } from "../scripts/drafts.mjs";
import { umamiConfig } from "../src/config";
import { toPlainMarkdown } from "../src/plugins/plain-markdown";
import { loadDesign } from "../src/plugins/visual-blocks/design";

const { label, done, event } = loadDesign().markdown;
const pages = `http://localhost:${pagesPort}`;
/** A post with samples, tables, lists, sources and links to other parts. */
const post = "/posts/chatgpt-interface-design/";
const button = (page: Page) => page.locator("a[data-copy-markdown]");

test.beforeEach(async ({ page }) => {
	await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
});

test.describe("the text", () => {
	test.skip(({ viewport }) => viewport?.width !== 1440, "the same everywhere");

	const convert = (...lines: string[]) =>
		toPlainMarkdown(lines.join("\n"), {
			address: "https://blog.example/posts/mine/",
			blocks: { cards: undefined, references: "References" },
			notes: ["note"],
			onPage: "on the page",
		});

	test("blocks, notes, samples and cards become plain Markdown", () => {
		expect(
			convert(
				':::cards[Two plans]{tone="violet"}',
				"- **A** one",
				"",
				"Caption",
				":::",
			),
		).toBe("**Two plans**\n\n- **A** one\n\nCaption");
		expect(convert(":::references", "- [A](https://a.example)", ":::")).toBe(
			"**References**\n\n- [A](https://a.example)",
		);
		expect(convert(":::note[Mind this]", "One.", "", "Two.", ":::")).toBe(
			"> **Mind this**\n>\n> One.\n>\n> Two.",
		);
		expect(convert("> [!NOTE]", "> One.")).toBe("> **Note**\n>\n> One.");
		expect(
			convert(':::embed[A lamp]{src="lamp.html"}', "A mock-up.", ":::"),
		).toBe(
			"**A lamp** ([on the page](https://blog.example/posts/mine/))\n\nA mock-up.",
		);
		expect(convert("![A map](./map.png)")).toBe(
			"*A map* ([on the page](https://blog.example/posts/mine/))",
		);
		expect(convert('::github{repo="a/b"}')).toBe(
			"[a/b](https://github.com/a/b)",
		);
	});

	test("links work away from the site, and code stays as it is", () => {
		expect(convert("[a](/posts/b/) and [c](#d), not `[e](/f)`")).toBe(
			"[a](https://blog.example/posts/b/) and [c](https://blog.example/posts/mine/#d), not `[e](/f)`",
		);
		const code = ["````markdown", ":::cards", "[a](/b)", "```", ":::", "````"];
		expect(convert(...code)).toBe(code.join("\n"));
		expect(convert(":::cards", "```js", ":::", "```", ":::", "After")).toBe(
			"```js\n:::\n```\nAfter",
		);
		expect(convert('```prompt title="Prompt: ask"', "Do <this>.", "```")).toBe(
			"**Prompt: ask**\n\n```text\nDo <this>.\n```",
		);
		expect(convert("One", "<!-- a", "note -->", "Two")).toBe("One\nTwo");
	});

	test("only a tool that prefers Markdown gets it", () => {
		const cases: [string | null, boolean][] = [
			["text/markdown, text/html, */*", true],
			["text/markdown;q=1.0, text/html;q=0.9", true],
			["TEXT/MARKDOWN", true],
			["text/html, text/markdown;q=0.5", false],
			["text/markdown;q=0", false],
			[
				"text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
				false,
			],
			["*/*", false],
			[null, false],
		];
		for (const [accept, expected] of cases)
			expect(wantsMarkdown(accept), String(accept)).toBe(expected);
	});

	test("every post has clean Markdown, and no draft has any", async ({
		request,
	}) => {
		const index = await (await request.get("/llms.txt")).text();
		for (const path of await publishedPaths()) {
			const response = await request.get(`${path}index.md`);
			expect(response.status(), path).toBe(200);
			const text = await response.text();
			expect(text, path).toMatch(/^---\ntitle: ".+"\n[\s\S]+?\n---\n\n# .+\n/);
			const prose = text
				.replace(/^(\s*)(`{3,})[\s\S]*?^\s*\2`*$/gm, "")
				.replace(/`[^`\n]*`/g, "");
			expect(prose, path).not.toMatch(/^:{2,}|\]\([/#]|<!--|^>\s*\[!/m);
			expect(index).toContain(`${path}index.md)`);
		}
		for (const path of await draftPaths()) {
			expect((await request.get(`${path}index.md`)).status(), path).toBe(404);
			expect(index).not.toContain(path);
		}
	});

	test("on Cloudflare, one address answers a reader and a tool", async ({
		request,
	}) => {
		const get = (path: string, Accept: string) =>
			request.get(`${pages}${path}`, { headers: { Accept }, maxRedirects: 0 });
		const tool = "text/markdown, text/html, */*";
		const file = await get(`${post}index.md`, "*/*");

		for (const response of [await get(post, tool), file]) {
			const headers = response.headers();
			expect(headers["content-type"]).toMatch(
				/^text\/markdown; *charset=utf-8$/i,
			);
			expect(headers["cache-control"]).toBe("private, no-cache");
			expect(headers.vary).toContain("Accept");
			expect(headers.link).toContain(`<${post}>; rel="canonical"`);
			expect(await response.text()).toBe(await file.text());
		}

		const page = await get(post, "text/html,*/*;q=0.8");
		expect(page.headers()["content-type"]).toContain("text/html");
		expect(page.headers()["cache-control"]).toBe("private, no-cache");
		expect(page.headers().vary).toContain("Accept");

		const [draft] = await draftPaths();
		const hidden = await get(draft, tool);
		expect(hidden.status()).toBe(302);
		expect(hidden.headers().location).toBe("/");
	});
});

test("a press copies the post", async ({ page, context, browserName }) => {
	const isReal = browserName === "chromium";
	if (isReal)
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await page.addInitScript((isReal) => {
		const seen: string[] = [];
		Object.assign(window, {
			seen,
			umami: { track: (it: string) => seen.push(it) },
		});
		if (isReal) return;
		// WebKit lets no test read the clipboard.
		navigator.clipboard.write = async ([item]) => {
			const text = await (await item.getType("text/plain")).text();
			Object.assign(window, { copied: text });
		};
	}, isReal);

	await page.goto(post);
	await expect(button(page)).toHaveText(label);
	const before = await button(page).boundingBox();
	await button(page).click();
	await expect(button(page)).toHaveText(done);
	const after = await button(page).boundingBox();
	expect(after?.width).toBeCloseTo(before?.width ?? 0, 1);

	const copied = await page.evaluate(
		(isReal) =>
			isReal
				? navigator.clipboard.readText()
				: (window as unknown as { copied: string }).copied,
		isReal,
	);
	const file = await (await page.request.get(`${post}index.md`)).text();
	expect(copied.replaceAll("\r\n", "\n")).toBe(file);
	expect(
		await page.evaluate(() => (window as unknown as { seen: string[] }).seen),
	).toEqual([event]);
	await expect(button(page)).toHaveText(label);
});

test("when the browser refuses the copy, the Markdown opens", async ({
	page,
}) => {
	await page.addInitScript(() => {
		navigator.clipboard.write = () => Promise.reject(new Error("refused"));
	});
	await page.goto(post);
	const request = page.waitForRequest(
		(it) => it.isNavigationRequest() && it.url().endsWith("/index.md"),
	);
	await button(page).click();
	await request;
});

test("the button is small and stays in its row", async ({ page }, {
	project,
}) => {
	// A post with a badge has the longest row.
	await page.goto(`http://localhost:${draftPort}/posts/example-reading-notes/`);
	const row = page.locator("[data-post-slug]", { has: button(page) });
	const [outer, inner] = await Promise.all([
		row.boundingBox(),
		button(page).boundingBox(),
	]);
	if (!outer || !inner) throw new Error("The button is missing");
	expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width + 1);
	// The browser can give 23.99998 for a button of 24 pixels.
	const height = Math.round(inner.height);
	expect(height).toBeGreaterThanOrEqual(24);
	expect(height).toBeLessThanOrEqual(32);
	for (const isDark of [false, true]) {
		await page.evaluate(
			(isDark) => document.documentElement.classList.toggle("dark", isDark),
			isDark,
		);
		await page.screenshot({
			path: `test-results/pictures/${project.name}/copy-markdown-${isDark ? "dark" : "light"}.jpg`,
			quality: 80,
			type: "jpeg",
		});
	}
});
