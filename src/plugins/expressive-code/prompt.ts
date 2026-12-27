import {
	type AnnotationRenderOptions,
	definePlugin,
	ExpressiveCodeAnnotation,
} from "@expressive-code/core";
import { h } from "@expressive-code/core/hast";

/** A part that the reader replaces: `<your repository>`. */
const BLANK = /<[^<>\n]+>/g;

class Blank extends ExpressiveCodeAnnotation {
	name = "Blank of a prompt";
	tone: string;

	constructor(tone: string, columnStart: number, columnEnd: number) {
		super({ inlineRange: { columnStart, columnEnd } });
		this.tone = tone;
	}

	render({ nodesToTransform }: AnnotationRenderOptions) {
		return nodesToTransform.map((node) =>
			h("span", { class: "prompt-blank", "data-tone": this.tone }, node),
		);
	}
}

/** Marks what a reader has to fill in, in fences with the language `prompt`. */
export function pluginPrompt({ tone }: { tone: string }) {
	return definePlugin({
		name: "Prompt",
		hooks: {
			annotateCode: ({ codeBlock }) => {
				if (codeBlock.language !== "prompt") return;
				for (const line of codeBlock.getLines())
					for (const { index, 0: blank } of line.text.matchAll(BLANK))
						line.addAnnotation(new Blank(tone, index, index + blank.length));
			},
		},
	});
}
