let hookedSwup: Window["swup"] | undefined;

/**
 * Opens the samples of a post (src/plugins/embeds.ts). A browser does this by itself
 * on a page that it loads, but not on one that Swup puts in place.
 */
export function openEmbeds(): void {
	const samples = document.querySelectorAll<HTMLTemplateElement>(
		".vb-embed template[shadowrootmode]",
	);
	for (const sample of samples) {
		sample.parentElement?.attachShadow({ mode: "open" }).append(sample.content);
		sample.remove();
	}
}

function start(): void {
	if (window.swup && window.swup !== hookedSwup) {
		hookedSwup = window.swup;
		hookedSwup.hooks.on("content:replace", openEmbeds);
	}
	openEmbeds();
}

document.addEventListener("swup:enable", start);
start();
