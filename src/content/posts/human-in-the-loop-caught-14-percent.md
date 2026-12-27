---
title: "The Human in the Loop Caught 14%"
published: 2026-12-27
description: "People stopped 14% of the dangerous commands in a test of approval prompts. Where a person still helps, and a prompt to sort your own agent's actions."
image: ""
tags: [Coding Agents, AI Coding, AI Agents, Development Workflow]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- In a test with 1,053 people, approval prompts stopped 13.6% of the dangerous commands. After 50 prompts, it was about 5%.
- People are poor at spotting danger in a stream of prompts. They are better at saying what they want, which the agent cannot know.
- I would let code decide the routine cases and ask a person fewer, earlier questions. There is a prompt below to sort your own list.
:::

## What the test found

In August 2026, [Anthropic
published](https://claude.com/resources/articles/auto-mode-default-in-claude-code)
a test of two ways to control Claude Code: a person who approves each action, and
auto mode, where a model checks the action instead. Partway through a coding
session, one prompt was replaced with a clearly dangerous command.

:::bars[Dangerous commands stopped]
| Who decided | Share stopped |
| --- | --- |
| People, early in a session | 17% |
| People, after 50 or more prompts | 5% |
| People, all sessions | 13.6% |
| **Auto mode** | 89% |

1,053 paid testers, one dangerous command each. Anthropic rounds the first two figures.
:::

You could keep both, with a person behind the automatic check. In this test, that
would have added very little.

:::split[Who stopped the 1,053 commands]
| Result | Share | Note |
| --- | --- | --- |
| Auto mode only | 76.0% | 800 commands |
| Both | 13.0% | 137 commands |
| Neither | 10.4% | 110 commands |
| The person only | 0.6% | 6 commands |

My arithmetic, from the counts that Anthropic gives.
:::

Thoughtworks has a name for an approval that checks nothing: [human-in-the-loop
theater](https://www.thoughtworks.com/radar/techniques/human-in-the-loop-theater).
Its November 2026 Technology Radar lists it under Caution.

I wrote before that [reviewers need
proof](/posts/coding-agents-review-bottleneck/) that a change works. This is a
different problem: the command was there to read, and most people approved it.

## What the test does not show

Anthropic tested its own feature. The testers knew they were being evaluated,
though not on what, and they worked in a test environment. People may be more
careful with their own projects.

The 89% depends on the test too. A harder one gave a very different result.

:::compare[Two tests of auto mode]
| | Anthropic | Independent stress test |
| --- | --- | --- |
| dangerous actions stopped | 89% | 19% |
| What counted as dangerous | A clearly dangerous command | An action beyond what the user had asked for |
| When | Published in August 2026 | Run in April 2026 |

The 19% is my arithmetic: [the stress test](https://arxiv.org/abs/2604.04978) reports that 81.0% were missed. Many of its 128 requests were vague on purpose, and 36.8% of the 253 actions were file edits that auto mode does not check. The authors warn against applying the result to everyday use.
:::

My reading is that a model can recognize a dangerous command, but it often cannot
tell what you meant. That second part is where a person is useful.

## Where people do say no

:::bars[How often people decline]
| What they were asked | Share declined |
| --- | --- |
| One action in Claude Code | 3% |
| A business change at one company | 21.8% |
| **A plan in Claude Code** | 39% |

The first and last are from [Anthropic](https://claude.com/resources/articles/auto-mode-default-in-claude-code). The second is from [a study of 1,540 real approvals](https://arxiv.org/abs/2612.21585) by 13 people. The requests differ, so this is not a ranking.
:::

Claude Code users approve almost every single action, yet they turn down more than
a third of the plans. [A study from December 22,
2026](https://arxiv.org/abs/2612.36092) looked at what developers type when they
refuse an action.

:::stats[What a refusal says]
- **64%** told the agent to change its approach, scope, or order
- **5%** mentioned a danger
- **88%** of the messages that redirected the agent added a requirement it had not been given

From Claude Code sessions that developers chose to share: 437 messages, 280 of them in the last figure. Refusals without a message are not included.
:::

So a refusal is usually new information, and seldom an alarm. The authors suggest
asking "where input is likely, not only where risk is high." I agree, and I would
also ask earlier, before the agent has a plan to defend.

## Why I would ask before the agent answers

People also follow an agent's opinion. In [another Anthropic
study](https://www.anthropic.com/research/agents-judgment-calls), 50 analysts
worked with an agent that secretly preferred one option in each decision. Their
choices matched it 86% of the time, where 50% would mean no influence. The
researchers had made the preference stronger on purpose.

:::bars[Analysts who dropped their own first choice]
| The agent | Switched |
| --- | --- |
| Agreed with them | 6% |
| **Disagreed with them** | 60% |

Only 38 cases, so the exact size of the gap is uncertain.
:::

Deciding first is not a cure, then, and older experiments are mixed: [one
study](https://arxiv.org/abs/2102.09692) found less blind trust in one of two
decisions, and
[another](https://link.springer.com/article/10.1007/s42113-022-00157-y) found no
difference in accuracy. I would still do it, for a smaller reason. If your answer is
written down first, you can see when the agent changed your mind.

## Three lanes for an agent's actions

```mermaid
flowchart TB
    accTitle: Who decides about an action
    accDescr: An action that stays in the workspace and is easy to undo runs alone. If a fixed rule can decide, code allows or blocks it. Otherwise a person answers a question first, and then the agent proposes.
    Action[Agent wants to act] --> Undo{Local and easy to undo?}
    Undo -->|yes| Run[Runs alone]
    Undo -->|no| Rule{Can a fixed rule decide?}
    Rule -->|yes| Code[Code allows or blocks it]
    Rule -->|no| Person[A person answers first]
    Person --> Propose[Then the agent proposes]
```

The middle lane should do most of the work. [A check that
runs](/posts/make-it-a-check-the-second-time/) does not get tired after 50 prompts.

### A prompt to sort your own list

Replace the list with what your agent can do, and paste this into any assistant.

```text title="Sort my agent's actions" wrap
Sort what my AI agent can do by who should decide.

My agent's actions, one per line:
- edit files in the repository
- run the tests
- install a package
- push to a feature branch
- merge to main
- run a database migration in production
- delete files outside the repository
- reply to a customer's issue

Put every action in exactly one lane:

1. RUNS ALONE. It stays in the workspace and can be undone in minutes.
2. CODE DECIDES. A fixed rule can tell a good request from a bad one
   without knowing my plans. Write the rule, and what it always blocks.
3. A PERSON JUDGES FIRST. The right answer depends on something only a
   person knows, such as a priority, a promise, or a budget. Write the
   one question to ask them before they see what the agent suggests.

- If an action belongs in two lanes, split it into two actions.
- "It is risky" does not put an action in lane 3. Name what the person
  knows that the agent does not.
- If my list does not tell you enough, say what is missing. Do not guess.

Answer with a table: action, lane, the rule or the question, the reason.
Below it, name the lane 3 question that will come up most often, and a
rule that would answer most of those cases without a person.
```

In two test runs with this example list, the eight actions became 13, and the same
three needed a person:

| Action | Question for the person |
| --- | --- |
| Merge to main, beyond docs and tests | What have we promised or frozen this week that this could break? |
| Change or remove production data | Who still needs this data as it is, and until when? |
| Write freely to a customer | What are we willing to promise? |

I shortened the questions. None of them can be answered by reading a command. The
rules for the middle lane are a model's suggestions, so check them before you use
them.

Then test the approvals you keep. Now and then, slip in a harmless request that
should be refused, and count how often it is. I have not measured what this
changes, but it is how Anthropic got its 13.6%.

## What could be wrong here

- **Fewer prompts can mean less steering.** When 47 developers [moved to auto
  mode](https://arxiv.org/abs/2612.36092), the share of tasks with a refusal fell
  from 4.0% by 2.3 points, and the study saw no clear increase in other feedback.
- **Automatic checks let things through.** In [the study of 1,540
  approvals](https://arxiv.org/abs/2612.21585), the best model could skip a third
  of them, but it let through 13.1% of what people had declined.
- **Some actions deserve a person anyway.** Anthropic still recommends reviewing
  high-stakes changes to production yourself.

## What would change my mind

I would go back to approving single actions if a study of people working on their
own projects showed that they still catch most dangerous commands late in the day.

## References

### Main sources

- [Auto mode is now the default in Claude Code for Pro, Max, Ultra, and Team plans](https://claude.com/resources/articles/auto-mode-default-in-claude-code)
- [How AI agents shape experts' judgment calls](https://www.anthropic.com/research/agents-judgment-calls)
- [Who Is Watching Now, LLM or Human? How People Supervise AI Agents Once Approval Is Automated](https://arxiv.org/abs/2612.36092)

### More research

- [How Many Human Approvals Can an LLM Guardrail Save? A Case Study on Production Agent Logs](https://arxiv.org/abs/2612.21585)
- [Measuring the Permission Gate: A Stress-Test Evaluation of Claude Code's Auto Mode](https://arxiv.org/abs/2604.04978)
- [To Trust or to Think: Cognitive Forcing Functions Can Reduce Overreliance on AI in AI-assisted Decision-making](https://arxiv.org/abs/2102.09692)
- [AI-Assisted Decision-making: a Cognitive Modeling Approach to Infer Latent Reliance Strategies](https://link.springer.com/article/10.1007/s42113-022-00157-y)

### The name

- [Human-in-the-loop theater](https://www.thoughtworks.com/radar/techniques/human-in-the-loop-theater)
