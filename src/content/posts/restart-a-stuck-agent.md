---
title: "When to Restart a Stuck AI Agent"
published: 2026-12-27
description: "What two studies found about starting an AI coding agent over, what to pass on to the new session, and three prompts for doing it."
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

This post covers when to start a stuck coding agent over and what to tell the new
session. It also has [three prompts to copy](#three-prompts-for-restarting-an-agent).

:::takeaways[In short]
- When an agent was only interrupted, the next one did better with its full history. This held even after a failed check.
- Agents that had stopped improving did better when they started over with only the best result so far.
- Neither study shows where one case turns into the other. My rule of thumb is to restart once the same idea has failed twice, and to pass on what the agent saw, not what it concluded.
- Before a restart, ask the agent three questions. The task itself may be unclear.
:::

## What a stuck agent looks like

An agent decides that a wrong total is a rounding error. Two fixes change
nothing, so it tries a third kind of rounding. In October 2026, Drew Breunig named
this [context inertia](https://www.dbreunig.com/2026/10/14/context-inertia.html):
the model "keeps pursuing it after the evidence says to stop or change course."

His advice is to reset the session. Two studies measured what the next agent
should then be told.

## Study 1: stalled agents did better without their history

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

## Study 2: the next agent needed fewer steps with the history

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

## What to pass on to the new session

The agents in the first study had stopped improving. The agents in the second were
stopped by the experiment early on, at the latest after one failed check and one
more edit. So what to pass on seems to depend on why the agent stopped.

:::compare[What to pass on, by why the agent stopped]
| | Interrupted | Stuck |
| --- | --- | --- |
| Pass on | Everything | Only facts |
| Why it stopped | Time ran out, or one attempt failed | The same idea failed twice |
| What its history holds | A plan that may still work | More and more attempts at one idea |
| What the next agent needs | To continue | To look somewhere else |

This is a rule of thumb that I draw from both studies. They used different tasks and measures, and neither tested the line between these two columns.
:::

A fact has a command, a file, or an output behind it. "The total is 1240.25 after
both fixes" is a fact. "It is a rounding error" is not, even if the old session
sounded sure.

### What the studies leave open

The second study has a group that comes closer to being stuck. In 31 of the 181
handovers, a check had failed and the old agent had made one more edit. There
too, the full log helped all three models.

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

One failed check is not the same as one idea failing again and again, and the study
did not go that far. So I would keep the full log after a first failure. When to
stop passing it on is a judgment, not a measured result.

In the first study, the new agents got no notes at all and still did better, so
even a list of facts may not be needed. But that task had a score. A new agent
that repeated a bad idea saw a bad number right away. Most product code has no
such score, so I would still write down what already failed.

The best support I found for such a list is [Anthropic's
Memento](https://www.anthropic.com/research/self-replicating-ai), where each new
agent got short notes on what had been tried. Success rose from 45% in the first
round to between 61% and 84% later. But the new agents also got the old
workspace, so the notes may not be the reason.

## Three prompts for restarting an agent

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

### Prompt 1: ask whether a restart is needed

```prompt title="In the stuck session"
Stop making changes for a moment and answer three questions:

1. What is the task, in one sentence, and which result would prove it is done?
2. What is your current explanation, and which results speak against it?
3. What did you have to guess because I never told you?
```

If the third answer is long, fill those gaps first. A new session would have to
make the same guesses.

### Prompt 2: have the stuck agent write a note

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

### Prompt 3: start the new session from the note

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

## How the prompts did in a small test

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

The full log did not lead the new sessions astray, so the test does not show that
the note works better. The bug was easy, and a page of invented conversation is
not hours of real work.

The test did improve the second prompt. The first version did not say what to do
with uncommitted edits, and both new sessions had to guess.

:::references
- [Context Inertia: When Agents Won't Let Go](https://www.dbreunig.com/2026/10/14/context-inertia.html)
- [Scaling Discovery Requires Forgetting](https://arxiv.org/abs/2610.20563)
- [Handoff Debt: The Rediscovery Cost When Coding Agents Take Over Interrupted Tasks](https://arxiv.org/abs/2606.02875)
- [AI models may be capable of self-replicating without access to a datacenter](https://www.anthropic.com/research/self-replicating-ai)
:::
