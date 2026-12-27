/* Visual blocks for posts. Each one is a `:::name[Title]{option=value}` directive
   around plain Markdown (a table or a list), so all data stays in the post.
   Paragraphs after the table or list become the caption. The result is static
   HTML with every label and number as text, so it needs no script and no separate
   description. Wrong input stops the build.
   Values: the config folder. Looks: src/styles/visual-blocks.css.
   Examples: src/content/posts/visual-blocks.md. Guide: docs/visual-blocks.md */
import { existsSync, readFileSync } from "node:fs";
import type { Element, ElementContent, Properties } from "hast";
import { h } from "hastscript";
import type { Root } from "mdast";
import type { ContainerDirective } from "mdast-util-directive";
import { toString as textOf } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import type { VFile } from "vfile";
import { blocks } from "./blocks";
import { type Context, isBlank, isElement } from "./define";
import {
	type BlockOptions,
	type Design,
	readFrontMatter,
	resolveBlock,
} from "./design";

/** Carries the options of a block, and its place for messages, from Markdown to HTML. */
const SETTINGS = "data-settings";
type Settings = { place: string; options: BlockOptions; style: string };

/** "2" and "true" as a number and a boolean, anything else as text. */
function readValue(value: string): unknown {
	if (value === "true" || value === "false") return value === "true";
	return /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : value;
}

function readAttributes(attributes: ContainerDirective["attributes"]) {
	const { tone, ...rest } = attributes ?? {};
	const values: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(rest))
		values[key] = readValue(value ?? "");
	if (tone) values.tones = tone.split(/[\s,]+/).filter(Boolean);
	return values;
}

/** Astro cuts the front matter off, so lines count from below it. */
function hiddenLines(file: VFile): number {
	if (!file.path || !existsSync(file.path)) return 0;
	const lines = (text: string) => text.split("\n").length;
	return lines(readFileSync(file.path, "utf8")) - lines(String(file.value));
}

/**
 * Works out the options of every block, and stops the build at a wrong one. The
 * later wins: config/default, config/site, `design` in the front matter, {} after
 * the block.
 */
export function remarkBlockOptions({ design }: { design: Design }) {
	return (tree: Root, file: VFile) => {
		const name = file.path?.split("/").slice(-2).join("/") ?? "post";
		const post = readFrontMatter(name, file);
		const hidden = hiddenLines(file);
		visit(tree, "containerDirective", (node: ContainerDirective) => {
			if (!(node.name in blocks)) return;
			const place = `${name}:${(node.position?.start.line ?? 0) + hidden}`;
			const resolved = resolveBlock(design, node.name, post, {
				from: place,
				values: { [node.name]: readAttributes(node.attributes) },
			});
			const settings: Settings = { place, ...resolved };
			node.attributes = { [SETTINGS]: JSON.stringify(settings) };
		});
	};
}

function draw(
	name: string,
	properties: Properties,
	children: ElementContent[],
	locale: string,
): Element {
	const { place, options, style }: Settings = JSON.parse(
		String(properties.dataSettings),
	);
	const fail = (problem: string): never => {
		throw new Error(`${place}: :::${name} ${problem}`);
	};
	const block = blocks[name];
	const nodes = children.filter((node) => !isBlank(node));
	const label = properties["has-directive-label"]
		? (nodes.shift() as Element)
		: undefined;
	const data = nodes.shift();
	if (!isElement(data, block.data))
		return fail(`must start with a <${block.data}> written in Markdown`);

	const paint: Context["paint"] = (element, index) => {
		element.properties.dataTone = options.tones[index % options.tones.length];
		return element;
	};
	const caption = nodes;
	const body = block.draw(
		{ title: label?.children, data, caption, locale, fail, paint },
		options,
	);
	return paint(
		h(
			block.tagName ?? "figure",
			{
				class: `vb vb-${name}`,
				style: style || undefined,
				"aria-label": label && textOf(label),
				"data-enter": options.enter ? "" : undefined,
				"data-hover": options.hover ? "" : undefined,
			},
			[
				label ? h("p", { class: "vb-title" }, label.children) : null,
				...body,
				caption.length > 0 ? h("figcaption", caption) : null,
			],
		),
		0,
	);
}

/** The components for rehype-components. */
export const visualBlocks = (locale: string) =>
	Object.fromEntries(
		Object.keys(blocks).map((name) => [
			name,
			(properties: Properties | undefined, children: ElementContent[]) =>
				draw(name, properties ?? {}, children, locale),
		]),
	);

const fence = new RegExp(
	`^(:{3,})(?:${Object.keys(blocks).join("|")})(?:\\[(.*)\\])?(?:\\{.*\\})?[ \\t]*\\n([\\s\\S]*?)^\\1[ \\t]*$`,
	"gm",
);

/** For feed readers: the same title, table or list, and caption, without the `:::` lines. */
export const visualBlocksToMarkdown = (markdown: string) =>
	markdown.replace(
		fence,
		(_match, _colons, title, content) =>
			`${title ? `**${title}**\n\n` : ""}${content}`,
	);
