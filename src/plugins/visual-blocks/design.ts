import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { z } from "astro/zod";
import type { RenderOptions } from "pele";
import { parse } from "smol-toml";
import type { VFile } from "vfile";
import { codeToCss } from "../expressive-code/colors";
import { blocks } from "./blocks";
import { motion, sizes } from "./define";

const share = z.number().min(0).max(1);
const strength = z.tuple([share, z.number().min(0)]);

const tone = z.object({ hue: z.number(), light: share, dark: share }).strict();
const colors = z
	.object({
		accent: strength,
		tint: strength,
		edge: strength,
		outline: strength,
		arrow: strength,
		"mark-chroma": z.number().min(0),
		"mark-soft": share,
	})
	.strict();

const codeColors = z
	.object({
		surface: strength,
		bar: strength,
		edge: strength,
		text: strength,
		quiet: strength,
		word: strength,
		mark: strength,
		"mark-edge": strength,
	})
	.strict();

/** What a post can write in {} after a block, and the config in its section. */
export const blockOptions = Object.fromEntries(
	Object.entries(blocks).map(([name, { options }]) => [
		name,
		sizes
			.merge(motion)
			.partial()
			.extend({ tones: z.array(z.string()).min(1), ...options })
			.strict(),
	]),
);

/** What the theme brings and a post may set again. */
const element = sizes.partial().extend({ tones: z.array(z.string()).min(1) });
const admonition = element
	.partial({ tones: true })
	.extend({ types: z.record(z.string()) })
	.strict();

const link = element
	.extend({
		preview: z.boolean(),
		delay: z.number().min(0),
		width: z.string(),
		all: z.string(),
		mentions: z.boolean(),
		"mentions-title": z.string(),
	})
	.strict();

const search = z
	.object({
		dates: z.boolean(),
		"list-pages": z.boolean(),
		"image-preview": z.enum(["none", "standard", "large"]),
	})
	.strict();

const kind = z
	.object({
		label: z.string(),
		icon: z.string(),
		tone: z.string(),
		opens: z.string().optional(),
		without: z.array(z.string()),
	})
	.strict();

const markdown = z
	.object({
		enabled: z.boolean(),
		button: z.boolean(),
		label: z.string(),
		done: z.string(),
		icon: z.string(),
		event: z.string(),
		"on-page": z.string(),
	})
	.strict();

const series = z
	.object({
		enabled: z.boolean(),
		badge: z.boolean(),
		"badge-text": z.string(),
		label: z.string(),
		icon: z.string(),
		names: z.record(z.string()),
	})
	.strict();

const outdated = z
	.object({
		enabled: z.boolean(),
		after: z.number().int().positive(),
		text: z.string(),
		tone: z.string(),
		icon: z.string(),
	})
	.strict();

const pixels = z.number().positive();
const sharePicture = z
	.object({
		enabled: z.boolean(),
		width: pixels,
		height: pixels,
		tone: z.string(),
		border: z.number().min(0),
		padding: z.number().min(0),
		radius: z.number().min(0),
		title: z.array(pixels).min(1),
		site: pixels,
		label: pixels,
		family: z.string(),
		bold: z.string(),
		regular: z.string(),
		colors: z
			.object({
				back: strength,
				card: strength,
				title: strength,
				site: strength,
				label: strength,
			})
			.strict(),
	})
	.strict();

const schema = z
	.object({
		tones: z.record(tone),
		colors: z.object({ light: colors, dark: colors }).strict(),
		sizes,
		motion,
		diagram: z
			.object({
				space: z.string(),
				padding: z.string(),
				radius: z.string(),
				"box-radius": z.string(),
				"font-size": z.number().positive(),
				"wrapping-width": z.number().positive(),
				"node-spacing": z.number().positive(),
				shapes: z.record(z.string()),
				view: z
					.object({
						enabled: z.boolean(),
						scale: z.number().min(1),
						zoom: z.number().min(1),
						open: z.string(),
						close: z.string(),
						"zoom-in": z.string(),
						"zoom-out": z.string(),
						reset: z.string(),
					})
					.strict(),
			})
			.strict(),
		admonition,
		github: element.strict(),
		link,
		search,
		kinds: z.record(kind),
		markdown,
		share: sharePicture,
		series,
		outdated,
		code: z
			.object({
				radius: z.string(),
				"font-size": z.string(),
				"line-height": z.string(),
				narrow: z.string(),
				"inside-block": z.object({ "line-numbers": z.boolean() }).strict(),
				prompt: z.object({ tone: z.string() }).strict(),
				light: codeColors,
				dark: codeColors,
				syntax: z.record(
					z
						.object({
							tone: z.string().optional(),
							scopes: z.array(z.string()).min(1),
							style: z.enum(["italic", "bold"]).optional(),
						})
						.strict(),
				),
				terminal: z
					.object({
						red: z.number(),
						green: z.number(),
						yellow: z.number(),
						blue: z.number(),
						magenta: z.number(),
						cyan: z.number(),
					})
					.strict(),
				marks: z
					.object({ del: z.number(), ins: z.number(), mark: z.number() })
					.strict(),
			})
			.strict(),
		...blockOptions,
	})
	.strict();

