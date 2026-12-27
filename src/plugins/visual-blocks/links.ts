import type { Element, ElementContent, Root } from "hast";
import { h } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";
import { SKIP, visit } from "unist-util-visit";
import type { VFile } from "vfile";
import { isElement } from "./define";
import { type Design, readFrontMatter, resolveBlock } from "./design";
import { type Post, postOf, readPosts } from "./posts";

const SECTION = "vb-references";

const hrefOf = (link: Element) => String(link.properties.href ?? "");
const hasClass = ({ properties }: Element, name: string) =>
	[properties.className].flat().includes(name);
/** One source, with and without the slash at its end. */
const plain = (href: string) => href.replace(/\/$/, "");
const withoutHash = (href: string) => plain(href.replace(/#.*$/, ""));

type Source = { item: Element; title: string; number: number; uses: number };

const list = (node: Element): Element[] =>
	node.children.filter((child): child is Element => isElement(child, "li"));

/** The words of the summary, without the count after them. */
function titleOf(section: Element): string {
	let title = "";
	visit(section, "element", (node) => {
		if (node.tagName === "summary") title = textOf(node.children[0]);
	});
	return title;
}

function readSources(section: Element, fail: (problem: string) => never) {
	const sources = new Map<string, Source>();
	visit(section, "element", (node) => {
		if (node.tagName !== "ul") return;
		for (const item of list(node)) {
			let link: Element | undefined;
			visit(item, "element", (child) => {
				if (child.tagName === "a") link ??= child;
			});
			if (!link)
				return fail(
					`:::references holds an item without a link: "${textOf(item)}"`,
				);
			const address = plain(hrefOf(link));
			if (sources.has(address))
				fail(`:::references lists a source twice: ${hrefOf(link)}`);
			sources.set(address, { item, title: textOf(link), number: 0, uses: 0 });
		}
		return SKIP;
	});
	return sources;
}

/** Puts the sources in the order of the text, and the ones that it does not link last. */
function drawList(section: Element, sources: Source[]): void {
	visit(section, "element", (box) => {
		if (!("dataMore" in box.properties)) return;
		const { dataMore: more, dataBack: back } = box.properties;
		const used = sources
			.filter(({ uses }) => uses > 0)
			.sort((a, b) => a.number - b.number);
		const rest = sources.filter(({ uses }) => uses === 0);
		for (const { item, number, uses } of used) {
			item.properties.id = `ref-${number}`;
			for (let use = 1; use <= uses; use++)
				item.children.push(
					{ type: "text", value: " " },
					h(
						"a",
						{
							class: "vb-back no-styling",
							href: `#cite-${number}-${use}`,
							role: "doc-backlink",
							"aria-label": `Back to the text${uses > 1 ? `, place ${use}` : ""}`,
						},
						uses > 1 ? `${back}${use}` : String(back),
					),
				);
		}
		const children = [
			used.length > 0
				? h(
						"ol",
						used.map(({ item }) => item),
					)
				: null,
			used.length > 0 && rest.length > 0
				? h("p", { class: "vb-more" }, String(more))
				: null,
			rest.length > 0
				? h(
						"ul",
						rest.map(({ item }) => item),
					)
				: null,
		];
		box.properties = {};
		box.children = children.filter((child) => child !== null);
		return SKIP;
	});
}

/**
 * Leads from the text to its sources and back, and between posts. A link in the
 * text to a source of `:::references` gets its number, and a link to another post
 * brings what its card shows. A link to a post, a draft or a section that is not
 * there stops the build. Runs after the blocks are drawn.
 */
export function rehypeLinks({ design }: { design: Design }) {
	return (tree: Root, file: VFile) => {
		const name = file.path?.split("/").slice(-2).join("/") ?? "post";
		const fail = (problem: string): never => {
			throw new Error(`${name}: ${problem}`);
		};
		const { options, style } = resolveBlock(
			design,
			"link",
			readFrontMatter(name, file),
		);
		let previews = 0;

		const sections: Element[] = [];
		const ids = new Set<string>();
		visit(tree, "element", (node) => {
			if (node.properties.id) ids.add(String(node.properties.id));
			if (hasClass(node, SECTION)) sections.push(node);
		});
		if (sections.length > 1) fail("holds more than one :::references");
		const [section] = sections;
		const sources: Map<string, Source> = section
			? readSources(section, fail)
			: new Map();

		let posts: Map<string, Post> | undefined;
		const readPost = (address: string): Post => {
			posts ??= readPosts();
			const post = posts.get(address);
			if (!post) return fail(`links to ${address}, which is not a post`);
			if (post.draft && file.data.astro?.frontmatter?.draft !== true)
				fail(`links to ${address}, which is a draft`);
			return post;
		};

		let last = 0;
		visit(tree, "element", (node, index, parent) => {
			// A number in a heading would show up in the table of contents.
			if (node === section || /^h[1-6]$/.test(node.tagName)) return SKIP;
			if (node.tagName !== "a" || !parent || index === undefined) return;
			const href = hrefOf(node);

			if (href.startsWith("#")) {
				if (!ids.has(decodeURIComponent(href.slice(1))))
					fail(`links to ${href}, which is not in this post`);
				return;
			}
			const address = postOf(href);
			if (address) {
				const { title, description, published } = readPost(address);
				Object.assign(node.properties, {
					dataPreview: "post",
					dataTitle: title,
					dataNote: description,
					dataDate: published,
				});
				previews++;
				return;
			}
			const source = sources.get(plain(href)) ?? sources.get(withoutHash(href));
			if (!source) return;
			if (source.uses === 0) source.number = ++last;
			source.uses++;
			const mark: ElementContent = h(
				"sup",
				{ class: "vb-cite", id: `cite-${source.number}-${source.uses}` },
				h(
					"a",
					{
						class: "no-styling",
						href: `#ref-${source.number}`,
						role: "doc-biblioref",
						"aria-label": `Reference ${source.number}: ${source.title}`,
						"data-preview": "source",
					},
					String(source.number),
				),
			);
			parent.children.splice(index + 1, 0, mark);
			previews++;
			return index + 2;
		});

		if (section) {
			section.properties.id ??= "references";
			section.properties.role = "doc-bibliography";
			section.properties.ariaLabel = titleOf(section);
			drawList(section, [...sources.values()]);
		}
		// One card for the whole post. src/scripts/link-cards.ts fills and places it.
		if (options.preview && previews > 0)
			tree.children.push(
				h(
					"div",
					{
						class: "vb-peek",
						popover: "manual",
						"data-tone": options.tones[0],
						"data-delay": String(options.delay),
						"data-pagefind-ignore": "all",
						style: [`--vb-width:${options.width}`, style]
							.filter(Boolean)
							.join(";"),
					},
					[
						h("div", { class: "vb-peek-body" }),
						h("a", { class: "vb-peek-all no-styling", href: "#" }, [
							String(options.all),
						]),
					],
				),
			);
		// For src/components/PostMentions.astro
		const { frontmatter } = file.data.astro ?? {};
		if (frontmatter && options.mentions)
			frontmatter.mentionsTitle = options["mentions-title"];
	};
}
