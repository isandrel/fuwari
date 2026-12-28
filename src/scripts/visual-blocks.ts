let hookedSwup: Window["swup"] | undefined;

const report = (error: unknown) => {
	console.error("Unable to load a script for the blocks", error);
};

/** Loads what the visual blocks need, and only on a page that has them. */
function start(): void {
	if (window.swup && window.swup !== hookedSwup) {
		hookedSwup = window.swup;
		hookedSwup.hooks.on("page:view", start);
	}
	const blocks = document.querySelectorAll<HTMLElement>(
		".vb:is([data-enter], [data-hover]):not([data-ready])",
	);
	if (blocks.length > 0)
		import("./block-motion")
			.then(({ setUpBlocks }) => setUpBlocks(blocks))
			.catch(report);
	const sortable = document.querySelectorAll(".vb [data-sortable]");
	if (sortable.length > 0)
		import("./table-sort")
			.then(({ setUpSorting }) => setUpSorting(sortable))
			.catch(report);
	const legends = document.querySelectorAll('.vb-legend[data-filter=""]');
	if (legends.length > 0)
		import("./bar-filter")
			.then(({ setUpFilters }) => setUpFilters(legends))
			.catch(report);
	if (document.querySelector(".vb-peek, .vb-references"))
		import("./link-cards")
			.then(({ setUpLinks }) => setUpLinks(document))
			.catch(report);
}

document.addEventListener("swup:enable", start);
start();