export type BlockOptions = { tones: string[] } & Record<string, unknown>;

type Values = Record<string, unknown>;
/** Values and where they come from: a file, or a place in a post. */
export type Layer = { from: string; values: Values };

const isTable = (value: unknown): value is Values =>
	typeof value === "object" && value !== null && !Array.isArray(value);

/** Later values win. Tables are merged; anything else, a list too, is replaced. */
function merge(base: Values, over: Values): Values {
	const result = { ...base };
	for (const [key, value] of Object.entries(over)) {
		const before = result[key];
		result[key] =
			isTable(before) && isTable(value) ? merge(before, value) : value;
	}
	return result;
}

const holds = (values: unknown, [key, ...rest]: (string | number)[]): boolean =>
	key === undefined ||
	(typeof values === "object" &&
		values !== null &&
		key in values &&
		holds((values as Values)[key], rest));

/** Names each wrong key, and the last layer that sets it. */
export function explain({ issues }: z.ZodError, layers: Layer[]): string {
	return issues
		.map((issue) => {
			const path =
				issue.code === "unrecognized_keys"
					? [...issue.path, issue.keys[0]]
					: issue.path;
			const message =
				issue.code === "unrecognized_keys" ? "unknown key" : issue.message;
			const layer = layers.findLast(({ values }) => holds(values, path));
			return `${layer ? `${layer.from}: ` : ""}${path.join(".")}: ${message}`;
		})
		.join("; ");
}

/** Merges the layers, the later one on top, and checks the result. */
export function readDesign(layers: Layer[]): Design {
	const merged = layers.reduce<Values>(
		(result, { values }) => merge(result, values),
		{},
	);
	const { data, error } = schema.safeParse(merged);
	if (error) throw new Error(explain(error, layers));
	const known = Object.keys(data.tones);
	const checkTones = (names: string[], ...path: string[]) => {
		const wrong = names.find((name) => !known.includes(name));
		if (!wrong) return;
		const layer = layers.findLast(({ values }) => holds(values, path));
		throw new Error(
			`${layer?.from}: ${path.join(".")}: no tone is called "${wrong}"; there are ${known.join(", ")}`,
		);
	};
	const design = { ...data, layers };
	for (const name of [...Object.keys(blocks), "github", "admonition", "link"])
		checkTones(sectionOf(design, name).tones ?? [], name, "tones");
	for (const [type, name] of Object.entries(data.admonition.types))
		checkTones([name], "admonition", "types", type);
	checkTones([data.share.tone], "share", "tone");
	checkTones([data.outdated.tone], "outdated", "tone");
	checkTones([data.code.prompt.tone], "code", "prompt", "tone");
	for (const [name, { tone }] of Object.entries(data.code.syntax))
		if (tone) checkTones([tone], "code", "syntax", name, "tone");
	for (const [name, { tone }] of Object.entries(data.kinds))
		checkTones([tone], "kinds", name, "tone");
	for (const [shape, name] of Object.entries(data.diagram.shapes))
		checkTones([name], "diagram", "shapes", shape);
	return design;
}

export type Design = z.infer<typeof schema> & { layers: Layer[] };

/** Every file with this ending in a folder and the folders in it. */
export const findFiles = (folder: string, ending: string): string[] =>
	readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
		const path = join(folder, entry.name);
		if (entry.isDirectory()) return findFiles(path, ending);
		return entry.name.endsWith(ending) ? [path] : [];
	});

