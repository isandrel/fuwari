import type { RenderOptions } from "pele";
import type {
	ExpressiveCodeConfig,
	LicenseConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
	UmamiConfig,
	VisualBlocksConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
	title: "Isandrel’s Blog",
	subtitle: "Software, tools, and systems.",
	description:
		"Practical guides to Cloudflare deployment, developer tools, automation, and software troubleshooting.",
	lang: "en", // Language code, e.g. 'en', 'zh_CN', 'ja', etc.
	themeColor: {
		hue: 250, // Default hue for the theme color, from 0 to 360. e.g. red: 0, teal: 200, cyan: 250, pink: 345
		fixed: false, // Hide the theme color picker for visitors
	},
	banner: {
		enable: false,
		src: "", // Relative to the /src directory. Relative to the /public directory if it starts with '/'
		position: "center", // Equivalent to object-position, only supports 'top', 'center', 'bottom'. 'center' by default
		credit: {
			enable: false, // Display the credit text of the banner image
			text: "", // Credit text to be displayed
			url: "", // (Optional) URL link to the original artwork or artist's page
		},
	},
	toc: {
		enable: true, // Display the table of contents on the right side of the post
		depth: 2, // Maximum heading depth to show in the table, from 1 to 3
	},
	favicon: [
		// Leave this array empty to use the default favicon
		// {
		//   src: '/favicon/icon.png',    // Path of the favicon, relative to the /public directory
		//   theme: 'light',              // (Optional) Either 'light' or 'dark', set only if you have different favicons for light and dark mode
		//   sizes: '32x32',              // (Optional) Size of the favicon, set only if you have favicons of different sizes
		// }
	],
};

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		LinkPreset.Archive,
		LinkPreset.About,
		{
			name: "GitHub",
			url: "https://github.com/isandrel/fuwari", // Internal links should not include the base path, as it is automatically added
			external: true, // Show an external link icon and will open in a new tab
		},
	],
};

export const profileConfig: ProfileConfig = {
	avatar: "assets/images/霧切さん [102546402].png", // Relative to the /src directory. Relative to the /public directory if it starts with '/'
	name: "Isandrel",
	bio: "Writing about software, tools, and systems.",
	links: [
		{
			name: "GitHub",
			icon: "fa6-brands:github",
			url: "https://github.com/isandrel",
		},
	],
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
	// Note: Some styles (such as background color) are being overridden, see the astro.config.mjs file.
	// Please select a dark theme, as this blog theme currently only supports dark background color
	theme: "github-dark",
};

// Charts, cards and steps in posts. Guide: docs/visual-blocks.md
// Corners, spacing and the strength of tints are the variables at the top of src/styles/visual-blocks.css
export const visualBlocksConfig: VisualBlocksConfig = {
	// Taken in this order by cards, steps, groups of bars and the parts of a split.
	// hue: degrees from the theme color, so 0 is the theme color itself.
	// light, dark: lightness of bars in each mode, from 0 to 1. Neighbors differ, so color-blind readers can tell them apart
	colors: [
		{ hue: 0, light: 0.55, dark: 0.66 }, // Blue, with the theme color at 250
		{ hue: 175, light: 0.66, dark: 0.69 }, // Amber
		{ hue: 50, light: 0.5, dark: 0.55 }, // Violet
		{ hue: 110, light: 0.62, dark: 0.69 }, // Rose
	],
	split: {
		tolerance: 2, // Published shares are rounded, so their sum may miss 100% by this many points
	},
	funnel: {
		shareDigits: 2, // Significant digits of the share between two steps, e.g. 2 gives 13% and 0.42%
	},
};

// Diagrams from ```mermaid fences, drawn by Pele: https://pele.run/api
// They take their colors from visualBlocksConfig
export const diagramOptions: RenderOptions = {
	fontSize: 15,
	// Narrow boxes, close together, so that a diagram fits a phone without scrolling
	config: { flowchart: { wrappingWidth: 100, nodeSpacing: 20 } },
};

// Umami Analytics Configuration
// Proxied through Cloudflare Worker to avoid ad blocker issues
export const umamiConfig: UmamiConfig = {
	enable: true,
	baseUrl: "https://umami.blog.isandrel.com", // Cloudflare Worker proxy
	timezone: "America/Los_Angeles", // Your timezone
	websiteId: "e794ce26-fb5b-4b18-868f-d77b3b574c88", // Your Umami website ID
	scriptUrl: "https://umami.blog.isandrel.com/script.js", // Use proxy for script too
};
