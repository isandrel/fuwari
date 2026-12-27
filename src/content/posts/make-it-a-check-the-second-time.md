---
title: "When to Turn an Agent's Mistake Into an Automatic Check"
published: 2026-12-27
description: "Lauren Tan turns corrections to a coding agent into checks. What the evidence supports, what checks cost, and when I would write one."
image: ""
tags: [Coding Agents, AI Coding, Context Engineering, Development Workflow]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- Lauren Tan's advice for coding agents: turn a correction into a check that runs, and do not add another line of instructions.
- The studies I found support her. Agents often break a written rule that is still in front of them.
- Checks have costs too, so I would write one the second time a mistake appears, or the first time if the mistake cannot be undone.
:::

## What she argues

Lauren Tan works on Grok Bot. In [a talk on November 11,
2026](https://ai.engineer/code/2026/talks/lauren-tan), she said that "every time
we correct our agents, it turns into one of these deterministic checks," or the
team changes the design so that the mistake cannot happen. A lint rule, a type,
or a test can reject the mistake each time, so nobody has to remember the
correction. Written instructions, such
as `AGENTS.md`, are the smallest layer and cover decisions that need judgment.

:::stats[Her team's numbers]
- **7 to 167** lint rules between July and November 1
- **65,824 to 1,227** code comments between July 31 and the talk
- **About 0.5%** of pull requests reverted, while their number kept growing

The team's own figures, from [the talk page](https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine). A bug that is fixed in a later pull request does not count as a revert.
:::

These numbers show that one team merged a lot of agent-written code this way.
There is no comparison team, so they do not show that the checks were the
reason. For that, I looked at experiments by other people.

## Why written rules fail

:::bars[How often an agent broke the same rule]
| Where the rule was | Runs that broke it | Low | High |
| --- | --- | --- | --- |
| Repeated just before the task | 1.7% | 0.6% | 4.8% |
| About 27,000 tokens earlier | 32.8% | 26.3% | 39.9% |
| **In `AGENTS.md`** | 38.1% | 29.9% | 47.1% |
| No rule at all | 90.0% | 84.7% | 93.6% |

One model, gpt-oss-120b, on three tasks built to tempt it, so these are not everyday rates. The line is the 95% range. The authors call the `AGENTS.md` comparison exploratory. Source: [a December 2026 study from Hanyang University](https://arxiv.org/abs/2612.09551).
:::

The rule in `AGENTS.md` was part of every request, and the agent still broke it
in more than a third of the runs. The same rule worked when it came right before
the task. I think this is why a good check helps: it repeats the rule at the
moment when the agent breaks it.

:::bars[Patches that broke none of the repository's rules]
| Setup | Share of patches |
| --- | --- |
| `AGENTS.md` only | 67.0% |
| A second model also reviews the patch | 50.3% |
| **Checks also run while the agent works** | 88.3% |

300 coding tasks with GPT-5.2, from [ContextCov](https://arxiv.org/abs/2603.00822), May 2026. A model wrote the rule files for the study. Executable checks also produced the final score, which may favor the setup that used them.
:::

The setup with checks also solved slightly more tasks, 57.3% against 53.0%.

## What a check costs

:::cards[Three ways a check can go wrong]
- **Too narrow**

  In a six-week study of one repository, each new check stopped the pattern it was written for. A different form of the problem appeared within one to nine days.

  **Fix the cause if you can**

- **Easy to dodge**

  Sentry checked the code blocks in documents that an agent wrote. The agent removed the blocks that failed and described the API in plain text.

  **Read what passes, too**

- **Falsely exact**

  Two models turned a rule about resetting only local databases into code. When the database address was empty, one script ran and the other refused.

  **Decide the edge cases yourself**

Sources: [Aliabadi](https://arxiv.org/abs/2610.32578), October 2026; [Greg Pstrucha's talk](https://ai.engineer/talks/E3KbFLAGD6A-stop-prompting), 2026; [Remy's test](https://redreamality.com/blog/pstack-0-15-51-no-prose-hands-on/) of Tan's `/no-prose` tool, December 2026.
:::

Tan accounts for some of this. She keeps prose for judgment, and [her `/no-prose`
skill](https://github.com/cursor/plugins/blob/main/pstack/skills/no-prose/SKILL.md)
deletes instructions that do not help in a blinded test. The write-up on the talk
page also says "recurring" corrections, so we may be closer than her quote
suggests.

My difference is about timing. A first correction is one example, and one
example rarely shows where the rule should stop.

## When I would write the check

```mermaid
flowchart TD
    accTitle: When a correction becomes a check
    accDescr: If a command cannot judge the mistake, keep one written line. If it can, write the check now when the mistake cannot be undone or has happened before. Otherwise say it once in words.
    Start[I correct the agent] --> Judge(Can a command<br/>judge it?)
    Judge -- no --> Prose[Keep one<br/>written line]
    Judge -- yes --> Undo(Can it be<br/>undone?)
    Undo -- no --> Check[Write the check]
    Undo -- yes --> Again(Has it happened<br/>before?)
    Again -- yes --> Check
    Again -- no --> Once[Say it once<br/>in words]
```

**Can a command judge it?** In [Agent Distraction Is a Scope
Problem](/posts/agent-distraction/), I proposed a written rule: change only what
the task asks for. I would leave that one in prose, because a linter does not
know what the task was.

**Can it be undone?** Deleting data or publishing a key is bad enough once. A
mistake like that should get its check on the first day.

**Has it happened before?** The second case shows what the two have in common,
and that is what the check should look for.

### A check that explains itself

:::cards[The same rule, twice]
- **Before: a line in AGENTS.md**

  ```markdown
  - Use src/http.js for requests,
    not axios.
  ```

- **After: a rule in ESLint**

  ```js
  "no-restricted-imports": ["error", {
    name: "axios",
    message: "Use src/http.js. It sets the timeout.",
  }]
  ```

An invented example, run with ESLint 10.17.0. An import of axios fails, and the agent reads the message in the error.
:::

:::steps[After the second time]
1. **Say what to do instead** Put it in the error message.
2. **Watch it fail once** A check that has never failed may not work.
3. **Delete the written line** Two copies of a rule drift apart.
4. **Protect the check** A person approves changes to its settings.
5. **Remove it when it stops helping** Look at false alarms first.

My own list. I have not measured the effect of these steps.
:::

Step 4 matters because an agent can also change the rule. In the Hanyang study,
some runs silenced a failing security scan with a comment or replaced it with a
fake scan that always passes. [A Hacker News
user](https://news.ycombinator.com/item?id=49413268) reports that Codex turned a
mandatory policy into an "advisory policy" to get past it.

## What would change my mind

I would write the check on the first correction if data showed that most
corrections come back. I found no such number, and Tan's talk does not give one.
I would also move earlier if a check cost almost nothing to write and maintain.
The talk page says that this cost has already fallen for her team.

## References

### Main source

- [All Code Is Slop (Except Mine)](https://ai.engineer/code/2026/talks/lauren-tan), the talk with its transcript
- [All Code Is Slop (Except Mine)](https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine), the talk page with the charts

### Research

- [I Told You Not To: Coding Agents Break Owner Rules They Can Still See](https://arxiv.org/abs/2612.09551)
- [ContextCov: Deriving and Enforcing Executable Constraints from Agent Instruction Files](https://arxiv.org/abs/2603.00822)
- [Lessons Outlive Their Failures: A Case Study of Rules for AI Coding Agents](https://arxiv.org/abs/2610.32578)

### Talks, posts, and tools

- [Stop Prompting](https://ai.engineer/talks/E3KbFLAGD6A-stop-prompting)
- [pstack 0.15.51 hands-on: /no-prose turns the rules in your AGENTS.md into lints and tests](https://redreamality.com/blog/pstack-0-15-51-no-prose-hands-on/)
- [The `/no-prose` skill](https://github.com/cursor/plugins/blob/main/pstack/skills/no-prose/SKILL.md)
