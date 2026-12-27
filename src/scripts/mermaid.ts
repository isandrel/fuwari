type MermaidModule = typeof import("mermaid");

export {};

const state: {
	hookedSwup?: Window["swup"];
	modulePromise?: Promise<MermaidModule>;
	/** Drawing waits for the drawing before it, because mermaid has one theme at a time. */
	queue: Promise<void>;
	drawn: number;
} = { queue: Promise.resolve(), drawn: 0 };

/** What each diagram was drawn from, and whether for dark mode. */
const drawings = new WeakMap<HTMLElement, { source: string; dark: boolean }>();

/** A wide diagram shrinks to this share of its size at most, then its box scrolls. */
const SMALLEST_SCALE = 0.75;

function keepReadable(node: HTMLElement): void {
	const svg = node.querySelector("svg");
	if (svg)
		svg.style.minWidth = `${svg.viewBox.baseVal.width * SMALLEST_SCALE}px`;
}

async function renderMermaid(): Promise<void> {
	const isDark = document.documentElement.classList.contains("dark");
	const nodes = [...document.querySelectorAll<HTMLElement>(".mermaid")].filter(
		(node) => drawings.get(node)?.dark !== isDark,
	);
	if (nodes.length === 0) return;

	state.modulePromise ??= import("mermaid");
	const { default: mermaid } = await state.modulePromise;
	mermaid.initialize({
		startOnLoad: false,
		securityLevel: "strict",
		theme: "base",
		themeVariables: isDark
			? {
					background: "#1f2937",
					edgeLabelBackground: "#1f2937",
					fontFamily: "Roboto, ui-sans-serif, system-ui, sans-serif",
					lineColor: "#e2e8f0",
					primaryBorderColor: "#a78bfa",
					primaryColor: "#312e81",
					primaryTextColor: "#f8fafc",
					secondaryColor: "#334155",
					tertiaryColor: "#0f172a",
				}
			: {
					background: "#ffffff",
					edgeLabelBackground: "#ffffff",
					fontFamily: "Roboto, ui-sans-serif, system-ui, sans-serif",
					lineColor: "#475569",
					primaryBorderColor: "#7c3aed",
					primaryColor: "#ede9fe",
					primaryTextColor: "#1f2937",
					secondaryColor: "#f1f5f9",
					tertiaryColor: "#ffffff",
				},
		flowchart: {
			curve: "basis",
			htmlLabels: true,
		},
	});
	for (const node of nodes) {
		const source = drawings.get(node)?.source ?? node.textContent ?? "";
		drawings.set(node, { source, dark: isDark });
		state.drawn += 1;
		try {
			// Keep the height, so that the text below does not jump.
			node.style.minHeight = `${node.offsetHeight}px`;
			// Drawn inside its box, because the text is measured with the styles there.
			const { svg } = await mermaid.render(
				`mermaid-${state.drawn}`,
				source,
				node,
			);
			node.innerHTML = svg;
			keepReadable(node);
		} catch (error: unknown) {
			console.error("Unable to render Mermaid diagram", error);
		} finally {
			node.style.minHeight = "";
		}
	}
}

function scanPage(): void {
	state.queue = state.queue.then(renderMermaid).catch((error: unknown) => {
		console.error("Unable to load Mermaid", error);
	});
}

function hookSwup(): void {
	if (!window.swup || state.hookedSwup === window.swup) return;
	state.hookedSwup = window.swup;
	window.swup.hooks.on("page:view", scanPage);
}

function initialize(): void {
	hookSwup();
	scanPage();
}

// The colors are part of the drawing, so a switch between light and dark draws it again.
new MutationObserver(scanPage).observe(document.documentElement, {
	attributeFilter: ["class"],
});
document.addEventListener("swup:enable", initialize);
if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", initialize, { once: true });
} else {
	initialize();
}
