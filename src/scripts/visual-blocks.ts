let hookedSwup: Window["swup"] | undefined;

/** Loads the motion of the visual blocks only on a page that has one. */
function start(): void {
	if (window.swup && window.swup !== hookedSwup) {
		hookedSwup = window.swup;
		hookedSwup.hooks.on("page:view", start);
	}
	const blocks = document.querySelectorAll<HTMLElement>(
		".vb:is([data-enter], [data-hover]):not([data-ready])",
	);
	if (blocks.length === 0) return;
	import("./block-motion")
		.then(({ setUpBlocks }) => setUpBlocks(blocks))
		.catch((error: unknown) => {
			console.error("Unable to load the motion of the blocks", error);
		});
}

document.addEventListener("swup:enable", start);
start();
