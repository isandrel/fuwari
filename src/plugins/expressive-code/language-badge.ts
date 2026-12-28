/**
 * Based on the discussion at https://github.com/expressive-code/expressive-code/issues/153#issuecomment-2282218684
 */
import { definePlugin } from "@expressive-code/core";

/** Names the language of a code block, unless the block is narrower than `narrow`. */
export function pluginLanguageBadge({ narrow }: { narrow: string }) {
	return definePlugin({
		name: "Language Badge",
		// @ts-expect-error
		baseStyles: ({ _cssVar }) => `
      [data-language]::before {
        position: absolute;
        z-index: 2;
        right: 0.5rem;
        top: 0.5rem;
        padding: 0.1rem 0.5rem;
        content: attr(data-language);
        font-family: "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
        font-size: 0.75rem;
        font-weight: bold;
        text-transform: uppercase;
        color: var(--vb-code-quiet);
        background: var(--vb-code-bar);
        border-radius: 0.5rem;
        pointer-events: none;
        transition: opacity 0.3s;
        opacity: 0;
      }
      .frame {
        container: code / inline-size;
      }
      .frame:not(.has-title):not(.is-terminal) {
        @media (hover: none) {
          & [data-language]::before {
            opacity: 1;
            margin-right: 3rem;
          }
          & [data-language]:active::before {
            opacity: 0;
          }
          /* The copy button is always there, so the first line ends before it */
          & .ec-line:first-child .code {
            padding-inline-end: 3rem;
          }
        }
        @media (hover: hover) {
          & [data-language]::before {
            opacity: 1;
          }
          &:hover [data-language]::before {
            opacity: 0;
          }
        }
        /* The badge must not cover code: a narrow block goes without it, and elsewhere the first line ends before it */
        @container code (width < ${narrow}) {
          & [data-language]::before {
            display: none;
          }
        }
        @container code (width >= ${narrow}) {
          & .ec-line:first-child .code {
            padding-inline-end: 10rem;
          }
        }
      }
    `,
	});
}
