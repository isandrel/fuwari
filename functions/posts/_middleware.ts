/* Cloudflare Pages runs this for the addresses in public/_routes.json. A tool that asks
   for Markdown, as some coding agents do, gets a post as Markdown at the address of its
   page. Everyone else gets the page. Guide: docs/markdown-for-ai.md */

type Context = {
	request: Request;
	env: { ASSETS: { fetch: (address: URL) => Promise<Response> } };
	next: () => Promise<Response>;
};

/** How much a request wants a type, from 0 to 1, by its Accept header. */
function wish(accept: string, type: string): number {
	for (const part of accept.toLowerCase().split(",")) {
		const [name, ...parameters] = part.split(";").map((it) => it.trim());
		if (name !== type) continue;
		const quality = parameters.find((it) => it.startsWith("q="));
		return quality ? Number(quality.slice(2)) || 0 : 1;
	}
	return 0;
}

export function wantsMarkdown(accept: string | null): boolean {
	const markdown = wish(accept ?? "", "text/markdown");
	return markdown > 0 && markdown >= wish(accept ?? "", "text/html");
}

export async function onRequest({ request, env, next }: Context) {
	if (!wantsMarkdown(request.headers.get("Accept"))) return next();
	const address = new URL(request.url);
	address.pathname = `${address.pathname.replace(/\/$/, "")}/index.md`;
	const post = await env.ASSETS.fetch(address);
	// An address without a post, or a post without Markdown, answers as before.
	const isMarkdown = post.headers.get("Content-Type")?.includes("markdown");
	return post.ok && isMarkdown ? post : next();
}
