/* Checks the live visitor counters the way a reader's browser uses them.
   It only reads, so it adds no visit. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { umamiConfig } from "../src/config.ts";

const TIMEOUT_MS = 15_000;
const site = (await readFile("astro.config.mjs", "utf8")).match(
	/^\s*site:\s*"([^"]+)"/m,
)?.[1];
assert.ok(site, "astro.config.mjs must set `site`");
const { origin, hostname } = new URL(site);
const request = (url, init = {}) =>
	fetch(url, {
		...init,
		headers: { Origin: origin, ...init.headers },
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});
const allowsBlog = (response, name) =>
	assert.equal(
		response.headers.get("Access-Control-Allow-Origin"),
		origin,
		`${name} refuses requests from ${origin} (HTTP ${response.status}). Set ALLOWED_ORIGIN in the umami-proxy Worker to this address.`,
	);

const page = await (await request(site)).text();
const tracker = page
	.match(/<script\b[^>]*>/g)
	?.find((tag) => tag.includes(umamiConfig.websiteId));
assert.ok(tracker, "The live home page has no tracking script");
assert.ok(
	tracker.includes(`data-domains="${hostname}"`),
	`The tracking script does not count visits on ${hostname}`,
);

const script = await request(umamiConfig.scriptUrl);
assert.ok(script.ok, `Tracking script returned HTTP ${script.status}`);

allowsBlog(
	await request(`${umamiConfig.baseUrl}/api/send`, {
		method: "OPTIONS",
		headers: {
			"Access-Control-Request-Method": "POST",
			"Access-Control-Request-Headers": "content-type",
		},
	}),
	"Visit counting",
);

const response = await request(`${umamiConfig.baseUrl}/public-stats`);
allowsBlog(response, "Statistics");
assert.ok(response.ok, `Statistics returned HTTP ${response.status}`);
const { pageviews, visitors } = await response.json();
assert.ok(
	Number.isInteger(pageviews) && Number.isInteger(visitors),
	"Statistics must hold two whole numbers",
);
console.log(
	`Visitor counters work on ${origin}: ${pageviews} page views, ${visitors} unique visitors.`,
);
