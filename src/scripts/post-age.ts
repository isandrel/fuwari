/* The line over a post that nobody has checked for a while. The browser counts the days,
   because the page may be much older than its build. Settings: config/default/posts/outdated.toml */
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH = 365 / 12;

/** "8 months ago", or "2 years ago" from two years on. */
function agoOf(days: number, lang: string): string {
	const format = new Intl.RelativeTimeFormat(lang.replace("_", "-"));
	if (days < 2 * MONTH) return format.format(-Math.floor(days), "day");
	if (days < 24 * MONTH)
		return format.format(-Math.floor(days / MONTH), "month");
	return format.format(-Math.floor(days / 365), "year");
}

customElements.define(
	"post-age",
	class extends HTMLElement {
		connectedCallback() {
			const { from = "", after, text = "", lang = "en" } = this.dataset;
			const days = (Date.now() - Date.parse(from)) / DAY_MS;
			const words = this.querySelector("span");
			if (!words || !(days >= Number(after))) return;
			words.textContent = text.replace("{ago}", agoOf(days, lang));
			this.hidden = false;
		}
	},
);
