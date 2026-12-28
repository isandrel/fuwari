/* Lets a press on a name in the legend show its bars alone, and a second press all of
   them. Without this script the legend only names the colors. */

function show(block: Element, legend: Element, kind: string | undefined): void {
	for (const key of legend.querySelectorAll(".vb-key"))
		key.setAttribute("aria-pressed", String(key.textContent === kind));
	for (const item of block.querySelectorAll<HTMLElement>("li[data-kind]"))
		item.toggleAttribute(
			"data-faded",
			kind !== undefined && item.dataset.kind !== kind,
		);
}

export function setUpFilters(legends: Iterable<Element>): void {
	for (const legend of legends) {
		const block = legend.closest(".vb");
		if (!block || legend.querySelector("button")) continue;
		for (const key of legend.querySelectorAll<HTMLElement>(".vb-key")) {
			const button = document.createElement("button");
			button.type = "button";
			button.className = key.className;
			button.dataset.tone = key.dataset.tone;
			button.append(...key.childNodes);
			button.addEventListener("click", () => {
				const isOn = button.getAttribute("aria-pressed") === "true";
				show(block, legend, isOn ? undefined : (button.textContent ?? ""));
			});
			key.replaceWith(button);
		}
		show(block, legend, undefined);
		legend.setAttribute("data-filter", "ready");
	}
}
