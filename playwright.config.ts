import { defineConfig, devices } from "@playwright/test";

/** Port for the preview server; override with E2E_PORT. */
const port = Number(process.env.E2E_PORT ?? 4321);
/** Port for the development server, the only place that shows drafts. */
export const draftPort = Number(process.env.E2E_DRAFT_PORT ?? 4322);

export default defineConfig({
	testDir: "./e2e",
	outputDir: "./test-results/playwright",
	reporter: "line",
	use: {
		baseURL: `http://localhost:${port}`,
		browserName: "chromium",
		trace: "retain-on-failure",
	},
	projects: [
		{ name: "phone", use: { ...devices["Pixel 7"] } },
		{ name: "tablet", use: { viewport: { width: 820, height: 1180 } } },
		{ name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
	],
	// The first serves the finished build, so run `bun run build` first.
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
	],
});
