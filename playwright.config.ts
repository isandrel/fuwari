import { defineConfig, devices } from "@playwright/test";

/** Port for the preview server; override with E2E_PORT. */
const port = Number(process.env.E2E_PORT ?? 4321);
/** Port for the development server, the only place that shows drafts. */
export const draftPort = Number(process.env.E2E_DRAFT_PORT ?? 4322);

/** Port for the build as Cloudflare Pages serves it, with public/_headers and functions/. */
export const pagesPort = Number(process.env.E2E_PAGES_PORT ?? 4323);

export default defineConfig({
	testDir: "./e2e",
	outputDir: "./test-results/playwright",
	reporter: "line",
	use: {
		baseURL: `http://localhost:${port}`,
		browserName: "chromium",
		trace: "retain-on-failure",
		// Pictures of a whole page need its blocks drawn. The tests of motion turn it on.
		contextOptions: { reducedMotion: "reduce" },
	},
	projects: [
		// WebKit is the engine of Safari, which every iPhone and iPad browser uses.
		{ name: "iphone", use: { ...devices["iPhone 17"], browserName: "webkit" } },
		{ name: "ipad", use: { ...devices["iPad Pro 11"], browserName: "webkit" } },
		{
			name: "ipad-landscape",
			use: { ...devices["iPad Pro 11 landscape"], browserName: "webkit" },
		},
		{ name: "android", use: { ...devices["Pixel 7"] } },
		{ name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
	],
	// The first and the last serve the finished build, so run `bun run build` first.
	webServer: [
		{
			command: `bun run preview --port ${port}`,
			url: `http://localhost:${port}/`,
			reuseExistingServer: !process.env.CI,
		},
		{
			command: `bun run dev --port ${draftPort}`,
			url: `http://localhost:${draftPort}/`,
			reuseExistingServer: !process.env.CI,
		},
		{
			command: `bunx wrangler pages dev dist --port ${pagesPort} --compatibility-date 2026-01-01`,
			url: `http://localhost:${pagesPort}/`,
			reuseExistingServer: !process.env.CI,
			timeout: 120_000,
		},
	],
});
