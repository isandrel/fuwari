import { ExpressiveCodeTheme } from "@expressive-code/core";
import type {} from "@expressive-code/plugin-collapsible-sections";
import type { AstroExpressiveCodeOptions } from "astro-expressive-code";
import type { Design } from "../visual-blocks/design";

type Code = Design["code"];

/** The variable of a part of a code block. codeToCss gives it a value in each mode. */
const color = (part: string) => `var(--vb-code-${part})`;

const parts = (code: Code) =>
	Object.keys(code.light) as (keyof Code["light"])[];

/**
 * One theme for both modes: it names variables, and the page gives them their
 * values, so code follows the dark mode and the color that a reader picks.
 */
export function codeTheme({ syntax, terminal }: Code): ExpressiveCodeTheme {
	const theme = new ExpressiveCodeTheme({
		name: "site",
		settings: Object.entries(syntax).map(([name, { scopes, style }]) => ({
			scope: scopes,
			settings: {
				foreground: color(`syntax-${name}`),
				fontStyle: style ?? "",
			},
		})),
	});
	theme.bg = color("surface");
	theme.fg = color("text");
	// The constructor takes only hex values for these.
	Object.assign(theme.colors, {
		"editor.background": theme.bg,
		"editor.foreground": theme.fg,
		"terminal.ansiBlack": color("quiet"),
		"terminal.ansiWhite": theme.fg,
	});
	for (const name of Object.keys(terminal)) {
		const key = name[0].toUpperCase() + name.slice(1);
		for (const ansi of [`ansi${key}`, `ansiBright${key}`])
			theme.colors[`terminal.${ansi}` as "terminal.ansiRed"] = color(
				`terminal-${name}`,
			);
	}
	return theme;
}

/** What Expressive Code would work out from the colors of a theme with fixed ones. */
export const codeStyle = (
	code: Code,
): NonNullable<AstroExpressiveCodeOptions["styleOverrides"]> => ({
	borderRadius: code.radius,
	borderWidth: "1px",
	borderColor: color("edge"),
	codeBackground: color("surface"),
	codeForeground: color("text"),
	codeFontSize: code["font-size"],
	codeLineHeight: code["line-height"],
	focusBorder: color("mark-edge"),
	gutterBorderColor: color("edge"),
	gutterForeground: color("quiet"),
	gutterHighlightForeground: color("text"),
	scrollbarThumbColor: color("edge"),
	scrollbarThumbHoverColor: color("quiet"),
	collapsibleSections: {
		closedBackgroundColor: color("bar"),
		closedBorderColor: color("edge"),
		openBackgroundColorCollapsible: color("bar"),
	},
	frames: {
		editorActiveTabBackground: "transparent",
		editorActiveTabForeground: color("text"),
		editorActiveTabIndicatorBottomColor: "var(--primary)",
		editorActiveTabIndicatorHeight: "2px",
		editorActiveTabIndicatorTopColor: "transparent",
		editorTabBarBackground: color("bar"),
		editorTabBarBorderBottomColor: color("edge"),
		terminalBackground: color("surface"),
		terminalTitlebarBackground: color("bar"),
		terminalTitlebarBorderBottomColor: color("edge"),
		terminalTitlebarForeground: color("text"),
	},
	textMarkers: {
		lineMarkerLabelColor: color("surface"),
		markBackground: color("mark-mark"),
		markBorderColor: color("mark-mark-edge"),
		insBackground: color("mark-ins"),
		insBorderColor: color("mark-ins-edge"),
		insDiffIndicatorColor: color("mark-ins-edge"),
		delBackground: color("mark-del"),
		delBorderColor: color("mark-del-edge"),
		delDiffIndicatorColor: color("mark-del-edge"),
	},
});

/** The values of the variables above. */
export function codeToCss({ code, tones }: Pick<Design, "code" | "tones">) {
	const set = (part: string, strength: string, hue: string | number) =>
		`--vb-code-${part}:oklch(var(--vb-code-${strength}-is) ${hue})`;
	const theme = "var(--hue)";
	const colors = [
		...parts(code).map((part) => set(part, part, theme)),
		...Object.entries(code.marks).flatMap(([name, hue]) => [
			set(`mark-${name}`, "mark", hue),
			set(`mark-${name}-edge`, "mark-edge", hue),
		]),
		...Object.entries(code.syntax).map(([name, { tone }]) =>
			tone
				? set(`syntax-${name}`, "word", `calc(${theme} + ${tones[tone].hue})`)
				: set(`syntax-${name}`, "quiet", theme),
		),
		...Object.entries(code.terminal).map(([name, hue]) =>
			set(`terminal-${name}`, "word", hue),
		),
	];
	const strengths = (mode: "light" | "dark") =>
		parts(code)
			.map((part) => `--vb-code-${part}-is:${code[mode][part].join(" ")}`)
			.join(";");
	return `:root{${strengths("light")};${colors.join(";")}}\n:root.dark{${strengths("dark")}}`;
}
