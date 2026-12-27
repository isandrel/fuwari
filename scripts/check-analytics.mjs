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

/** Cloudflare may show a data center, such as a CI runner, its bot page. */
const challenged = (response) =>
	response.headers.get("cf-mitigated") === "challenge";
const skipped = [];

const script = await request(umamiConfig.scriptUrl);
assert.ok(script.ok, `Tracking script returned HTTP ${script.status}`);
allowsBlog(script, "The Worker");

const preflight = await request(`${umamiConfig.baseUrl}/api/send`, {
	method: "OPTIONS",
	headers: {
		"Access-Control-Request-Method": "POST",
		"Access-Control-Request-Headers": "content-type",
	},
});
if (challenged(preflight)) skipped.push("counting a visit");
else allowsBlog(preflight, "Visit counting");

const page = await request(site);
if (challenged(page)) skipped.push("the tracking script on the home page");
else {
	assert.ok(page.ok, `The home page returned HTTP ${page.status}`);
	const tracker = (await page.text())
		.match(/<script\b[^>]*>/g)
		?.find((tag) => tag.includes(umamiConfig.websiteId));
	assert.ok(tracker, "The live home page has no tracking script");
	assert.ok(
		tracker.includes(`data-domains="${hostname}"`),
		`The tracking script does not count visits on ${hostname}`,
	);
}

const response = await request(`${umamiConfig.baseUrl}/public-stats`);
if (challenged(response)) skipped.push("the numbers");
else {
	allowsBlog(response, "Statistics");
	assert.ok(response.ok, `Statistics returned HTTP ${response.status}`);
	const { pageviews, visitors } = await response.json();
	assert.ok(
		Number.isInteger(pageviews) && Number.isInteger(visitors),
		"Statistics must hold two whole numbers",
	);
	console.log(`${pageviews} page views, ${visitors} unique visitors.`);
}

console.log(`The Worker accepts requests from ${origin}.`);
if (skipped.length)
	console.log(
		`Not checked, because Cloudflare stopped this machine as a bot: ${skipped.join(", ")}. Open the blog in an ordinary browser for these.`,
	);
