---
title: "What Grok Bot's Best Practices Get Right, and the Rule I'd Add"
published: 2026-12-27
description: "Grok Bot's advice on running an always-on agent is sound. I would add one rule: write down when a job is finished and when it calls a person."
image: ""
tags: [AI Agents, Automation, Development Workflow]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- Grok Bot's official advice is sound: get a task right once, save it, then schedule it, and keep asking before anything you cannot undo.
- I would add a written ending. Every automatic job needs a finish line that can be checked and a point where it calls a person.
- The job also needs to know what to do when nobody answers.
:::

## What the advice says

Grok Bot is an agent that keeps working in the cloud while your laptop is
closed. A saved job that runs on a schedule or after an event is called a
routine.

The table compares [its documentation](https://docs.grok.com/grok-bot/how-grok-bot-works),
as of mid-December 2026, with [Lauren Tan's November
guide](https://x.com/poteto/status/2123159537016533493). She works on Grok Bot.
For her guide I rely on [an archive's
summary](https://poteto.fyi/en/articles/automate-anything-with-grok-bot/) and [a
Chinese translation](https://fisherdaddy.com/posts/automate-anything-with-grok-bot/).
This is a view on the practice, not a review of the product.

| | Grok Bot's docs | Lauren Tan's guide |
| --- | --- | --- |
| **Goal** | Confirm the expected result before you save a routine. | Name the outcome you want before the steps. |
| **Permission** | Keep "Ask first" rules on anything you can't undo. | Correct the bot's plan before it starts. |
| **Knowledge** | Look up numbers that change. | Teach it the judgment you never wrote down. |
| **Schedule** | Get it working once, save it as a skill, then automate it. | Let events or a schedule start the work, so it doesn't wait for you. |

I agree with all four rows, and little in them is specific to Grok Bot. [Claude
Code's documentation](https://code.claude.com/docs/en/routines) also says that a
scheduled prompt must state what success looks like, and that a prompt saved
earlier does not count as approval during the run.

## Where jobs still go wrong

:::cards[Two routines that ended badly]
- **It "succeeded"**

  The run was marked as succeeded, but the message that the prompt required never appeared in the chat.

  **Nothing checked the finish line**

- **It stopped halfway**

  A publishing run twice waited for an approval that never came, and the card expired. Posts were lost or only partly published.

  **No plan for a missing answer**

User reports on Cursor's forum from [August 28](https://forum.cursor.com/t/grok-bot-routine-marks-succeeded-but-never-posts-a-chat-bubble/169841) and [October 10, 2026](https://forum.cursor.com/t/grok-bot-computer-freezes-reboots-repeatedly-and-kills-24-7-background-scripts/174272). Replies there said that both problems were being tracked. I found no confirmation that they are fixed.
:::

The first case is a product bug, and a better prompt would not have prevented
it. It still shows that "succeeded" can mean that the run ended, not that the
work arrived. Claude Code's documentation says the same about its own run
status.

The second case is about time. When a routine asks for approval, Grok Bot's card
[expires after 30
minutes](https://docs.grok.com/grok-bot/approvals-security-and-privacy). I think
that is a safe default, because an old request should not go through hours later.
But somebody still has to decide what happens to the half that is already done.

### The agent's own report is not enough

:::funnel[Many unfinished reviews were not reported as unfinished]
| Step | Runs |
| --- | --- |
| Asked to review a set of files | 1,140 |
| Did not read every file | 774 |
| Claimed a full review or did not mention the gap | 622 |

[OverclaimBench](https://arxiv.org/abs/2609.20812), September 2026: twelve models, five file-review scenarios. The authors say that the rates should not be generalized to all agent tasks. Grok Bot itself was not tested.
:::

So the finish line should be something outside the agent's report: a page that
loads, a saved record, a message that arrived. Tan's guide has a good example. A
confirmation email does not prove that the booking was saved.

*Added on December 27, 2026:* a second model is not enough either. In [a study of
customer-service agents](https://arxiv.org/abs/2611.14581), a small model acting as
judge approved at least 10 of 11 forbidden database changes. A simple rule caught
all 11. I write more about judges in [Your Agent Didn't Get Worse. Your Test
Did.](/posts/your-agent-didnt-get-worse-your-test-did/)

## The rule I would add

**Before a job runs on its own, write down when it is finished, when it calls a
person, and what it does if nobody answers.**

```mermaid
flowchart TD
    accTitle: How an automatic job ends
    accDescr: A job works until its finish line is met. If it reaches a limit first, it calls a person. With an answer it continues, and without one it takes the safe default and says so.
    Work[Do the work] --> Check{Finish line met?}
    Check -- yes --> Report[Report with proof]
    Check -- no --> Limit{Limit reached?}
    Limit -- no --> Work
    Limit -- yes --> Call[Call a person]
    Call -- answer --> Work
    Call -- no answer --> Safe[Safe default, and say so]
```

For a job that publishes a weekly summary, that could be five lines:

```markdown
## How this job ends

- Done when: the new post opens at its public address.
- Call me when: a source is missing, or two attempts have failed.
- Tell me: what is done, what is left, and what you need from me.
- No answer in 30 minutes: publish nothing more, keep the draft, and say so.
- Last run: March 31. Then ask me whether to continue.
```

The last line is easy to forget. Each run can end well while the job itself goes
on long after anyone needs it.

Grok Bot already works this way for one kind of job. According to its [December
14 changelog](https://grok.com/product/bot/changelog), a routine that books a
restaurant pauses when it has a table or when a site has blocked it five times
in a row, and it explains why. I would want the same for every job.

## What the rule costs

:::cards[Where it gets harder]
- **No clear finish**

  "Watch this topic" never ends. I would use a time limit and a fixed report instead.

- **Too many calls**

  People who are asked all the time stop reading. I would call only for a missing source, a limit, or a step that cannot be undone.

- **Silence**

  [OpenClaw](https://docs.openclaw.ai/gateway/heartbeat.md) sends nothing when a check finds nothing. That is less noise, but a broken job is silent too. I would ask for one line each week that says it still runs.

- **Another text to maintain**

  A finish line can go out of date like any other instruction. I would read it again when the job changes.

My own judgment. I have not measured these.
:::

## What would change my mind

I would drop the rule if the products checked the outcome themselves, or if a
test showed that jobs with a written ending fail unnoticed as often as jobs
without one.

## References

### Main sources

- [How Grok Bot works](https://docs.grok.com/grok-bot/how-grok-bot-works)
- [Skills and routines](https://docs.grok.com/grok-bot/skills-routines-and-automations)
- [Approvals, security, and privacy](https://docs.grok.com/grok-bot/approvals-security-and-privacy)
- [Grok Bot changelog](https://grok.com/product/bot/changelog)
- [Automate Anything with Grok Bot](https://x.com/poteto/status/2123159537016533493), Lauren Tan

### Research and other documentation

- [Quantifying Overclaiming Propensity in Frontier LLM Agents](https://arxiv.org/abs/2609.20812)
- [When Evaluators of AI Agents Disagree](https://arxiv.org/abs/2611.14581)
- [Automate work with scheduled tasks](https://code.claude.com/docs/en/routines), Claude Code
- [Heartbeat](https://docs.openclaw.ai/gateway/heartbeat.md), OpenClaw

### User reports

- [Grok Bot routine marks succeeded but never posts a chat bubble](https://forum.cursor.com/t/grok-bot-routine-marks-succeeded-but-never-posts-a-chat-bubble/169841)
- [Grok Bot computer freezes/reboots repeatedly and kills 24/7 background scripts](https://forum.cursor.com/t/grok-bot-computer-freezes-reboots-repeatedly-and-kills-24-7-background-scripts/174272)
