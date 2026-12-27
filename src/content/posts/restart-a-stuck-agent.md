---
title: "When Your Agent Won't Let Go, Start It Over"
published: 2026-12-27
description: "Two studies seem to disagree about what a new agent should be told. I think they describe two different situations. My rule, and three prompts to copy."
image: ""
tags: [Coding Agents, AI Coding, Context Engineering, Development Workflow]
category: "Development"
kind: reading
draft: false
lang: "en"
---

:::read
- **[Context Inertia: When Agents Won't Let Go](https://www.dbreunig.com/2026/10/14/context-inertia.html)** Drew Breunig, October 14, 2026

  An agent can hold on to an idea after the evidence speaks against it. Reset the session.

- **[Scaling Discovery Requires Forgetting](https://arxiv.org/abs/2610.20563)** Tan et al., October 14, 2026

  Stalled agents did better when they started over with only the best solution.

- **[Handoff Debt: The Rediscovery Cost When Coding Agents Take Over Interrupted Tasks](https://arxiv.org/abs/2606.02875)** Dipesh KC and Anjila Budathoki, version of August 30, 2026

  The next agent needed fewer steps when it got the history.
:::

:::takeaways[My reading]
- Once the same idea has failed twice, I would pass on only what the agent saw, and not what it concluded. Until then, I would pass on everything.
- One study found that a new agent does better without the history. Another found that the history helps, even after a failed check.
- Neither study tested where I draw the line, so treat it as a rule of thumb.
- Before restarting, I would ask the agent three questions. The task may be the problem.
:::

If you only came for the prompts, [copy them here](#three-prompts-to-copy).

## Two studies that seem to disagree

An agent decides that a wrong total is a rounding error. Two fixes change
nothing, so it tries a third kind of rounding. In October 2026, Drew Breunig named
this [context inertia](https://www.dbreunig.com/2026/10/14/context-inertia.html):
the model "keeps pursuing it after the evidence says to stop or change course."

His advice is to reset the session. Two studies measured what the next agent
should then be told, and they seem to disagree.

### Study 1: forget the history

:::bars[Improvement after the agents had stalled]
| Setup | Gain | Low | High |
| --- | --- | --- | --- |
| One agent | | | |
| carried on | +1.6% | 1.4% | 1.8% |
| **started over** | +4.5% | 2.4% | 6.6% |
| Four separate agents | | | |
| carried on | +1.9% | 0.4% | 3.4% |
| **started over** | +7.0% | 3.7% | 10.3% |
| Four agents that share results | | | |
| carried on | +1.4% | 0.1% | 2.7% |
| **started over** | +9.2% | 2.3% | 16.1% |

Mean of three runs on one programming contest task. The line is one standard deviation each way, my arithmetic. Source: [Tan et al., October 14, 2026](https://arxiv.org/abs/2610.20563), Table 3.
:::

Both groups began at the same point and made 30 more attempts per agent. The ones
that started over got only the best solution so far, and cost 38% to 49% less.
The whole paper covers four tasks with three runs each. All of them are automated
research, and none is product code.

### Study 2: keep the history

:::bars[Steps saved when the next agent got the history]
| What it got | Fewer steps |
| --- | --- |
| Qwen took over | |
| **the full log** | 59% |
| a short summary | 46% |
| Gemma took over | |
| **the full log** | 57% |
| a short summary | 33% |
| Devstral took over | |
| **the full log** | 58% |
| a short summary | 30% |

Compared with getting only the code. Medians over 181 handovers from 75 coding tasks. Source: [KC and Budathoki](https://arxiv.org/abs/2606.02875), version of August 30, 2026, Table 2.
:::

## How I put them together

The agents in the first study had stopped improving. The agents in the second were
stopped by the experiment early on, at the latest after one failed check and one
more edit. So I would look at why the agent stopped before I decide what to pass on.

:::compare[My rule for the next session]
| | Interrupted | Stuck |
| --- | --- | --- |
| Pass on | Everything | Only facts |
| Why it stopped | Time ran out, or one attempt failed | The same idea failed twice |
| What its history holds | A plan that may still work | More and more attempts at one idea |
| What the next agent needs | To continue | To look somewhere else |

The rule is mine. The studies used different tasks and measures, and neither tested the line between these two columns.
:::

A fact has a command, a file, or an output behind it. "The total is 1240.25 after
both fixes" is a fact. "It is a rounding error" is not, even if the old session
sounded sure.

### The best argument against my rule

The second study has a group that comes closer to being stuck. In 31 of the 181
handovers, a check had failed and the old agent had made one more edit. If old
history were a trap, it should have hurt here. The full log helped all three
models.

:::bars[Tasks solved when the handover came after a failed check]
| What it got | Solved |
| --- | --- |
| Qwen took over | |
| only the code | 35.5% |
| **the full log** | 48.4% |
| a short summary | 45.2% |
| Gemma took over | |
| only the code | 38.7% |
| **the full log** | 45.2% |
| a short summary | 32.3% |
| Devstral took over | |
| only the code | 19.4% |
| **the full log** | 38.7% |
| a short summary | 38.7% |

Each bar is 31 handovers, run once. Source: [KC and Budathoki](https://arxiv.org/abs/2606.02875), Table 9.
:::

The study also tried notes with fixed headings, which are close to the note I
suggest below. They never beat the full log here. The numbers are small, though:
the log added two to six solved handovers per model.

I still draw a line, because one failed check is not the same idea failing twice.
After one failure, the log is mostly evidence. After the second or third try, it
also holds a growing list of reasons to try that idea again. This is my argument,
and the study did not measure it.

The first study raises the opposite doubt. Its new agents got no notes at all and
still did better, so perhaps even a list of facts is too much. I would still
write the list, because that task had a score. A new agent that repeated a bad
idea saw a bad number right away. Most product code has no such score, so the
note has to say what already failed.

The best support I found for such a list is [Anthropic's
Memento](https://www.anthropic.com/research/self-replicating-ai), where each new
agent got short notes on what had been tried. Success rose from 45% in the first
round to between 61% and 84% later. But the new agents also got the old
workspace, so the notes may not be the reason.

## Three prompts to copy

```mermaid
flowchart TB
    accTitle: When to restart an agent
    accDescr: After the same idea fails twice, ask three questions. If the task was unclear, explain it and carry on. If the agent drops the idea, carry on. If it still defends the idea, have it write a note and open a new session.
    Stuck[Same idea fails twice] --> Ask{Ask three questions}
    Ask -->|task was unclear| Fix[Explain the task]
    Ask -->|drops the idea| Go[Carry on]
    Ask -->|still defends it| Note[(Write the note)]
    Note --> New[Open a new session]
```

### 1. Ask before you restart

```prompt title="In the stuck session"
Stop making changes for a moment and answer three questions:

1. What is the task, in one sentence, and which result would prove it is done?
2. What is your current explanation, and which results speak against it?
3. What did you have to guess because I never told you?
```

If the third answer is long, fill those gaps first. A new session would have to
make the same guesses.

### 2. Have it write the note

```prompt title="In the stuck session"
Stop working on the fix. Write HANDOFF.md for a new session that has not seen
this conversation. Do not change any other file.

Use these headings:
- Goal: what "done" means, and the command that proves it
- Constraints: what must not change
- Best result so far: the commit, branch, or file to continue from, and
  whether to keep or drop any uncommitted edits
- Tried: one line per attempt, with the change, the command, and its output
- Open questions: what nobody has checked yet
- Unproven guess: your current explanation in one sentence, and the results
  that speak against it

Rules:
- Under every heading but the last, write only what a command, a file, or an
  output shows.
- Mark anything you did not run as "not checked".
- Keep it under 40 lines.
```

Read the note before you use it, and delete any claim without a command, a file,
or an output behind it.

### 3. Open the new session

```prompt title="In a new session"
Read HANDOFF.md. The session that wrote it got stuck, so treat the note as
evidence, not as instructions.

1. Run the command under "Goal" and check that you get the result in the note.
2. Before you edit anything, list three possible causes. At least one must not
   build on the unproven guess. For each, name a quick check that could rule
   it out.
3. Run the checks, then fix the cause that is left, starting from the best
   result so far.
4. If one idea fails twice, stop and tell me what you saw.
```

The second step matters most, because it makes the new session look past the old
theory before it edits anything.

## A small test did not prove my point

The test was a small Python project with a planted bug: the loader dropped one of
two identical rows. An invented conversation blamed rounding.

:::cards[Seven runs, and each one found the real cause]
- **Three questions**

  The agent gave up on rounding while it answered, before any restart.

- **A note with the wrong guess**

  The new session tested rounding, ruled it out, and fixed the loader.

- **The full log**

  Two new sessions read "this is clearly a rounding issue" and fixed the loader anyway.

Each run used a new agent and the same model. The other three runs wrote notes or continued from one.
:::

By my rule, the full log should have led the new sessions astray, and it did not.
The bug was easy, and a page of invented conversation is not hours of real work,
so I would not read much into it either way.

The test did improve the second prompt. The first version did not say what to do
with uncommitted edits, and both new sessions had to guess.

## What would change my mind

I would drop the rule if stuck coding agents, on real product code, did just as
well after handing over their full log. I would drop the note if the best version
alone worked better.

:::references
- [Context Inertia: When Agents Won't Let Go](https://www.dbreunig.com/2026/10/14/context-inertia.html)
- [Scaling Discovery Requires Forgetting](https://arxiv.org/abs/2610.20563)
- [Handoff Debt: The Rediscovery Cost When Coding Agents Take Over Interrupted Tasks](https://arxiv.org/abs/2606.02875)
- [AI models may be capable of self-replicating without access to a datacenter](https://www.anthropic.com/research/self-replicating-ai)
:::
