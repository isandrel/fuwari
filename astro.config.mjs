import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import tailwind from "@astrojs/tailwind";
import { pluginCollapsibleSections } from "@expressive-code/plugin-collapsible-sections";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import swup from "@swup/astro";
import { defineConfig } from "astro/config";
import expressiveCode from "astro-expressive-code";
import icon from "astro-icon";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeComponents from "rehype-components"; /* Render the custom directive content */
import rehypeExternalLinks from "rehype-external-links";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import remarkDirective from "remark-directive"; /* Handle directives */
import remarkGithubAdmonitionsToDirectives from "remark-github-admonitions-to-directives";
import remarkMath from "remark-math";
import remarkSectionize from "remark-sectionize";
import { siteConfig } from "./src/config.ts";
import {
	EmbedComponent,
	loadEmbeds,
	remarkEmbeds,
} from "./src/plugins/embeds.ts";
import { codeStyle, codeTheme } from "./src/plugins/expressive-code/colors.ts";
import { pluginCustomCopyButton } from "./src/plugins/expressive-code/custom-copy-button.js";
import { pluginLanguageBadge } from "./src/plugins/expressive-code/language-badge.ts";
import { pluginPrompt } from "./src/plugins/expressive-code/prompt.ts";
import { AdmonitionComponent } from "./src/plugins/rehype-component-admonition.mjs";
import { GithubCardComponent } from "./src/plugins/rehype-component-github-card.mjs";
import { parseDirectiveNode } from "./src/plugins/remark-directive-rehype.js";
import { remarkExcerpt } from "./src/plugins/remark-excerpt.js";
import { remarkMermaid } from "./src/plugins/remark-mermaid.mjs";
import { remarkReadingTime } from "./src/plugins/remark-reading-time.mjs";
import { sitemapOptions } from "./src/plugins/sitemap.ts";
import { loadDesign } from "./src/plugins/visual-blocks/design.ts";
import {
	remarkBlockOptions,
	visualBlocks,
} from "./src/plugins/visual-blocks/index.ts";
import { rehypeLinks } from "./src/plugins/visual-blocks/links.ts";

const design = loadDesign();
const embeds = loadEmbeds();

// https://astro.build/config
export default defineConfig({
	site: "https://blog.isandrel.com/",
	base: "/",
	trailingSlash: "always",
	integrations: [
		tailwind({
			nesting: true,
		}),
		swup({
			theme: false,
			animationClass: "transition-swup-", // see https://swup.js.org/options/#animationselector
			// the default value `transition-` cause transition delay
			// when the Tailwind class `transition-all` is used
			containers: ["main", "#toc"],
			smoothScrolling: true,
			cache: true,
			preload: false,
			accessibility: true,
			updateHead: true,
			updateBodyClass: false,
			globalInstance: true,
		}),
		icon({
			include: {
				"preprocess: vitePreprocess(),": ["*"],
				"fa6-brands": ["*"],
				"fa6-regular": ["*"],
				"fa6-solid": ["*"],
			},
		}),
		expressiveCode({
			themes: [codeTheme(design.code)],
			// Its colors are variables, which it cannot measure. e2e/code.spec.ts does.
			minSyntaxHighlightingColorContrast: 0,
			plugins: [
				pluginCollapsibleSections(),
				pluginLineNumbers(),
				pluginLanguageBadge(design.code),
				pluginPrompt(design.code.prompt),
				pluginCustomCopyButton(),
			],
			shiki: { langAlias: { prompt: "text" } },
			defaultProps: {
				wrap: true,
				overridesByLang: {
					prompt: { showLineNumbers: false },
					shellsession: {
						showLineNumbers: false,
					},
				},
			},
			styleOverrides: {
				...codeStyle(design.code),
				codeFontFamily:
					"'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
			},
			frames: {
				showCopyToClipboardButton: false,
			},
		}),
		svelte(),
		sitemap(sitemapOptions(design.search)),
		{
			// The development server starts again when a value or a sample changes.
			name: "design-files",
			hooks: {
				"astro:config:setup": ({ addWatchFile }) => {
					for (const { from } of design.layers)
						addWatchFile(new URL(from, import.meta.url));
					for (const name of ["base.css", ...Object.keys(embeds)])
						addWatchFile(new URL(`src/embeds/${name}`, import.meta.url));
				},
			},
		},
	],
	markdown: {
		remarkPlugins: [
			remarkMath,
			remarkReadingTime,
			remarkExcerpt,
			[remarkMermaid, { design }],
			remarkGithubAdmonitionsToDirectives,
			remarkDirective,
			[remarkBlockOptions, { design }],
			[remarkEmbeds, { embeds }],
			remarkSectionize,
			parseDirectiveNode,
		],
		rehypePlugins: [
			rehypeKatex,
			[
				rehypeExternalLinks,
				{
					target: "_blank",
					rel: ["nofollow", "noopener", "noreferrer"],
				},
			],
			rehypeSlug,
			[
				rehypeComponents,
				{
					components: {
						...visualBlocks(siteConfig.lang.replace("_", "-")),
						"html-embed": EmbedComponent,
						github: GithubCardComponent,
						note: (x, y) => AdmonitionComponent(x, y, "note"),
						tip: (x, y) => AdmonitionComponent(x, y, "tip"),
						important: (x, y) => AdmonitionComponent(x, y, "important"),
						caution: (x, y) => AdmonitionComponent(x, y, "caution"),
						warning: (x, y) => AdmonitionComponent(x, y, "warning"),
					},
				},
			],
			[rehypeLinks, { design }],
			[
				rehypeAutolinkHeadings,
				{
					behavior: "append",
					properties: {
						className: ["anchor"],
					},
					content: {
						type: "element",
						tagName: "span",
						properties: {
							className: ["anchor-icon"],
							"data-pagefind-ignore": true,
						},
						children: [
							{
								type: "text",
								value: "#",
							},
						],
					},
				},
			],
		],
	},
	vite: {
		build: {
			rollupOptions: {
				onwarn(warning, warn) {
					// temporarily suppress this warning
					if (
						warning.message.includes("is dynamically imported by") &&
						warning.message.includes("but also statically imported by")
					) {
						return;
					}
					warn(warning);
				},
			},
		},
	},
});
