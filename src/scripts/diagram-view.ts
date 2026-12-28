/* The full screen of a diagram. The diagram is copied into a dialog at the size of the
   screen, and Pele adds the zoom. Settings: view in config/default/elements/diagram.toml */
import type { Zoom } from "pele/lazy";

type Settings = Record<
	"open" | "close" | "zoom-in" | "zoom-out" | "reset",
	string
> & {
	scale: number;
	zoom: number;
};

/** Room around the diagram when it opens, in pixels. */
const EDGE = 24;
/** The close button stands above the diagram and the zoom buttons below it. */
const BAR = 64;

function makeButton(className: string, label: string): HTMLButtonElement {
	const button = document.createElement("button");
	button.type = "button";
	button.className = className;
	button.title = label;
	button.setAttribute("aria-label", label);
	return button;
}

async function openView(box: HTMLElement, settings: Settings): Promise<void> {
	const drawing = box.querySelector("svg")?.cloneNode(true);
	if (!(drawing instanceof SVGSVGElement)) return;
	const { enableZoom } = await import("pele/lazy");

	const stage = document.createElement("div");
	stage.className = "mermaid";
	stage.append(drawing);
	// The keys of the zoom work from the start.
	stage.tabIndex = -1;
	const close = makeButton("vb-view-close", settings.close);
	const view = document.createElement("dialog");
	view.className = "vb-view";
	view.setAttribute(
		"aria-label",
		drawing.querySelector("title")?.textContent || settings.open,
	);
	view.append(close, stage);
	// Beside the diagram, where the same styles apply.
	box.after(view);
	view.showModal();
	stage.focus();

	const width = Number(drawing.getAttribute("width"));
	const height = Number(drawing.getAttribute("height"));
	const fit = () => {
		const scale = Math.min(
			(view.clientWidth - 2 * EDGE) / width,
			(view.clientHeight - 2 * BAR) / height,
			settings.scale,
		);
		drawing.style.width = `${width * scale}px`;
	};
	fit();
	const zoom: Zoom = enableZoom(stage, {
		always: true,
		maxScale: settings.zoom,
		labels: {
			zoomIn: settings["zoom-in"],
			zoomOut: settings["zoom-out"],
			reset: settings.reset,
		},
	});

	const turn = () => {
		zoom.reset();
		fit();
		zoom.refresh();
	};
	window.addEventListener("resize", turn);
	view.addEventListener(
		"wheel",
		(event) => {
			// Pele zooms at the pointer when a key is held, as after a pinch on a trackpad.
			if (event.ctrlKey || event.metaKey) return;
			event.preventDefault();
			zoom.zoomBy(2 ** (-event.deltaY / 400));
		},
		{ passive: false },
	);
	close.addEventListener("click", () => view.close());
	stage.addEventListener("click", ({ target }) => {
		if (target === stage) view.close();
	});
	view.addEventListener("close", () => {
		window.removeEventListener("resize", turn);
		zoom.destroy();
		view.remove();
	});
}

/** Gives a diagram its button. Pele calls the result each time that it has drawn. */
export function offerView(box: HTMLElement): () => void {
	const settings: Settings = JSON.parse(box.dataset.view ?? "{}");
	const button = makeButton("vb-view-open", settings.open);
	const open = () => {
		openView(box, settings).catch((error: unknown) => {
			console.error("Unable to open the diagram", error);
		});
	};
	box.addEventListener("click", ({ target }) => {
		// A link in the diagram, or a text that the reader has just marked, comes first.
		const isLink = target instanceof Element && target.closest("a");
		if (isLink || window.getSelection()?.toString()) return;
		button.focus({ preventScroll: true });
		open();
	});
	return () => box.append(button);
}
