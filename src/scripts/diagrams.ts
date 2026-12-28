import type { Mounted } from "pele/lazy";
import { offerView } from "./diagram-view";

/** The diagrams on this page. Each follows the width of its box until it is let go. */
const diagrams = new Map<HTMLElement, Mounted>();
let hookedSwup: Window["swup"] | undefined;

async function drawDiagrams(): Promise<void> {
	for (const [box, diagram] of diagrams) {
		if (box.isConnected) continue;
		diagram.destroy();
		diagrams.delete(box);
	}
	const boxes = document.querySelectorAll<HTMLElement>(
		".mermaid[data-source]:not([data-live])",
	);
	if (boxes.length === 0) return;

	// Marked before the wait, so that a second call does not draw them twice.
	for (const box of boxes) box.dataset.live = "waiting";
	const { mountAsync } = await import("pele/lazy");
	for (const box of boxes) {
		const diagram = await mountAsync(box, box.dataset.source ?? "", {
			...JSON.parse(box.dataset.options ?? "{}"),
			// The full screen has the zoom, so that a drag here always moves the page.
			...(box.dataset.view && { zoom: false, onRender: offerView(box) }),
		});
		box.dataset.live = "drawn";
		if (box.isConnected) diagrams.set(box, diagram);
		else diagram.destroy();
	}
}

/** Without the script, the picture from the build stays. */
function start(): void {
	if (window.swup && window.swup !== hookedSwup) {
		hookedSwup = window.swup;
		hookedSwup.hooks.on("page:view", start);
	}
	drawDiagrams().catch((error: unknown) => {
		console.error("Unable to draw the diagrams again", error);
	});
}

document.addEventListener("swup:enable", start);
start();
