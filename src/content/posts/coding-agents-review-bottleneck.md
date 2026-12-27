---
title: "Do Coding Agents Make Code Review the Bottleneck?"
published: 2026-12-27
description: "A Harvard working paper says coding agents moved the bottleneck to code review. Its latest version in charts, and why I would ask for proof first."
image: ""
tags: [Coding Agents, AI Coding, Software Factory, Development Workflow]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- In a working paper on 655 firms, coding agents raised pull requests by about 36% and finished work by about 14%. The second figure is only borderline significant.
- Pull requests did not get significantly bigger, yet they spent 58.5% longer in active review.
- I would ask the agent to prove that its change works before I added reviewers.
:::

## What the paper says

[The working paper](https://fion.ac/jellyfish.pdf) is by Fiona Chen and James
Stratton, two PhD candidates at Harvard. It uses coding, Jira, and calendar
records from January 2021 to August 2026. To estimate the effect of agents, it
compares firms that adopted one with firms that had not adopted one yet.

:::bars[The gain shrinks on the way to finished work]
| Measure | Increase |
| --- | --- |
| Lines of code added | +44.0% |
| Commits | +36.0% |
| Pull requests opened | +35.7% |
| Pull requests merged | +26.0% |
| **Jira issues resolved** | +13.7% |

Estimated change per worker 12 months after a firm adopts agents, on top of the effect of earlier AI assistants. The estimates for lines and for issues are marginally insignificant. Source: [version of December 16, 2026](https://fion.ac/jellyfish.pdf).
:::

The paper counts a resolved Jira issue as finished work, because by then the
code has been reviewed, tested, and deployed. The authors conclude that code
review has become the bottleneck.

### The figure most people quote is out of date

This study is often summed up as 30% more code and no more finished work. That
was the August version. In the December version, finished work does go up,
although the result is borderline.

|  | August 4 | December 16 |
| --- | --- | --- |
| Firms | 718 | 655 |
| Data until | March 2026 | August 2026 |
| Lines of code added | +30% | +44.0% |
| Jira issues resolved | about +3% | +13.7% |
| Time from submission to merge | +49% | +56.1% |

I read the August figures in [an article by
ComplexDiscovery](https://complexdiscovery.com/harvard-researchers-find-ai-coding-agents-shifted-the-bottleneck-to-code-review/),
not in the paper itself. The 3% is my arithmetic: 0.12 extra issues on a
baseline of 3.67. The two versions use different firms and baselines, so the
columns do not show a change over time.

So "no change" is now too strong. "Much less than the extra code suggests" still
holds: the December version rules out an increase in issues above 30.7%.

:::stats[Two other sources, the same pattern]
- **+30%** software releases, against +240% commits, among more than 500,000 GitHub developers ([NBER working paper](https://www.nber.org/papers/w35275))
- **+33.7%** tasks completed per developer as teams moved from low to high AI adoption, while the median time in review rose 441.5% ([Faros AI](https://pages.faros.ai/hubfs/AI_Engineering_Report_2026_The_Acceleration_Whiplash_Faros.pdf))

The NBER figures add up the effects of three generations of AI tools. Faros sells engineering analytics, and its figures are correlations.
:::

## Why I call it a proof problem

:::cards[Two bottlenecks that look alike]
- **Too few reviewers**

  Changes wait longer in line, then take as long to review as before.

  **Add reviewers**

- **Too little proof**

  Changes take longer even after review starts, because the reviewer has to find out whether they work.

  **Ask for evidence**
:::

:::bars[The paper finds signs of both]
| Measure | Increase |
| --- | --- |
| Time waiting for a reviewer | +59.9% |
| **Time in active review** | +58.5% |
| Comments per pull request | +38.6% |

Estimated effect of adopting agents. The two times cover only pull requests with at least one comment. Source: [the December version](https://fion.ac/jellyfish.pdf).
:::

More reviewers should shorten the wait. I doubt that they would do as much for
the second bar, because the paper found no significant change in the size of
pull requests. Something else seems to make each one slower to judge.

The authors suggest that lower-quality code may be entering review. My reading
is close to that: the reviewer now has to find out whether the code works, which
used to be the author's job. Public data on agent pull requests points the same
way.

:::stats[How little proof comes with the code]
- **64.8%** of merged Python pull requests from agents had no changed line that an existing test ran ([Dipongkor et al.](https://arxiv.org/abs/2607.18057))
- **22.5%** of the Python pull requests with tests gained coverage of the changed lines from those tests (same study)
- **28.3%** were merged when the description did not match the code, against 80.0% of the others ([Gong et al.](https://arxiv.org/abs/2601.04886))

All three come from public GitHub repositories. Mismatched descriptions were rare: 406 of 23,247 pull requests.
:::

The second figure matters most to me. A test file in a pull request looks like
proof, but most of these ran no changed line that the existing tests had missed.
In [Software Factories](/posts/software-factory-ai-coding-agents/), I
recommended keeping one check that the agent did not write, and these numbers
support that.

*Added on December 27, 2026:* tests need checking too. OpenAI [estimated in
July](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)
that about 30% of the tasks in SWE-bench Pro, a well-known coding benchmark, were
broken. Some of their tests rejected correct code, and others missed incomplete
fixes. More on that in [Why the Same AI Model Gets
Different Benchmark Scores](/posts/your-agent-didnt-get-worse-your-test-did/)

## What I would do on a team

:::steps[Four steps, in this order]
1. **Ask for evidence with every change** A test that fails without the change, or the output of a real run.
2. **Keep one check the agent cannot edit** It runs in CI, and a person owns it.
3. **Return changes that come without evidence** The agent fills the gap, not the reviewer.
4. **Review the intent first** Decide whether the change should exist before reading how it works.

My own reading of the sources. I have not measured the effect of these exact steps.
:::

A pull request template can hold the first step:

```markdown
## Evidence

- Command I ran, and its output:
- Test that fails without this change:
- What I did not check:
```

The last line tells the reviewer where to look.

The idea is older than this paper: in December 2025, [Simon Willison
wrote](https://simonwillison.net/2025/Dec/18/code-proven-to-work/) that "your
job is to deliver code you have proven to work." With agents, a team can ask for
that on every change, because the agent does the extra work.

## What could be wrong here

- **The payoff is not measured.** I found no study showing that evidence
  shortens review. When [Jovi De Croock tried
  it](https://jovidecroock.com/blog/gittifacts/) on his own project, collecting
  evidence took 13 to 17 minutes per change, and test failures that were already
  there sent every change to full review anyway.
- **Active review is counted in days.** Part of it may be people waiting for
  each other.
- **Bug reports did not rise.** The paper found no significant change in Jira
  bug reports after firms adopted agents. Review may be catching the problems,
  or the code may be no worse.
- **The paper is not final.** I found no sign of peer review, and the data comes
  from Jellyfish, a company that sells engineering analytics.
- **Jira issues are not value.** The authors note that teams may track them less
  carefully as code gets faster.
- **Proof does not choose the work.** As [one Hacker News commenter put
  it](https://news.ycombinator.com/item?id=50548933), "making wrong decisions
  20x as fast doesn't get you to fulfilling your requirements any faster." That
  is why the fourth step is there.

## What would change my mind

I would add reviewers first if a study showed that changes with good evidence
spend just as long in active review as changes without it.

## References

### Main source

- [Artificial Intelligence in the Firm: Bottlenecks in Software Production](https://fion.ac/jellyfish.pdf)

### Research and data

- [Writing Code vs. Shipping Code: Productivity Effects Across Generations of AI Coding Tools](https://www.nber.org/papers/w35275)
- [Test Coverage Analysis of Agentic Pull Requests](https://arxiv.org/abs/2607.18057)
- [Analyzing Message-Code Inconsistency in AI Coding Agent-Authored Pull Requests](https://arxiv.org/abs/2601.04886)
- [Separating signal from noise in coding evaluations](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)
- [The Acceleration Whiplash](https://pages.faros.ai/hubfs/AI_Engineering_Report_2026_The_Acceleration_Whiplash_Faros.pdf)

### Articles and discussion

- [Harvard researchers find AI coding agents shifted the bottleneck to code review](https://complexdiscovery.com/harvard-researchers-find-ai-coding-agents-shifted-the-bottleneck-to-code-review/)
- [Your job is to deliver code you have proven to work](https://simonwillison.net/2025/Dec/18/code-proven-to-work/)
- [Humans approve intent, machines prove conformance](https://jovidecroock.com/blog/gittifacts/)
- [Hacker News discussion of the August version](https://news.ycombinator.com/item?id=50538303)
