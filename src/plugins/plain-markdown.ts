/* A post as Markdown that reads well anywhere: the blocks, notes, samples and cards of
   this blog become ordinary titles, tables, lists, quotes and links. The lines of the
   post stay as they were written, and code is left alone. Used for the Markdown
   address of a post and for the RSS feed. Guide: docs/markdown-for-ai.md */

type Options = {
	/** The full address of the post, for links that only work on this site. */
	address: string;
	/** The names of the blocks. A block without a title of its own gets the one given here. */
	blocks: Record<string, string | undefined>;
	/** The names of the notes, such as `tip`. */
	notes: string[];
	/** The words of the link to what only the page can show. */
	onPage: string;
};

const FENCE = /^(\s*)(`{3,}|~{3,})(.*)$/;
const CONTAINER = /^(:{3,})([\w-]+)(?:\[(.*)\])?(?:\{.*\})?\s*$/;
const CARD = /^::github\{.*?repo="([^"]+)".*\}\s*$/;
const ALERT = /^>\s*\[!(\w+)\]\s*$/;
const PICTURE = /^!\[(.*)\]\(\.{1,2}\/[^)]*\)\s*$/;
/** Inline code first, so that a link inside it is not taken for one. */
const LOCAL_LINK = /(`+).*?\1|\]\(((?:\/|#)[^)\s]*)/g;

const capitalize = (word: string) =>
	word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

const isFenceEnd = (line: string, mark: string) => {
	const text = line.trim();
	return text.length >= mark.length && text === mark[0].repeat(text.length);
};

/** The line that closes a fence or a block, or the end of the text. */
function findEnd(lines: string[], start: number, closes: RegExp | string) {
	for (let index = start; index < lines.length; index++) {
		if (typeof closes === "string") {
			if (isFenceEnd(lines[index], closes)) return index;
			continue;
		}
		if (closes.test(lines[index])) return index;
		const mark = lines[index].match(FENCE)?.[2];
		if (mark) index = findEnd(lines, index + 1, mark);
	}
	return lines.length;
}

const trimBlank = (lines: string[]) => {
	const filled = (line: string) => line.trim() !== "";
	return lines.slice(lines.findIndex(filled), lines.findLastIndex(filled) + 1);
};

const quote = (title: string, lines: string[]) => [
	`> **${title}**`,
	">",
	...trimBlank(lines).map((line) => (line ? `> ${line}` : ">")),
];

function convert(lines: string[], options: Options): string[] {
	const { address, blocks, notes, onPage } = options;
	const link = `[${onPage}](${address})`;
	const result: string[] = [];

	for (let index = 0; index < lines.length; index++) {
		const line = lines[index];

		const fence = line.match(FENCE);
		if (fence) {
			const [, indent, mark, info] = fence;
			const end = findEnd(lines, index + 1, mark);
			const title = info.match(/\btitle=(["'])(.*?)\1/)?.[2];
			const language = info.trim().match(/^[^\s{]*/)?.[0] ?? "";
			if (title) result.push(`${indent}**${title}**`, "");
			result.push(
				`${indent}${mark}${language === "prompt" ? "text" : language}`,
				...lines.slice(index + 1, end + 1),
			);
			index = end;
			continue;
		}

		const container = line.match(CONTAINER);
		if (container) {
			const [, colons, name, label] = container;
			const isNote = notes.includes(name);
			if (isNote || name in blocks || name === "embed") {
				const end = findEnd(
					lines,
					index + 1,
					new RegExp(`^:{${colons.length},}\\s*$`),
				);
				const inner = convert(lines.slice(index + 1, end), options);
				const title = label ?? blocks[name];
				if (isNote) result.push(...quote(label ?? capitalize(name), inner));
				else {
					if (title)
						result.push(
							name === "embed" ? `**${title}** (${link})` : `**${title}**`,
							"",
						);
					result.push(...trimBlank(inner));
				}
				index = end;
				continue;
			}
		}

		const alert = line.match(ALERT)?.[1];
		if (alert && notes.includes(alert.toLowerCase())) {
			result.push(`> **${capitalize(alert)}**`, ">");
			continue;
		}

		if (line.startsWith("<!--")) {
			index = findEnd(lines, index, /-->/);
			continue;
		}

		const repository = line.match(CARD)?.[1];
		const picture = line.match(PICTURE)?.[1];
		if (repository)
			result.push(`[${repository}](https://github.com/${repository})`);
		else if (picture !== undefined) result.push(`*${picture}* (${link})`);
		else
			result.push(
				line.replace(LOCAL_LINK, (match, _ticks, href) =>
					href ? `](${new URL(href, address)}` : match,
				),
			);
	}
	return result;
}

export const toPlainMarkdown = (markdown: string, options: Options) =>
	convert(markdown.split(/\r?\n/), options).join("\n").trim();
