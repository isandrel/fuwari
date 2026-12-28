import { expect, test } from "@playwright/test";
import { umamiConfig } from "../src/config";

// Temporary: pictures of the mock-ups in each state.
for (const theme of ["light", "dark"] as const)
	test(`states in ${theme}`, async ({ page }, { project }) => {
		await page.route(`${umamiConfig.baseUrl}/**`, (route) => route.abort());
		await page.emulateMedia({ colorScheme: theme });
		await page.goto("/posts/gemini-report-design/");
		let count = 0;
		const figure = (name: string) => page.getByRole("figure", { name });
		const take = async (title: string) => {
			await figure(title).screenshot({
				animations: "disabled",
				path: `test-results/pictures/states/${project.name}-${theme}-${String(count++).padStart(2, "0")}.jpg`,
				quality: 60,
				scale: "css",
				type: "jpeg",
			});
		};
		const press = (title: string, selector: string) =>
			figure(title).locator(selector).first().click();
		const first = "The report in a wide and in a narrow window";
		await take(first);
		await press(first, ".wide .button");
		await take(first);
		await figure(first).locator(".switch label", { hasText: "Narrow" }).click();
		await take(first);
		await press(first, ".narrow .button");
		await take(first);
		const sources = "Sources open under the paragraph";
		await take(sources);
		await figure(sources)
			.getByRole("radio", { name: "Show the sources of the first paragraph" })
			.click();
		await take(sources);
		const parts = "Four numbers, one whole";
		await take(parts);
		await figure(parts).locator(".parts li").nth(1).focus();
		await take(parts);
		await figure(parts).locator(".bars li").first().focus();
		await take(parts);
		const pairs = "The same chart in a wide";
		await take(pairs);
		await figure(pairs).locator(".switch label", { hasText: "Narrow" }).click();
		await take(pairs);
		const filter = "Press a name to see it alone";
		await take(filter);
		await press(filter, ".drone .set");
		await take(filter);
		await figure(filter).locator(".bars li").first().focus();
		await take(filter);
		await take("Four more parts of the report");
		const own = "The oldest survey still holds";
		await take(own);
		await figure(own).getByRole("button", { name: "By car" }).click();
		await take(own);
		await figure(own).getByRole("listitem").first().focus();
		await take(own);
		await take("A date is set for");
		expect(count).toBe(19);
	});
