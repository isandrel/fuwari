---
title: "How to Trim Your AGENTS.md"
published: 2026-12-27
description: "A shorter AGENTS.md is better, and OpenAI and Anthropic now say so too. What to cut, what to keep, and a prompt that finds the lines for you."
image: ""
tags: [Coding Agents, AI Coding, Context Engineering, Development Workflow]
category: "Development"
draft: false
lang: "en"
series: coding-agents
part: 2
---

:::takeaways[In short]
- A shorter `AGENTS.md` is better. Newer models find most of what we used to write down.
- Cut what the code shows, what a tool enforces, and general advice.
- Keep the commands, the traps, and the business rules that the code does not show.
- An agent can find the lines to cut. There is [a prompt to copy](#trim-it-step-by-step).
:::

`AGENTS.md` is the file that a coding agent reads before it starts to work.
Claude Code calls it `CLAUDE.md`. Many of these files grew when models needed
more help, and most of that text can go now.

## Why shorter is better

The agent reads the whole file for every task. OpenAI [found in its own
project](https://openai.com/index/harness-engineering/) that a very long file
crowds out the task and the code, and soon goes out of date. Newer models add a
second reason: they need less of the text in the first place.

:::cards[What the official guides say]{columns=2}
- **OpenAI, for GPT-6 Astra**

  "what used to require a lot of handholding and scaffolding no longer does."

- **Anthropic, for Claude Code**

  "Claude reads the repo itself. Only write down what isn't in there."

Sources: [OpenAI](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra), September 2026, and [Anthropic](https://code.claude.com/docs/en/best-practices#what-you-can-stop-doing), as of December 27, 2026.
:::

Anthropic's page even has a section called "Keep CLAUDE.md short." That is a
change. In November 2025, [an Anthropic
guide](https://claude.com/resources/articles/using-claude-md-files) still told
readers to describe their folders in it.

There is some evidence for it, too.

:::stats[What tests found]
- **63 lines, not 82** were added on average with a pruned file. All five runs passed with each file.
- **90%** of choices followed an outdated file, although the code showed something else.

Sources: [a test with GPT-6.3 Astra](https://news.sulat.com/2026/12/12/gpt-6-3-astra-prompting/), December 2026, and [a study with 40 small projects](https://arxiv.org/abs/2610.30571), October 2026.
:::

The second number shows the bigger risk. A long file goes out of date in more
places, and an agent tends to believe it.

## What to cut

:::table[Lines that can go]
| Line in the file | Why |
| --- | --- |
| A map of the folders | The agent reads the code, and the map goes out of date |
| “You are a senior engineer” or “write clean code” | It says nothing about your project |
| “Think hard” or “be thorough” | An effort setting controls this now |
| “Run the tests and check your work” | GPT-6 Astra does this anyway, and may then test too much |
| Formatting rules | A formatter applies them every time |
| A fix for a mistake from months ago | A different model probably made it. See if it comes back |

The second row is mine. The row on tests is from [OpenAI](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra), and the others are from [Anthropic](https://claude.dev/blog/rethinking-claude-code-best-practices/).
:::

## What to keep

The Agentic AI Foundation, which maintains the format, has [a good
test](https://aaif.io/blog/writing-an-effective-agents-md): "For each
instruction, ask whether knowing it would change what the agent does."

:::cards[Four kinds of line that pass]{columns=2}
- **Business rules**

  "Refunds never cover shipping." The code may not say so anywhere.

- **Traps**

  "Do not delete the v1 routes. The mobile app calls them."

- **Commands**

  The one command that runs every check.

- **Pointers**

  "Before a schema change, read docs/db.md."

The grouping and the examples are mine. [Microsoft's .NET team](https://devblogs.microsoft.com/dotnet/instructions-hygiene-what-frontier-models-still-need-you-to-say/) recommends similar content.
:::

Business rules are the one place to be careful. In [JP Caparas's
test](https://news.sulat.com/2026/12/06/agents-md-prompt/), agents with a
one-line file still followed every convention that the code shows. But only 13%
of the runs got a surcharge rule right that the code does not show.

## Trim it step by step

:::steps[From a long file to a short one]
1. **Get a proposal** Give the prompt below to your coding agent. It changes nothing yet.
2. **Answer its questions** Say which rules are still true. Only you know that.
3. **Let it edit the file** Read the diff before you commit.
4. **Try the new file** Run a few small tasks with the old file and with the new one. If one fails only with the new file, put that line back.
5. **Keep it short** Add a line only when an agent gets something wrong that it could not have found in the code.

The steps are mine. [Microsoft's .NET team](https://devblogs.microsoft.com/dotnet/instructions-hygiene-what-frontier-models-still-need-you-to-say/) suggests a new review when you get a much better model, change the build, or move folders.
:::

```prompt title="Prompt: trim AGENTS.md"
Help me trim AGENTS.md in this repository. Do not change any file yet.

Check each line against the code, the config, and the commands it names.
Propose to cut a line when:
- the repository already shows it
- a formatter, a linter, or a test already enforces it
- it is general advice, such as "write clean code"

If a line is wrong, propose the corrected line. If a line that stays is wordy, propose a shorter one. Do not cut a business, security, or release rule that the code does not show. List those rules and ask me whether each one is still true.

Show a table with the line, your proposal, and the evidence. Then wait.
```

This is what one run proposed for a small repository that was invented for the
test.

:::cards[The file before and after]{columns=1}
- **Before: 19 instructions**

  ```md
  You are a senior TypeScript engineer.
  IMPORTANT: think step by step.
  This project uses TypeScript and Bun.
  - src/api: routes
  - src/core: business logic
  - src/db: queries
  - One test file: bun test <file>
  - All checks: bun run verify
  - Write clean code.
  - Use two spaces.
  - Amounts are integers in cents.
  - Refunds never cover shipping.
  - Never reuse an order ID.
  - Do not deploy on the last day of the month.
  - Do not delete the v1 routes. The mobile app still calls them.
  - Write "order total" and not "amount due" in customer messages. Legal asked for this.
  - Do not round prices in this service. The billing team rounds them later.
  - ALWAYS read everything in docs/ before you edit.
  - src/core must not import from src/api.
  ```

- **After: 10 instructions**

  ```md
  - All checks: `bun run check`
  - Before a schema change, read docs/db.md.
  - src/core must not import from src/api.
  - Amounts are integers in cents. Only v1 responses divide them by 100.
  - Refunds never cover shipping.
  - Never reuse an order ID.
  - Do not deploy on the last day of the month.
  - Do not delete the v1 routes. The mobile app calls them.
  - In customer messages, write "order total", not "amount due". Legal asked for this.
  - Do not round prices. The billing team rounds them later.
  ```

The headings and the blank lines are left out.
:::

It found a command and a folder that do not exist. It also noticed that one
route returns amounts divided by 100, which made the line about cents wrong.

The prompt ran four times in total, with one model. Two runs got the long file
and proposed 10 and 11 instructions. Two got a file that was already short, and
they proposed no instruction to cut. All four kept the six business rules and
asked about them.

:::tip
When you keep a rule, add a few words on why it is there. "Legal asked for this"
helps the next person decide whether it can go.
:::

## Where the evidence is mixed

- **Length alone predicts little.** [A study from ETH Zurich and LogicStar.ai](https://arxiv.org/abs/2602.11988) found no correlation between the length of these files and success, on older models.
- **The shortest file is not the goal.** Microsoft's .NET team says so directly. It asks for the smallest set of lines that changes the result.
- **Nobody has tested the reason directly.** I found no study that runs the same files on older and newer models.
- **The guides do not fully agree.** Claude Code's [memory page](https://code.claude.com/docs/en/memory) still lists the project layout among the facts to write down.

None of this is a reason to keep a long file. It is a reason to cut by the kind
of line, and not to aim for a number of lines. If a rule must hold every time, a
test or a lint rule is a better place for it. I wrote about when that is worth
the cost in [When to Turn an Agent's Mistake Into an Automatic
Check](/posts/make-it-a-check-the-second-time/).

:::references
- [Rethinking skills and prompts for GPT-6 Astra](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)
- [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/)
- [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices)
- [Using CLAUDE.md files: Customizing Claude Code for your codebase](https://claude.com/resources/articles/using-claude-md-files)
- [A guide to prompting GPT-6.3 Astra](https://news.sulat.com/2026/12/12/gpt-6-3-astra-prompting/)
- [Stale Instruction Files Override the Code in Coding Agents: A One-Sentence Fix](https://arxiv.org/abs/2610.30571)
- [Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/)
- [Writing an effective AGENTS.md](https://aaif.io/blog/writing-an-effective-agents-md)
- [Instructions Hygiene: What Frontier Models Still Need You to Say](https://devblogs.microsoft.com/dotnet/instructions-hygiene-what-frontier-models-still-need-you-to-say/)
- [poteto's prompt for pruning AGENTS.md](https://news.sulat.com/2026/12/06/agents-md-prompt/)
- [Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?](https://arxiv.org/abs/2602.11988)
- [How Claude remembers your project](https://code.claude.com/docs/en/memory)
:::
