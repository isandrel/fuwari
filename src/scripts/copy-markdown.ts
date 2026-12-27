/* Copies a post as Markdown on a press of its link. A press with a key held down, or in
   a browser that does not allow the copy, opens the Markdown instead. */

/** How long the button says that it is done. */
const SHOWN_MS = 2000;

async function copy(address: string): Promise<void> {
	const text = fetch(address).then((response) => {
		if (!response.ok) throw new Error(`${address}: HTTP ${response.status}`);
		return response.text();
	});
	// Safari only allows a copy while it handles the press, so it gets a promise.
	if ("ClipboardItem" in window)
		return navigator.clipboard.write([
			new ClipboardItem({
				"text/plain": text.then((it) => new Blob([it], { type: "text/plain" })),
			}),
		]);
	return navigator.clipboard.writeText(await text);
}

document.addEventListener("click", async (press) => {
	const link =
		press.target instanceof Element &&
		press.target.closest<HTMLAnchorElement>("a[data-copy-markdown]");
	if (!link || press.ctrlKey || press.metaKey || press.shiftKey) return;
	press.preventDefault();
	const words = link.querySelector("span");
	const { done, event } = link.dataset;
	if (!words || !done || words.textContent === done) return;

	try {
		await copy(link.href);
	} catch {
		window.location.assign(link.href);
		return;
	}
	if (event) window.umami?.track(event);
	const label = words.textContent;
	// The row keeps its place while the shorter word shows.
	link.style.minWidth = `${link.getBoundingClientRect().width}px`;
	words.textContent = done;
	setTimeout(() => {
		words.textContent = label;
		link.style.minWidth = "";
	}, SHOWN_MS);
});
