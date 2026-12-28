import { render } from "pele";
import {
	diagramOptions,
	readDesign,
	readFrontMatter,
} from "./visual-blocks/design.ts";

const escapeAttribute = (value) =>
	value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

/**
 * Draws every ```mermaid fence, so a post has its diagrams without JavaScript and
 * a mistake in one stops the build. src/scripts/diagrams.ts then draws it again
 * from data-source to fit the reader's screen.
 * @param {{ design: import("./visual-blocks/design").Design }} settings
 */
export function remarkMermaid({ design }) {
	return (tree, file) => {
		const post = readFrontMatter(file.path ?? "post", file);
		const settings = readDesign([...design.layers, post]);
		const options = diagramOptions(settings);
		const { enabled, ...view } = settings.diagram.view;
		const viewAttribute = enabled
			? ` data-view="${escapeAttribute(JSON.stringify(view))}"`
			: "";
		let count = 0;
		const draw = (source) => {
			count += 1;
			const { svg } = render(source, {
				...options,
				idPrefix: `diagram-${count}-`,
			});
			return `<div class="mermaid" data-source="${escapeAttribute(source)}" data-options="${escapeAttribute(JSON.stringify(options))}"${viewAttribute}>${svg}</div>`;
		};
		const transform = (node) => {
			node.children?.forEach((child, index) => {
				if (child.type === "code" && child.lang === "mermaid")
					node.children[index] = { type: "html", value: draw(child.value) };
				else transform(child);
			});
		};
		transform(tree);
	};
}