/**
 * Every .toml file under config/default, then under config/site. The name of a
 * file is the name of its section, and folders only keep order. The site is always
 * built from its root, where the config folder is.
 */
export function loadDesign(folders = ["config/default", "config/site"]) {
	return readDesign(
		folders
			.flatMap((folder) => findFiles(folder, ".toml"))
			.map((from) => {
				try {
					const values = parse(readFileSync(from, "utf8"));
					return { from, values: { [basename(from, ".toml")]: values } };
				} catch (error) {
					throw new Error(`${from}: ${(error as Error).message}`);
				}
			}),
	);
}

/** The kind of a post, by the `kind` of its front matter. */
export function kindOf(design: Design, name: string) {
	const kind = Object.hasOwn(design.kinds, name) && design.kinds[name];
	if (!kind)
		throw new Error(
			`no kind of post is called "${name}"; there are ${Object.keys(design.kinds).join(", ")}`,
		);
	return { name, ...kind };
}

/** What a post sets under `design` in its front matter. */
export function readFrontMatter(place: string, file: VFile): Layer {
	const from = `${place}, design in the front matter`;
	const values: unknown = file.data.astro?.frontmatter?.design ?? {};
	if (!isTable(values)) throw new Error(`${from}: must hold sections`);
	const shared = ["tones", "colors", "code", "kinds", "search"].find(
		(name) => name in values,
	);
	if (shared)
		throw new Error(
			`${from}: ${shared}: only for the whole site, in config/site`,
		);
	return { from, values };
}

/** The options of one block after the post has its say, and the CSS for what it changes. */
export function resolveBlock(design: Design, name: string, ...post: Layer[]) {
	const changed = readDesign([...design.layers, ...post]);
	const options: Design["motion"] & BlockOptions = {
		...changed.motion,
		...sectionOf(changed, name),
	};
	const before = { ...design.motion, ...sectionOf(design, name) };
	const style = [
		declareSizes(changed.sizes, design.sizes),
		declareSizes(options, before),
	];
	return { options, style: style.filter(Boolean).join(";") };
}

const declare = (values: Record<string, unknown>) =>
	Object.entries(values)
		.map(([key, value]) => `--vb-${key}:${[value].flat().join(" ")}`)
		.join(";");

export const sectionOf = (design: Design, name: string) =>
	(design as unknown as Record<string, BlockOptions>)[name];

const cssKeys = [...Object.keys(sizes.shape), "duration"];

/** The CSS values among these options as variables, without those already set to the same. */
const declareSizes = (options: Values, set: Values = {}) =>
	declare(
		Object.fromEntries(
			Object.entries(options).filter(
				([key, value]) => cssKeys.includes(key) && value !== set[key],
			),
		),
	);

/** The variables that src/styles/visual-blocks.css is written with. */
export function designToCss(design: Design): string {
	const { tones, colors, sizes, motion, diagram } = design;
	const { shapes, ...box } = diagram;
	const rules = [
		`:root{${declare({ ...colors.light, ...sizes, duration: motion.duration })}}`,
		...Object.keys(blocks).map(
			(name) => `.vb-${name}{${declareSizes(sectionOf(design, name))}}`,
		),
		`.card-github{${declareSizes(design.github)}}`,
		`.admonition{${declareSizes(design.admonition)}}`,
		`.vb-peek{${declareSizes(design.link)}}`,
		`:root.dark{${declare(colors.dark)}}`,
		codeToCss(design),
		`.mermaid{${declare({ space: box.space, padding: box.padding, radius: box.radius, "box-radius": box["box-radius"] })}}`,
	];
	for (const [name, { hue, light, dark }] of Object.entries(tones)) {
		const users = [
			`[data-tone="${name}"]`,
			...Object.keys(shapes)
				.filter((shape) => shapes[shape] === name)
				.map((shape) => `.pele-shape-${shape}`),
		].join(",");
		rules.push(
			`:is(${users}){--vb-hue:calc(var(--hue) + ${hue});--vb-lightness:${light}}`,
			`.dark :is(${users}){--vb-lightness:${dark}}`,
		);
	}
	return rules.join("\n");
}

export const diagramOptions = ({ diagram }: Design): RenderOptions => ({
	fontSize: diagram["font-size"],
	config: {
		flowchart: {
			wrappingWidth: diagram["wrapping-width"],
			nodeSpacing: diagram["node-spacing"],
		},
	},
});
