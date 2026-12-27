/* Checks that a browser asks for a page again after a deploy, and keeps the files
   whose names change, and that a tool that asks for Markdown gets it. Give an address to
   check another copy of the site. */
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { publishedPaths } from "./drafts.mjs";

const TIMEOUT_MS = 15_000;
/** A new deploy needs a few seconds to reach the site's address. */
const TRIES = 7;
const WAIT_MS = 10_000;
const [post] = await publishedPaths();
const FRESH = [
	"/",
	post,
	`${post}index.md`,
	"/llms.txt",
	"/2/",
	"/archive/",
	"/rss.xml",
	"/sitemap.xml",
	"/robots.txt",
];
const site =
	process.argv[2] ??
	(await readFile("astro.config.mjs", "utf8")).match(
		/^\s*site:\s*"([^"]+)"/m,
	)?.[1];
assert.ok(site, "astro.config.mjs must set `site`");

/** Cloudflare may show a data center, such as a CI runner, its bot page. */
const skipped = [];
const ask = async (path, headers) => {
	const url = new URL(path, site);
	// An address that nobody asked for before has no older answer in a cache.
	url.searchParams.set("check", String(Date.now()));
	const response = await fetch(url, {
		headers,
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});
	if (response.headers.get("cf-mitigated") === "challenge") {
		skipped.push(path);
		return undefined;
	}
	assert.ok(response.ok, `${path} returned HTTP ${response.status}`);
	return response.headers;
};
const cacheControl = async (path) => {
	const headers = await ask(path);
	return headers && (headers.get("Cache-Control") ?? "");
};

const check = async () => {
	skipped.length = 0;
	for (const path of FRESH) {
		const value = await cacheControl(path);
		if (value === undefined) continue;
		assert.ok(
			/\bno-cache\b/.test(value) && !/max-age=[1-9]/.test(value),
			`${path} may be kept by a browser after a deploy (Cache-Control: ${value}). See public/_headers.`,
		);
	}

	const asset = (await readdir("dist/_astro")).find((name) =>
		name.endsWith(".js"),
	);
	const kept = await cacheControl(`/_astro/${asset}`);
	if (kept !== undefined)
		assert.match(kept, /max-age=[1-9]/, "Files in /_astro/ are not kept");

	for (const [accept, type] of [
		["text/markdown, text/html, */*", "text/markdown"],
		["text/html, */*", "text/html"],
	]) {
		const answer = await ask(post, { Accept: accept });
		assert.ok(
			!answer || answer.get("Content-Type")?.startsWith(type),
			`${post} answers "${accept}" with ${answer?.get("Content-Type")}. See functions/posts/_middleware.ts.`,
		);
	}
};

for (let left = TRIES - 1; ; left--) {
	try {
		await check();
		break;
	} catch (error) {
		if (left === 0) throw error;
		await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
	}
}

console.log(
	skipped.length
		? `What could be checked on ${new URL(site).host} is right.`
		: `A deploy shows at once on ${new URL(site).host}, and tools get Markdown.`,
);
if (skipped.length)
	console.log(
		`Not checked, because Cloudflare stopped this machine as a bot: ${[...new Set(skipped)].join(", ")}.`,
	);
