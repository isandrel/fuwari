/* Draws the picture that apps show beside a link: a card with the title, in the colors
   of the site. Settings: config/default/posts/share.toml. Guide: docs/share-pictures.md */
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import sharp from "sharp";
import { siteConfig } from "@/config";
import { oklchToHex } from "@/utils/oklch";
import { woffToTtf } from "@/utils/woff";
import type { Design } from "./visual-blocks/design";

type Options = Design["share"];
type Card = { title: string; label?: string; options: Options };

const fonts = new Map<string, string>();

/** The path of a font as a file that sharp can read. */
function fontFile(path: string): string {
	const known = fonts.get(path);
	if (known) return known;
	let file = path;
	if (path.endsWith(".woff")) {
		const folder = mkdtempSync(join(tmpdir(), "share-font-"));
		file = join(folder, `${basename(path, ".woff")}.ttf`);
		writeFileSync(file, woffToTtf(new Uint8Array(readFileSync(path))));
	}
	fonts.set(path, file);
	return file;
}

const toMarkup = (text: string) =>
	text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

/** Text as a picture of its own, as large as its letters. */
async function write(
	text: string,
	style: { font: string; file: string; color: string },
	box: { width: number; height?: number },
) {
	const { data, info } = await sharp({
		text: {
			text: `<span foreground="${style.color}">${toMarkup(text)}</span>`,
			font: style.font,
			fontfile: fontFile(style.file),
			rgba: true,
			...box,
			// Without a height, one point is one pixel. With one, the text shrinks to fit.
			...(box.height === undefined && { dpi: 72 }),
		},
	})
		.png()
		.toBuffer({ resolveWithObject: true });
	return { input: data, width: info.width, height: info.height };
}

export async function drawSharePicture(
	card: Card,
	tones: Design["tones"],
): Promise<Buffer> {
	const { options } = card;
	const { width, height, border, family } = options;
	const hue = siteConfig.themeColor.hue + tones[options.tone].hue;
	const color = (part: keyof Options["colors"]) =>
		oklchToHex(...options.colors[part], hue);
	const bold = { file: options.bold, font: `${family} Bold` };
	const start = border + options.padding;
	const room = width - 2 * start;

	const site = await write(
		siteConfig.title,
		{ ...bold, font: `${bold.font} ${options.site}`, color: color("site") },
		{ width: room },
	);
	const foot = height - start - site.height;
	const space = foot - options.padding - start;

	let title: Awaited<ReturnType<typeof write>> | undefined;
	for (const size of options.title) {
		const drawn = await write(
			card.title,
			{ ...bold, font: `${bold.font} ${size}`, color: color("title") },
			{ width: room },
		);
		if (drawn.height <= space && drawn.width <= room) {
			title = drawn;
			break;
		}
	}
	title ??= await write(
		card.title,
		{ ...bold, color: color("title") },
		{ width: room, height: space },
	);

	const layers = [
		{ input: title.input, left: start, top: start },
		{ input: site.input, left: start, top: foot },
	];
	if (card.label) {
		const label = await write(
			card.label,
			{
				font: `${family} ${options.label}`,
				file: options.regular,
				color: color("label"),
			},
			{ width: room },
		);
		layers.push({
			input: label.input,
			left: width - start - label.width,
			top: foot + Math.round((site.height - label.height) / 2),
		});
	}

	const back = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
		<rect width="${width}" height="${height}" fill="${color("back")}"/>
		<rect x="${border}" y="${border}" width="${width - 2 * border}" height="${height - 2 * border}" rx="${options.radius}" fill="${color("card")}"/>
	</svg>`;
	return sharp(Buffer.from(back))
		.composite(layers)
		.png({ palette: true })
		.toBuffer();
}
