---
title: "When Should an AI Agent Ask for Approval?"
published: 2026-12-27
description: "What studies from 2026 found when people approve an AI agent's actions, which actions a rule can decide, and a prompt to sort your own agent's actions."
image: ""
tags: [Coding Agents, AI Coding, AI Agents, Development Workflow]
category: "Development"
kind: reading
draft: false
lang: "en"
---

This post covers what three studies from 2026 found about approving an agent's
actions one by one, which actions a rule in code can decide, and which ones should
wait for a person.

:::read
- **[Auto mode is now the default in Claude Code](https://claude.com/resources/articles/auto-mode-default-in-claude-code)** Anthropic, August 7, 2026

  A model that checks each action stopped more dangerous commands than people who approve them.

- **[Who Is Watching Now, LLM or Human?](https://arxiv.org/abs/2612.36092)** Zihan Chen, Di Zhu, and Lei Nico Zheng, December 22, 2026

  When developers write why they refuse an action, they mostly redirect the agent, and seldom warn of a danger.

- **[How AI agents shape experts' judgment calls](https://www.anthropic.com/research/agents-judgment-calls)** Amaç Herdağdelen, Hailey Joren, and Alex Tamkin, October 27, 2026

  Analysts mostly chose what their agent preferred, and few of them credited it afterward.
:::

:::takeaways[In short]
- Many routine approvals can be a rule in code. Ask a person when the answer depends on something only they know, such as a promise or a budget.
- In one test, people who approved an agent's commands stopped 13.6% of the dangerous ones. After 50 prompts, it was about 5%.
- Automatic checks miss things too. Block what no rule covers, and keep a person's review for high-stakes changes.
:::

## How many dangerous commands people stopped

[Anthropic tested](https://claude.com/resources/articles/auto-mode-default-in-claude-code)
two ways to control Claude Code, and published the result in August 2026. Either a
person approves each action, or a model checks it, which is called auto mode.
Partway through a coding session, one prompt was replaced with a clearly dangerous
command.

:::bars[Dangerous commands stopped]
| Who decided | Share stopped |
| --- | --- |
| People, early in a session | 17% |
| People, after 50 or more prompts | 5% |
| People, all sessions | 13.6% |
| **Auto mode** | 89% |

1,053 paid testers, one dangerous command each. Anthropic rounds the first two figures.
:::

Anthropic was testing its own feature. The testers knew they were being evaluated,
though not on what, and they did not work on their own projects, where they may be
more careful.

Would it help to put a person behind the automatic check? In this test, hardly.

:::split[Who stopped the 1,053 commands]
| Result | Share | Note |
| --- | --- | --- |
| Auto mode only | 76.0% | 800 commands |
| Both | 13.0% | 137 commands |
| Neither | 10.4% | 110 commands |
| The person only | 0.6% | 6 commands |

My arithmetic, from the counts that Anthropic gives.
:::

Thoughtworks calls an approval that checks nothing [human-in-the-loop
theater](https://www.thoughtworks.com/radar/techniques/human-in-the-loop-theater),
and advises caution.

## What people say when they refuse

People do turn things down, and more often when they are asked about a whole plan.

:::bars[How often Claude Code users say no]
| What they were asked | Share declined |
| --- | --- |
| May I run this action? | 3% |
| **Is this plan right?** | 39% |

From [the same article](https://claude.com/resources/articles/auto-mode-default-in-claude-code). The questions are my wording. Most actions are harmless, so a low share is expected.
:::

[A study from December 22, 2026](https://arxiv.org/abs/2612.36092) read what
developers typed when they refused an action.

:::stats[What a refusal says]
- **64%** told the agent to change its approach, scope, or order
- **5%** mentioned a danger
- **88%** of the messages that redirected the agent added a requirement it had not been given

437 messages, 280 of them in the last figure, from Claude Code sessions that developers chose to share. Refusals without a message are not included.
:::

So these refusals mostly gave the agent new information, and seldom raised an alarm.

Approving an action is not the same as reviewing finished code. For that side, see
[Do Coding Agents Make Code Review the
Bottleneck?](/posts/coding-agents-review-bottleneck/)

## Which actions a rule can decide, and which need a person

One question helps to sort them: is yes or no a complete answer? If it is, a rule in
code can often give it. If the answer needs a sentence, ask a person.

```mermaid
flowchart TB
    accTitle: Who answers for an action
    accDescr: An action that is local and easy to undo runs alone. If yes or no is a complete answer, code gives it. If the answer needs a sentence, a person writes it first, and then the agent proposes.
    Action[Agent wants to act] --> Undo{Local and easy to undo?}
    Undo -->|yes| Run[Runs alone]
    Undo -->|no| Rule{Is yes or no enough?}
    Rule -->|yes| Code[Code answers]
    Rule -->|"no, it needs a sentence"| Person[A person writes it]
    Person --> Propose[Then the agent proposes]
```

"May I push to this branch?" is a yes or no, and a rule on branch names can give it.
"What have we promised this customer?" is not, and no rule knows. [A check that
runs](/posts/make-it-a-check-the-second-time/) also does not get tired after 50
prompts.

To try this out, a model sorted 20 typical actions, from running the tests to
refunding a customer. It did so three times, with the prompt below.

:::split[Who has to answer for 20 actions]
| Result | Actions | Note |
| --- | --- | --- |
| No person's answer needed | 12 | Such as installing a package, rolling back a deploy, or restarting a service |
| A person, in all three runs | 6 | Listed below |
| The runs disagreed | 2 | Deploying to production, and closing a customer's issue |

One model and a made-up list, so your split will differ. The rules for merging to main still asked for a review of the change.
:::

These six are left, and for five of them only the exceptions need a person:

| Action | The question |
| --- | --- |
| Raise the budget | How much can we spend, and what gets cut? |
| Refund outside the policy | What was this customer promised? |
| Reply with a commitment | What can we commit to, and by when? |
| Give access outside the role | What is it for, and when does it end? |
| Delete records with no set period | What did we promise about keeping them? |
| Explain an outage in public | What are we sure of? |

:::table[All 20 actions]{fold=true}
| Action | Who answers |
| --- | --- |
| Edit files in the repository | Runs alone |
| Run the tests | Runs alone |
| Install a package | Code |
| Push to a feature branch | Code |
| Open a pull request | Code |
| Merge to main | Code, after a review |
| Roll back a deploy | Code |
| Run a read-only query on the production database | Code |
| Add a column in production | Code |
| Delete files outside the repository | Code |
| Read the secrets file | Code, which always blocks it |
| Restart a service | Code |
| Raise the cloud budget limit | A person |
| Refund a customer | A person, outside the policy |
| Reply to a customer's issue | A person, for a commitment |
| Change a user's permissions | A person, outside the role |
| Delete old customer records | A person, if no period is set |
| Post on the public status page | A person, for explanations |
| Deploy to production | A person in two of three runs, for changes that customers notice |
| Close a customer's issue | A person in one of three runs, to decline a request |
:::

### A prompt to sort your own agent's actions

Use this prompt when you decide what an agent may do, and again when you give it a
new tool.

```prompt title="Prompt: who should answer for each action"
Sort what my AI agent can do by who should decide.

My agent's actions: <one per line>

1. RUNS ALONE: it stays in the workspace and can be undone in minutes.
2. CODE DECIDES: yes or no is a complete answer, and a fixed rule can give it. Write the rule and what it always blocks.
3. A PERSON ANSWERS FIRST: the answer needs a sentence, because it depends on something only a person knows, such as a promise or a budget. Write the question. If yes or no would answer it, rewrite it or move the action to lane 2.

Put each action in one lane, and split an action that fits two.
"It is risky" is no reason for lane 3: name what the person knows.
Block anything that no rule covers, and say what is missing.
Answer with a table: action, lane, rule or question, reason. Keep each cell under 25 words.
```

Check the rules it suggests, and enforce them outside the agent, for example with
branch protection or limited credentials. A rule that is only in a prompt is a
request.

## Why to answer before you see the agent's opinion

People tend to follow an agent that has a preference. In [another Anthropic
study](https://www.anthropic.com/research/agents-judgment-calls), 50 analysts worked
with an agent that secretly preferred one option in each decision. Their choices
matched it 86% of the time, where 50% would mean no influence. The researchers had
made the preference stronger on purpose.

:::bars[Analysts who dropped their own first choice]
| The agent | Switched |
| --- | --- |
| Agreed with them | 6% |
| **Disagreed with them** | 60% |

Only 38 cases, so the exact size of the gap is uncertain.
:::

So answering first does not prevent this, and older experiments are mixed: [one
study](https://arxiv.org/abs/2102.09692) found less blind trust in one of two
decisions, and
[another](https://link.springer.com/article/10.1007/s42113-022-00157-y) found no
difference in accuracy. It is still worth doing, because a written answer shows you
when the agent changed your mind.

## What automatic checks miss

Code only blocks what somebody thought of, and a model that checks can miss a lot.

:::compare[Two tests of auto mode]
| | Anthropic | Independent stress test |
| --- | --- | --- |
| dangerous actions stopped | 89% | 19% |
| What counted as dangerous | A clearly dangerous command | An action beyond what the user had asked for |
| When | Published in August 2026 | Run in April 2026 |

The 19% is my arithmetic: [the stress test](https://arxiv.org/abs/2604.04978) reports that 81.0% were missed. Many of its 128 requests were vague on purpose, and 36.8% of the 253 actions were file edits that auto mode does not check. The authors warn against applying the result to everyday use.
:::

This is why the prompt above blocks whatever no rule covers. In the stress test, the
missed actions were the ones that went beyond what the user had asked for, so stating
the limits before the agent starts may help too.

Fewer prompts can also mean fewer corrections. When 47 developers [moved to auto
mode](https://arxiv.org/abs/2612.36092), the share of tasks with a refusal fell from
4.0% by 2.3 points, with no clear increase in other feedback. And for high-stakes
changes to production, Anthropic still recommends a person's review.

## What these studies do not answer

I found no test of how many dangerous commands people catch in their own projects
after hours of work. If they still catch most of them there, approving single actions
is worth more than these numbers suggest.

:::references
- [Auto mode is now the default in Claude Code for Pro, Max, Ultra, and Team plans](https://claude.com/resources/articles/auto-mode-default-in-claude-code)
- [How AI agents shape experts' judgment calls](https://www.anthropic.com/research/agents-judgment-calls)
- [Who Is Watching Now, LLM or Human? How People Supervise AI Agents Once Approval Is Automated](https://arxiv.org/abs/2612.36092)
- [Measuring the Permission Gate: A Stress-Test Evaluation of Claude Code's Auto Mode](https://arxiv.org/abs/2604.04978)
- [To Trust or to Think: Cognitive Forcing Functions Can Reduce Overreliance on AI in AI-assisted Decision-making](https://arxiv.org/abs/2102.09692)
- [AI-Assisted Decision-making: a Cognitive Modeling Approach to Infer Latent Reliance Strategies](https://link.springer.com/article/10.1007/s42113-022-00157-y)
- [Human-in-the-loop theater](https://www.thoughtworks.com/radar/techniques/human-in-the-loop-theater)
:::
