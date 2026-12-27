import { h } from "hastscript";
// biome-ignore lint/suspicious/noShadowRestrictedNames: <toString from mdast-util-to-string>
import { toString } from "mdast-util-to-string";

/* Visual blocks for posts. Each one is a `:::name[Title]` directive around plain
   Markdown (a table or a list), so all data stays in the post. Paragraphs after
   the table or list become the caption. The result is static HTML with every
   label and number as text, so it needs no script and no separate description.
   Wrong input stops the build.
   Settings: visualBlocksConfig in src/config.ts. Looks: src/styles/visual-blocks.css.
   Examples: src/content/posts/visual-blocks.md. Guide: docs/visual-blocks.md */

function fail(name, problem) {
	throw new Error(`:::${name} ${problem}`);
}

const isElement = (node, ...tagNames) =>
	node?.type === "element" && tagNames.includes(node.tagName);

const isOnlyStrong = ({ children }) =>
	children.length === 1 && isElement(children[0], "strong");

const isBlank = (node) => node.type === "text" && node.value.trim() === "";

/** Splits a directive into its title, its table or list, and its caption. */
function readBlock(name, properties, children, dataTag) {
	const { "has-directive-label": hasLabel, ...options } = properties ?? {};
	if (Object.keys(options).length > 0) fail(name, "takes no options in {}");
	const nodes = children.filter((node) => !isBlank(node));
	const title = hasLabel ? nodes.shift().children : undefined;
	const data = nodes.shift();
	if (!isElement(data, dataTag))
		fail(name, `must start with a <${dataTag}> written in Markdown`);
	return { title, data, caption: nodes };
}

function frame(name, { title, caption }, body, tagName = "figure") {
	return h(
		tagName,
		{
			class: `vb vb-${name}`,
			"aria-label": title && toString({ children: title }),
		},
		[
			title ? h("p", { class: "vb-title" }, title) : null,
			...[body].flat(),
			caption.length > 0 ? h("figcaption", caption) : null,
		],
	);
}

/** Gives an element the color at this place in the settings, from the start again after the last. */
function paint(element, colors, index) {
	const { hue, light, dark } = colors[index % colors.length];
	element.properties.className = [
		...(element.properties.className ?? []),
		"vb-color",
	];
	element.properties.style = [
		element.properties.style,
		`--vb-hue:calc(var(--hue) + ${hue})`,
		`--vb-light:${light}`,
		`--vb-dark:${dark}`,
	]
		.filter(Boolean)
		.join(";");
	return element;
}

/** Table rows as lists of cells, without the header row. */
function readRows(name, table, widths) {
	const body = table.children.find((node) => isElement(node, "tbody"));
	const rows = (body?.children ?? [])
		.filter((node) => isElement(node, "tr"))
		.map((row) => row.children.filter((node) => isElement(node, "td")));
	if (rows.length === 0) fail(name, "needs at least one row");
	if (!widths.includes(rows[0].length))
		fail(name, `needs ${widths.join(" or ")} columns, not ${rows[0].length}`);
	return rows;
}

/** Reads "77%", "+77%", "$1,000" or "2.5 s" and keeps the text as written. */
function readNumber(name, cell) {
	const text = toString(cell).trim();
	const match = text.match(/^([^\d.-]*)(\d[\d,]*(?:\.\d+)?)(\D*)$/);
	if (!match) fail(name, `cannot read "${text}" as a number of zero or more`);
	return {
		text,
		value: Number(match[2].replaceAll(",", "")),
		unit: match[1].replace("+", "") + match[3],
	};
}

function requireOneUnit(name, numbers) {
	const units = new Set(numbers.map(({ unit }) => unit));
	if (units.size > 1)
		fail(name, `mixes units: ${[...units].map((u) => `"${u}"`).join(", ")}`);
}

const percent = (value, whole) => `${((value / whole) * 100).toFixed(2)}%`;

/**
 * `| Label | Value |`, or `| Label | Value | Low | High |` to draw a range.
 * A label in bold brings its bar forward. A row without a value starts a group
 * with a color of its own.
 */
