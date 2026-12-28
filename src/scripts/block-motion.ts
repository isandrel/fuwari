/* Motion of the visual blocks. The styles are in src/styles/visual-blocks.css, and
   config/default/theme/motion.toml says what moves. Without this script every block
   is complete. */

const NUMBER = /\d[\d,]*(?:\.\d+)?/g;
const ITEMS =
	".vb-bars li:not(.vb-group), .vb-funnel li, .vb-split li, .vb-grid > li, .vb-steps li, .vb-row, .vb-table tbody tr";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
/** The same easing as the drawing of the bars, near enough. */
const ease = (time: number) => 1 - (1 - time) ** 3;

/** Writes a number the way the post does: as many decimals, commas or none. */
function writeLike(sample: string, value: number): string {
	const digits = sample.split(".")[1]?.length ?? 0;
	return value.toLocaleString("en-US", {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
		useGrouping: sample.includes(","),
	});
}

/** "48" counts from zero, and "7 to 167" from 7. More than two numbers stay as they are. */
function countUp(figure: HTMLElement, duration: number): void {
	const text = figure.textContent ?? "";
	const found = [...text.matchAll(NUMBER)];
	const last = found.at(-1);
	if (!last || found.length > 2 || figure.childElementCount > 0) return;
	const read = (match: RegExpMatchArray) =>
		Number(match[0].replaceAll(",", ""));
	const from = found.length === 2 ? read(found[0]) : 0;
	const to = read(last);
	const end = last.index + last[0].length;

	// The box keeps its size, so nothing around it moves.
	figure.style.height = `${figure.offsetHeight}px`;
	figure.style.overflow = "hidden";
	const start = performance.now();
	const step = (now: number) => {
		const time = Math.min(Math.max((now - start) / duration, 0), 1);
		if (time < 1 && figure.isConnected) {
			const value = writeLike(last[0], from + (to - from) * ease(time));
			figure.textContent = text.slice(0, last.index) + value + text.slice(end);
			requestAnimationFrame(step);
			return;
		}
		figure.textContent = text;
		figure.style.height = "";
		figure.style.overflow = "";
	};
	requestAnimationFrame(step);
}

const seen = new IntersectionObserver(
	(entries) => {
		for (const { isIntersecting, target } of entries) {
			if (!isIntersecting || !(target instanceof HTMLElement)) continue;
			seen.unobserve(target);
			target.dataset.enter = "";
			const duration =
				getComputedStyle(target).getPropertyValue("--vb-duration");
			for (const figure of target.querySelectorAll<HTMLElement>(
				"[data-count] .vb-name",
			))
				countUp(
					figure,
					Number.parseFloat(duration) * (duration.includes("ms") ? 1 : 1000),
				);
		}
	},
	{ rootMargin: "0px 0px -10% 0px" },
);

/** Left and Right go from point to point, Home and End to the first and the last. */
function movePoint(event: KeyboardEvent): void {
	const point = event.target;
	if (!(point instanceof HTMLElement) || !point.matches(".vb-trend li")) return;
	const list = point.parentElement;
	const next = {
		ArrowLeft: point.previousElementSibling,
		ArrowRight: point.nextElementSibling,
		Home: list?.firstElementChild,
		End: list?.lastElementChild,
	}[event.key];
	if (!(next instanceof HTMLElement)) return;
	event.preventDefault();
	point.tabIndex = -1;
	next.tabIndex = 0;
	next.focus();
}

/** Some phones keep the focus after a tap beside the item. */
function letGo({ target }: Event): void {
	const active = document.activeElement;
	if (
		active instanceof HTMLElement &&
		active.closest(".vb[data-hover]") &&
		target instanceof Node &&
		!active.contains(target)
	)
		active.blur();
}

document.addEventListener("pointerdown", letGo);
document.addEventListener("keydown", movePoint);

export function setUpBlocks(blocks: Iterable<HTMLElement>): void {
	for (const block of blocks) {
		block.dataset.ready = "";
		if (block.matches("[data-hover]"))
			// A bar with a detail takes the Tab key already.
			for (const item of block.querySelectorAll<HTMLElement>(ITEMS))
				if (!item.hasAttribute("tabindex")) item.tabIndex = -1;
		// Only what the reader has not seen yet, so nothing on the screen flickers.
		if (
			block.matches("[data-enter]") &&
			!reduced.matches &&
			block.getBoundingClientRect().top > window.innerHeight
		) {
			block.dataset.enter = "waiting";
			seen.observe(block);
		}
	}
}
