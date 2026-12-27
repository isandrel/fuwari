---
title: "Agent Distraction Is a Scope Problem"
published: 2026-12-26
description: "Google measured how often coding agents chase TODO comments nobody asked about. The data in charts, and why I would fix scope before comments."
image: ""
tags: [Coding Agents, AI Coding, Context Engineering, Development Workflow]
category: "Development"
kind: reading
draft: false
lang: "en"
---

:::read
- **[Agent Distraction](https://developers.googleblog.com/agent-distraction/)** Sam Saccone and Madhuri Garikapati, November 2026

  Coding agents sometimes stop their task to act on a `TODO` that nobody asked about.
:::

:::takeaways[My reading]
- More than half of those detours in Google's data led to bugs that were still open, so deleting old comments would not prevent them.
- I would write a scope rule first and clean up comments second.
:::

## What agent distraction is

A developer asks a coding agent to fix one bug. The agent opens a file, finds a
`TODO` about a different bug, and starts working on that one too. Google calls
this **agent distraction**.

[Its study](https://developers.googleblog.com/agent-distraction/), published by
Sam Saccone and Madhuri Garikapati on November 6, 2026, uses traces from
thousands of engineers. It counts comments that name a ticket, such as
`TODO(bug/123)`, because the ticket shows whether the bug is still open.

:::funnel[Unprompted detours are rare]
| Step | Sessions |
| --- | --- |
| Sessions read source files | 10,000 |
| Read a comment that names a bug | 1,300 |
| Act on that bug | 78 |
| Do it without being asked | 65 |

My arithmetic: I read Google's percentages as shares of sessions and scaled them to 10,000. In about 40% of the unprompted detours, the agent edited the commented code. In the rest, it only looked up the bug.
:::

:::bars[Sessions with a detour ran longer]
| Measure | Increase | Low | High |
| --- | --- | --- | --- |
| Steps | +70% | 54% | 87% |
| Tokens | +77% | 60% | 96% |
| Wait time | +105% | 86% | 126% |

Google's estimates, with the range it gives for each, compared with similar sessions without a detour. This is a correlation from logs, not proof that the detour caused the extra work.
:::

If those sessions are otherwise average in size, the extra tokens add up to
about 0.5% of the total. For most teams, saving tokens is not a good enough
reason to start a cleanup project.

### What the numbers leave out

- **Cause.** An agent that is already struggling with a task may both wander
  more and run longer.
- **Other triggers.** An outdated design document can mislead an agent too, and
  it leaves no bug ID to count, so the real number is probably higher.
- **Correctness.** Google counted steps, tokens, and time, and called its own
  two examples "trivial to minor detours."
- **Models and results.** The post does not name the models or say whether
  detours fell after the cleanup.

## More than half of the detours led to open bugs

:::split[Where the unprompted detours led]
| Led to | Share | Note |
| --- | --- | --- |
| Bug still open | 57% | The comment can still be accurate. Deleting obsolete comments does not help. |
| Bug already closed | 41% | The comment is often out of date. A cleanup can help. |
| Duplicate or restricted | 2% |  |

Shares are Google's. The notes about what helps are mine.
:::

Google responded by removing obsolete comments from its codebase. I think that
is worth doing, but it is not the main fix. When the bug is still open, the
agent is wrong to touch it because nobody decided to fix it in this change.

## Three problems that look alike

:::cards[Similar names, different fixes]
- **Context distraction**

  The context grows so long that the model over-focuses on it.

  **Shorten the context**

- **Stale context**

  The text is out of date, and the agent believes it.

  **Keep the text accurate**

- **Over-engineering**

  The agent adds work that the task did not call for.

  **Limit the scope**

"Context distraction" is [Drew Breunig's term](https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html) from June 2025.
:::

Agent distraction mixes the last two. A comment about a closed bug is often
stale context, and acting on an open one is a scope problem.

## Why I would start with scope

An engineer who reads a `TODO` usually knows that it is not part of the current
task. That knowledge comes from the team, and it is not in the file. An agent
needs it written down: the task defines the work, and the rest of the repository
is information.

:::stats[What other studies found]
- **35 to 65%** of the time, models proposed unwanted changes to code that needed none ([FixedBench](https://arxiv.org/abs/2605.07769))
- **40% lower** score for oversized patches, averaged across 14 models, after one short instruction to make the minimal change ([Amazon researchers](https://arxiv.org/abs/2612.04613))
- **No reduction** in the influence of outdated notes, when agents were told to trust the code instead ([Sheikh](https://arxiv.org/abs/2612.33355), a small test)

Without test files, the 40% falls to 14%, and the share of tasks solved did not change significantly overall.
:::

My reading is that a rule can limit what an agent works on, but it cannot repair
a wrong fact. So I would use instructions for scope, and maintenance for
accuracy.

## What I would do on a team

:::steps[Five steps, in this order]
1. **Write the scope rule down** In the file your agent reads first.
2. **Check the instruction files** Many tools load them into every session.
3. **Move work into tickets** Keep only the reason in the code.
4. **Search when a ticket closes** A person approves each deletion.
5. **Count unrequested edits** Look at diffs, not at token use.

My own reading of the sources. I have not measured the effect of these exact steps.
:::

### The scope rule

```markdown
## Scope

- Change only what the task asks for.
- Treat TODO, FIXME, and ticket references as background, not as work.
- If you find another problem, list it in your summary. Do not fix it.
```

The last line gives the agent something useful to do with what it finds, and
leaves the decision to a person.

### Instruction files before comments

:::bars[How often the same outdated sentence influenced the agent]
| Where | Share of runs |
| --- | --- |
| Claude Haiku 5.5 |  |
| **in AGENTS.md** | 40.3% |
| in an inline comment | 6.9% |
| Claude Sonnet 5.5 |  |
| **in AGENTS.md** | 40.3% |
| in an inline comment | 2.8% |

Share of runs with a detected influence, from [Rayaan Sheikh's study](https://arxiv.org/abs/2612.33355) of 24 tasks. The planned main test, on how often the wrong value reached the final patch, was inconclusive.
:::

Keep the file short, too: [a study from ETH Zurich and
LogicStar.ai](https://arxiv.org/abs/2602.11988) found that such files raised
cost by over 20% on average without a general gain in success.

### The reason in the code, the work in the ticket

:::cards[The same comment, rewritten]
- **Before: an assignment**

  ```typescript
  // TODO(bug/1234): remove this retry
  // when the gateway is fixed
  ```

- **After: a reason**

  ```typescript
  // The gateway can drop the first request
  // after a cold start, so retry once.
  ```

The ticket links to the file. The cost is that a person reading the code no longer sees that a fix is planned.
:::

Lauren Tan, who works on Grok Bot, goes further and says in a talk that [the
team banned 99% of
comments](https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine),
because comments go stale and cannot enforce the instructions in them. I would
keep the ones that explain a constraint, because [a type or a lint rule can
enforce a constraint](/posts/make-it-a-check-the-second-time/) but rarely says
why it exists.

[An article from Superlinear
Academy](https://yage.ai/share/coding-agent-todo-distraction-en-20261110.html),
labeled as AI-generated, also separates warnings from action items and notes
that Google's cleanup only reaches closed tickets.

### Deletions and diffs

A closed ticket does not prove that a comment is obsolete: in [Hayden Bleasel's
study of eight TypeScript
codebases](https://www.ultracite.ai/research/todo-comments), 10 of 14 markers
that pointed only to closed issues or merged pull requests were judged still
valid.

Passing tests are not enough either: [a study of SWE-Agent, Codex, and
OpenCode](https://arxiv.org/abs/2612.33345) found that mismatched documentation
changed the agent's behavior in 33% to 42% of the runs that still solved the
task. That is why I would count unrequested edits in the diff.

## What would change my mind

I would reverse the order if an experiment showed that a scope rule does not
reduce these detours, or that removing obsolete comments also cuts the detours
to open bugs.

:::references
- [Agent Distraction](https://developers.googleblog.com/agent-distraction/)
- [Same Stale Fact, Different Carrier: Where Outdated Repository Context Misleads Coding Agents](https://arxiv.org/abs/2612.33355)
- [Don't Over-Engineer It: AI Coding Agents Write Too Much Code, and a Short Prompt Reduces It](https://arxiv.org/abs/2612.04613)
- [Same Code, Different Behavior: A Controlled Mutation Study of Code-Documentation Inconsistency in Coding Agents](https://arxiv.org/abs/2612.33345)
- [Coding Agents Don't Know When to Act](https://arxiv.org/abs/2605.07769)
- [Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?](https://arxiv.org/abs/2602.11988)
- [How Long Contexts Fail](https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html)
- [Who finishes a TODO?](https://www.ultracite.ai/research/todo-comments)
- [All Code Is Slop (Except Mine)](https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine)
- [The Smarter the Model, the Easier It Spins Its Wheels Over a Single Stale Comment](https://yage.ai/share/coding-agent-todo-distraction-en-20261110.html)
:::
