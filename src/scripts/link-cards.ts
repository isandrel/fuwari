/* The card over the number of a source and over a link to another post, and the way
   between the text and the list of sources. Without this script the numbers and the
   arrows are ordinary links. The markup is made by src/plugins/visual-blocks/links.ts
   and the styles are in src/styles/visual-blocks.css. */

/** Room between the card and its link, and between the card and the screen, in pixels. */
const GAP = 8;
const EDGE = 12;
/** Time to move the pointer from the link to the card, in milliseconds. */
const GRACE = 250;

type Opened = {
	card: HTMLElement;
	link: HTMLAnchorElement;
	/** Opened by a press, so it stays when the pointer leaves. */
	pinned: boolean;
};

let opened: Opened | undefined;
let timer: number | undefined;

const isSource = (link: HTMLElement) => link.dataset.preview === "source";

const element = (tagName: string, className: string, ...content: Node[]) => {
	const node = document.createElement(tagName);
	node.className = className;
	node.append(...content);
	return node;
};
const words = (text = "") => document.createTextNode(text);

function describePost({ dataset }: HTMLElement): Node[] {
	return [
		element("p", "vb-peek-title", words(dataset.title)),
		element("p", "vb-peek-note", words(dataset.note)),
		element("p", "vb-peek-from", words(dataset.date)),
	];
}

function describeSource(link: HTMLAnchorElement): Node[] {
	const item = document.querySelector(link.hash)?.cloneNode(true) as
		| HTMLElement
		| undefined;
	const source = item?.querySelector("a");
	if (!item || !source) return [];
	for (const back of item.querySelectorAll(".vb-back")) back.remove();
	return [
		element("p", "vb-peek-title", ...item.childNodes),
		element("p", "vb-peek-from", words(source.hostname.replace(/^www\./, ""))),
	];
}

function place({ card, link }: Opened): void {
	const at = link.getBoundingClientRect();
	const { width, height } = card.getBoundingClientRect();
	const screen = document.documentElement;
	const left = Math.max(
		EDGE,
		Math.min(at.left - EDGE, screen.clientWidth - width - EDGE),
	);
	const above = at.top - GAP - height;
	const fitsBelow = at.bottom + GAP + height <= screen.clientHeight;
	const top = fitsBelow || above < 0 ? at.bottom + GAP : above;
	card.style.left = `${left + window.scrollX}px`;
	card.style.top = `${top + window.scrollY}px`;
}

function close(): void {
	window.clearTimeout(timer);
	if (!opened) return;
	const { card, link } = opened;
	opened = undefined;
	if (card.contains(document.activeElement)) link.focus();
	if (card.isConnected) card.hidePopover();
	if (isSource(link)) link.setAttribute("aria-expanded", "false");
	else link.removeAttribute("aria-describedby");
}

function open(link: HTMLAnchorElement, card: HTMLElement, pinned: boolean) {
	close();
	const body = card.querySelector(".vb-peek-body");
	const all = card.querySelector<HTMLAnchorElement>(".vb-peek-all");
	if (!body || !all) return;
	body.replaceChildren(
		...(isSource(link) ? describeSource(link) : describePost(link)),
	);
	all.hidden = !isSource(link);
	all.hash = link.hash;
	// Next to its link, so that the Tab key goes from the link into the card.
	(link.closest(".vb-cite") ?? link).after(card);
	card.showPopover();
	opened = { card, link, pinned };
	if (isSource(link)) link.setAttribute("aria-expanded", "true");
	else link.setAttribute("aria-describedby", card.id);
	place(opened);
}

/** Goes to a place in the post, opens the list around it, and points at it once. */
function goTo(hash: string, remember: boolean): void {
	const target = document.getElementById(hash.slice(1));
	if (!target) return;
	const list = target.closest("details");
	if (list) list.open = true;
	if (remember)
		// In the form that Swup expects, so that the Back button returns to the text.
		history.pushState(
			{ ...history.state, url: location.pathname + location.search + hash },
			"",
			hash,
		);
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	target.scrollIntoView({
		block: "center",
		behavior: still ? "auto" : "smooth",
	});
	(target.querySelector("a") ?? target).focus({ preventScroll: true });
	for (const other of document.querySelectorAll("[data-found]"))
		other.removeAttribute("data-found");
	target.dataset.found = "";
}

const isPlainPress = (event: MouseEvent) =>
	event.button === 0 &&
	!(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);

function setUpCard(link: HTMLAnchorElement, card: HTMLElement): void {
	const later = (action: () => void, time: number) => {
		window.clearTimeout(timer);
		timer = window.setTimeout(action, time);
	};
	link.addEventListener("pointerenter", ({ pointerType }) => {
		if (pointerType !== "mouse") return;
		window.clearTimeout(timer);
		if (opened?.link !== link)
			later(() => open(link, card, false), Number(card.dataset.delay));
	});
	link.addEventListener("pointerleave", () => {
		window.clearTimeout(timer);
		if (opened && !opened.pinned) later(close, GRACE);
	});
	if (isSource(link)) {
		link.setAttribute("aria-expanded", "false");
		link.addEventListener("click", (event) => {
			if (!isPlainPress(event)) return;
			event.preventDefault();
			event.stopPropagation();
			window.clearTimeout(timer);
			if (opened?.link === link && opened.pinned) close();
			else if (opened?.link === link) opened.pinned = true;
			else open(link, card, true);
		});
	} else {
		link.addEventListener("focus", () => {
			if (link.matches(":focus-visible") && opened?.link !== link)
				open(link, card, false);
		});
		link.addEventListener("blur", () => {
			if (opened?.link === link) close();
		});
	}
}

document.addEventListener("keydown", ({ key }) => {
	if (key === "Escape") close();
});
document.addEventListener("pointerdown", ({ target }) => {
	if (!opened || !(target instanceof Node)) return;
	if (!opened.card.contains(target) && !opened.link.contains(target)) close();
});
document.addEventListener("focusin", ({ target }) => {
	if (!opened || !(target instanceof Node)) return;
	if (!opened.card.contains(target) && !opened.link.contains(target)) close();
});
window.addEventListener("resize", close);

/** Sets up one post. A post is set up again only when its content is new. */
export function setUpLinks(post: ParentNode): void {
	const card = post.querySelector<HTMLElement>(".vb-peek:not([data-ready])");
	if (card && "showPopover" in card) {
		card.dataset.ready = "";
		card.id = "link-card";
		card.addEventListener("pointerenter", () => window.clearTimeout(timer));
		card.addEventListener("pointerleave", ({ pointerType }) => {
			if (pointerType !== "mouse" || opened?.pinned) return;
			window.clearTimeout(timer);
			timer = window.setTimeout(close, GRACE);
		});
		for (const link of post.querySelectorAll<HTMLAnchorElement>(
			"a[data-preview]",
		))
			setUpCard(link, card);
	}
	const list = post.querySelector<HTMLElement>(
		".vb-references:not([data-linked])",
	);
	if (!list) return;
	list.dataset.linked = "";
	for (const link of post.querySelectorAll<HTMLAnchorElement>(
		".vb-back, .vb-peek-all",
	))
		link.addEventListener("click", (event) => {
			if (!isPlainPress(event)) return;
			event.preventDefault();
			event.stopPropagation();
			close();
			goTo(link.hash, true);
		});
	if (/^#(ref|cite)-/.test(location.hash)) goTo(location.hash, false);
}
