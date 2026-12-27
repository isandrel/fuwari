import { render } from "pele";

const escapeAttribute = (value) =>
	value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

/**
 * Draws every ```mermaid fence, so a post has its diagrams without JavaScript and
 * a mistake in one stops the build. src/scripts/diagrams.ts then draws it again
 * from data-source to fit the reader's screen.
 * @param {{ colors: import("../types/config").VisualBlocksConfig["colors"], options: import("pele").RenderOptions }} settings
 */
export function remarkMermaid({ colors, options }) {
	const style = colors
		.map(({ hue }, index) => `--vb-hue-${index + 1}:calc(var(--hue) + ${hue})`)
		.join(";");

	return (tree) => {
		let count = 0;
		const draw = (source) => {
			count += 1;
			const { svg } = render(source, {
				...options,
				idPrefix: `diagram-${count}-`,
			});
			return `<div class="mermaid" style="${style}" data-source="${escapeAttribute(source)}">${svg}</div>`;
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