function Bars(properties, children, { colors }) {
	const name = "bars";
	const block = readBlock(name, properties, children, "table");
	const rows = readRows(name, block.data, [2, 4]).map(
		([label, value, low, high]) => {
			const isFilled = (cell) => cell && toString(cell).trim() !== "";
			if (!isFilled(value)) return { label };
			const row = { label, value: readNumber(name, value) };
			if (!isFilled(low) && !isFilled(high)) return row;
			row.low = readNumber(name, low);
			row.high = readNumber(name, high);
			if (row.low.value > row.value.value || row.high.value < row.value.value)
				fail(name, `has a value outside its range: "${toString(label)}"`);
			return row;
		},
	);
	const numbers = rows
		.flatMap(({ value, low, high }) => [value, low, high])
		.filter(Boolean);
	requireOneUnit(name, numbers);
	const largest = Math.max(...numbers.map(({ value }) => value));
	if (!(largest > 0)) fail(name, "needs a value above zero");

	const hasFocus = ({ label, value }) => value && isOnlyStrong(label);
	const classes = [
		rows.some(({ low }) => low) && "vb-ranged",
		rows.some(hasFocus) && "vb-focused",
	].filter(Boolean);

	let group = -1;
	return frame(
		name,
		block,
		h(
			"ul",
			{ class: classes },
			rows.map((row) => {
				if (!row.value) {
					group += 1;
					return h("li", { class: "vb-group" }, row.label.children);
				}
				const bar = h("li", { class: hasFocus(row) ? "vb-focus" : null }, [
					h("span", { class: "vb-label" }, row.label.children),
					" ",
					h("span", { class: "vb-value" }, row.value.text),
					" ",
					row.low
						? h(
								"span",
								{ class: "vb-low-high" },
								`${row.low.text}–${row.high.text}`,
							)
						: null,
					h("span", { class: "vb-track", "aria-hidden": "true" }, [
						h("span", {
							class: "vb-fill",
							style: `width:${percent(row.value.value, largest)}`,
						}),
						row.low
							? h("span", {
									class: "vb-range",
									style: `left:${percent(row.low.value, largest)};width:${percent(row.high.value - row.low.value, largest)}`,
								})
							: null,
					]),
				]);
				return paint(bar, colors, Math.max(group, 0));
			}),
		),
	);
}

/** `| Part | Share |` or `| Part | Share | Note |`: one bar for the whole. */
function Split(properties, children, { colors, split: { tolerance } }) {
	const name = "split";
	const block = readBlock(name, properties, children, "table");
	const parts = readRows(name, block.data, [2, 3]).map(
		([label, share, note]) => ({ label, share: readNumber(name, share), note }),
	);
	if (parts.length > colors.length)
		fail(name, `holds up to ${colors.length} parts, one for each color`);
	const shares = parts.map(({ share }) => share);
	requireOneUnit(name, shares);
	const total = shares.reduce((sum, { value }) => sum + value, 0);
	if (shares[0].unit === "%" && Math.abs(total - 100) > tolerance)
		fail(name, `adds up to ${total}%, not 100%`);

	return frame(name, block, [
		h(
			"div",
			{ class: "vb-whole", "aria-hidden": "true" },
			shares.map(({ value }, index) =>
				paint(
					h("span", { class: "vb-part", style: `flex-grow:${value}` }),
					colors,
					index,
				),
			),
		),
		h(
			"ul",
			parts.map(({ label, share, note }, index) =>
				h("li", [
					paint(
						h("span", { class: "vb-part", "aria-hidden": "true" }),
						colors,
						index,
					),
					h("span", { class: "vb-value" }, share.text),
					" ",
					h("span", { class: "vb-label" }, label.children),
					" ",
					note && toString(note).trim()
						? h("div", { class: "vb-body" }, note.children)
						: null,
				]),
			),
		),
	]);
}

