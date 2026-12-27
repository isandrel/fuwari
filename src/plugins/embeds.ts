/* Samples in a post, each a plain HTML file in src/embeds:
   `:::embed[Title]{src="file.html"}`, a caption, `:::`. The file goes into the page
   when the site is built, inside a shadow root: its styles and those of the blog do
   not touch each other, but the colors of the blog still reach it, so it follows the
   dark mode. Guide: docs/visual-blocks.md */
import { readdirSync, readFileSync } from "node:fs";
import type { Element, ElementContent, Properties } from "hast";
import { h } from "hastscript";
import type { Root } from "mdast";
import type { ContainerDirective } from "mdast-util-directive";
import { toString as textOf } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import type { VFile } from "vfile";
import { isBlank } from "./visual-blocks/define";

const FOLDER = "src/embeds";
/** Nothing that runs, loads something or closes the shadow root early. */
const FORBIDDEN =
	/<\/?(?:script|iframe|link|object|embed|img|template)\b|\son\w+=|@import|url\(/i;

/** The content of each sample, by its path below src/embeds. */
type Embeds = Record<string, string>;

const listFiles = (folder = ""): string[] =>
	readdirSync(`${FOLDER}/${folder}`, { withFileTypes: true }).flatMap(
		(entry) =>
			entry.isDirectory()
				? listFiles(`${folder}${entry.name}/`)
				: `${folder}${entry.name}`,
	);

export function loadEmbeds(): Embeds {
	const shared = readFileSync(`${FOLDER}/base.css`, "utf8");
	return Object.fromEntries(
		listFiles()
			.filter((name) => name.endsWith(".html"))
			.map((name) => {
				const html = readFileSync(`${FOLDER}/${name}`, "utf8");
				const found = html.match(FORBIDDEN)?.[0].trim();
				if (found)
					throw new Error(`${FOLDER}/${name}: a sample cannot use ${found}`);
				return [name, `<style>${shared}</style>${html}`];
			}),
	);
}

/** Puts the file into each `:::embed`, and stops the build when it is not there. */
export function remarkEmbeds({ embeds }: { embeds: Embeds }) {
	return (tree: Root, file: VFile) => {
		visit(tree, "containerDirective", (node: ContainerDirective) => {
			if (node.name !== "embed") return;
			const name = node.attributes?.src ?? "";
			const sample = embeds[name];
			if (!sample)
				throw new Error(
					`${file.path}: :::embed needs {src="file.html"}, and "${name}" is not in ${FOLDER}`,
				);
			node.name = "html-embed";
			node.attributes = {};
			// The title is the first child.
			node.children.splice(1, 0, {
				type: "html",
				value: `<div data-pagefind-ignore><template shadowrootmode="open">${sample}</template></div>`,
			});
		});
	};
}

/** For rehype-components. */
export function EmbedComponent(
	properties: Properties | undefined,
	children: ElementContent[],
): Element {
	if (!properties?.["has-directive-label"])
		throw new Error(":::embed needs a title: :::embed[Title]");
	const [label, sample, ...caption] = children.filter((node) => !isBlank(node));
	return h(
		"figure",
		{
			class: "vb vb-embed",
			"aria-label": textOf(label),
			dataTone: "blue",
		},
		[
			h("p", { class: "vb-title" }, (label as Element).children),
			sample,
			caption.length > 0 ? h("figcaption", caption) : null,
		],
	);
}

/** Feed readers drop styles, so they get the title, the caption and where to look. */
export const embedsToMarkdown = (markdown: string) =>
	markdown.replace(
		/^(:{3,})embed\[(.*)\]\{.*\}[ \t]*\n([\s\S]*?)^\1[ \t]*$/gm,
		(_match, _colons, title, caption) =>
			`**${title}** (drawn on the page of this post)\n\n${caption}`,
	);