/** `| Step | Count |`, from the largest count to the smallest. */
function Funnel(properties, children, { locale, funnel: { shareDigits } }) {
	const name = "funnel";
	const shareFormat = new Intl.NumberFormat(locale, {
		style: "percent",
		maximumSignificantDigits: shareDigits,
	});
	const block = readBlock(name, properties, children, "table");
	const steps = readRows(name, block.data, [2]).map(([label, count]) => ({
		label,
		count: readNumber(name, count),
	}));
	requireOneUnit(
		name,
		steps.map(({ count }) => count),
	);
	const whole = steps[0].count.value;
	if (steps.some(({ count }) => count.value === 0))
		fail(name, "cannot hold a step of zero");

	return frame(
		name,
		block,
		h(
			"ol",
			steps.map(({ label, count }, index) => {
				const above = steps[index - 1]?.count.value;
				if (count.value > above)
					fail(name, `goes up at "${toString(label)}"; a step can only shrink`);
				const width = percent(count.value, whole);
				return h("li", [
					index > 0
						? h(
								"span",
								{
									class: "vb-share",
									style: `--from:${percent(above, whole)};--to:${width}`,
								},
								[h("span", `↓ ${shareFormat.format(count.value / above)}`)],
							)
						: null,
					" ",
					h("span", { class: "vb-label" }, label.children),
					" ",
					h("span", { class: "vb-value" }, count.text),
					h("span", { class: "vb-track", "aria-hidden": "true" }, [
						h("span", { class: "vb-fill", style: `width:${width}` }),
					]),
				]);
			}),
		),
	);
}

/** Turns list items that open with **a bold name** into a name and a body, each in its color. */
function readItems(name, list, colors) {
	return list.children
		.filter((node) => isElement(node, "li"))
		.map((item, index) => {
			const nodes = item.children.filter((node) => !isBlank(node));
			const lead = isElement(nodes[0], "p") ? nodes[0].children : nodes;
			if (!isElement(lead[0], "strong"))
				fail(name, `items must open with **a bold name**: "${toString(item)}"`);
			const title = lead.shift();
			if (lead[0]?.type === "text") lead[0].value = lead[0].value.trimStart();
			const body = nodes.filter(
				(node) => !isElement(node, "p") || node.children.length > 0,
			);
			return paint(
				h("li", [
					h("p", { class: "vb-name" }, title.children),
					body.length > 0 ? h("div", { class: "vb-body" }, body) : null,
				]),
				colors,
				index,
			);
		});
}

/**
 * A bullet list; every item becomes a card. Items can hold code blocks. A last
 * paragraph that is all bold is the point of the card and sits at its foot.
 */
function Cards(properties, children, { colors }) {
	const name = "cards";
	const block = readBlock(name, properties, children, "ul");
	const items = readItems(name, block.data, colors);
	for (const { children: parts } of items) {
		const last = parts[1]?.children.at(-1);
		if (isElement(last, "p") && isOnlyStrong(last))
			last.properties.className = ["vb-point"];
	}
	return frame(name, block, h("ul", items));
}

/** A bullet list; the bold start of every item is shown as a large figure. */
function Stats(properties, children, { colors }) {
	const name = "stats";
	const block = readBlock(name, properties, children, "ul");
	return frame(name, block, h("ul", readItems(name, block.data, colors)));
}

/** A numbered list; every item is one short step. */
function Steps(properties, children, { colors }) {
	const name = "steps";
	const block = readBlock(name, properties, children, "ol");
	return frame(name, block, h("ol", readItems(name, block.data, colors)));
}

/** A bullet list with the few points a hurried reader should leave with. */
function Takeaways(properties, children) {
	const name = "takeaways";
	const block = readBlock(name, properties, children, "ul");
	if (!block.title) fail(name, "needs a title, as in :::takeaways[In short]");
	if (block.caption.length > 0) fail(name, "holds one list and nothing else");
	return frame(name, block, block.data, "section");
}

/** The directive names, as written in a post, and what draws each one. */
const blocks = {
	bars: Bars,
	cards: Cards,
	funnel: Funnel,
	split: Split,
	stats: Stats,
	steps: Steps,
	takeaways: Takeaways,
};

/**
 * The components for rehype-components, drawn with these settings.
 * @param {import("../types/config").VisualBlocksConfig & { locale: string }} config
 */
export const visualBlocks = (config) =>
	Object.fromEntries(
		Object.entries(blocks).map(([name, draw]) => [
			name,
			(properties, children) =>
				paint(draw(properties, children, config), config.colors, 0),
		]),
	);

const names = Object.keys(blocks).join("|");
const fence = new RegExp(
	`^(:{3,})(?:${names})(?:\\[(.*)\\])?(?:\\{.*\\})?[ \\t]*\\n([\\s\\S]*?)^\\1[ \\t]*$`,
	"gm",
);

/** For feed readers: the same title, table or list, and caption, without the `:::` lines. */
export function visualBlocksToMarkdown(markdown) {
	return markdown.replace(
		fence,
		(_match, _colons, title, content) =>
			`${title ? `**${title}**\n\n` : ""}${content}`,
	);
}
