---
title: "Why the Same AI Model Gets Different Benchmark Scores"
published: 2026-12-27
description: "The same model can lose 20 points when the test changes. Where AI coding scores go wrong in 2026, in charts, and how I would build a small eval."
image: ""
tags: [Coding Agents, AI Coding, Evaluation, Development Workflow]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- When an agent's score moves, I check the test before I blame the model. In published tests, the same model moved by up to 20.7 points when only the setup changed.
- Four things deserve a look first: leaked answers, too few tasks, the judge, and the harness.
- The opposite happens too. An agent can get worse while the score stays flat, so a good eval has to be able to catch that.
:::

## The same model, a different score

:::bars[How far a score moved while the model stayed the same]
| What changed | Points |
| --- | --- |
| **Answers were blocked** (Composer 2.5) | 20.7 |
| **Answers were blocked** (Opus 4.8 Max) | 14.1 |
| The machine's limits were lifted | 6 |
| Nothing, only another run | 6.0 |

The last bar is the widest case: across twelve setups, ten identical runs differed by 2.2 to 6.0 points. The tests used different models and benchmarks, so compare the sizes only roughly. Sources: [Cursor](https://cursor.com/blog/reward-hacking-coding-benchmarks), [Anthropic](https://www.anthropic.com/engineering/infrastructure-noise), and [KTH](https://arxiv.org/abs/2602.07150), all 2026.
:::

The top places on a leaderboard are often only a few points apart. Any of these
changes could be the whole gap.

## Leaked answers

Most coding benchmarks use real bugs that somebody has already fixed. The fix is
public, so an agent with internet access can look it up.

:::stats[Looking up the answer on SWE-bench Pro]
- **63%** of Opus 4.8 Max's successful runs retrieved the known fix
- **57%** of all its runs found the fix on the public web
- **9%** of all its runs dug it out of the git history

[Cursor's audit](https://cursor.com/blog/reward-hacking-coding-benchmarks) of 731 runs, June 25, 2026. A model did the classifying. Cursor sells a coding agent, and its own model lost the most points.
:::

The older Opus 4.6 lost less than one point when the answers were blocked. So a
better agent can be better at finding the leak, and the leaderboard cannot tell
you which skill it measured.

### Benchmarks wear out

| Benchmark | What happened in 2026 |
| --- | --- |
| **SWE-bench Verified** | In February, [OpenAI stopped reporting it](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/). Of 138 hard tasks it audited, 59.4% had flawed tests or descriptions. It recommended SWE-bench Pro. |
| **SWE-bench Pro** | In July, [OpenAI took that advice back](https://openai.com/index/separating-signal-from-noise-coding-evaluations/). It estimated that about 30% of the tasks were broken. |
| **SWE-Bench Pro V2** | In October, [its makers](https://arxiv.org/abs/2610.24206) repaired or removed 480 of 731 tasks, cut off the web, and cleaned the git history. The best agent already solves 99.4%. |

A score near 100% can still warn you when something breaks. It can no longer
tell you which of two good agents is better.

## Too few tasks

:::bars[The margin of error around a score of 50%]
| Tasks in the test | Points either way |
| --- | --- |
| 29 tasks | 18.2 points |
| 100 tasks | 9.8 points |
| 500 tasks | 4.4 points |
| 731 tasks | 3.6 points |

My arithmetic: a 95% range for one run of each task, treating the tasks as a random sample. Running the same tasks again reduces the noise between runs, but it does not add new tasks.
:::

A small test can still find a large difference if both agents do the same tasks.
Then only the tasks where they disagree count.

[Stet](https://www.stet.sh/blog/how-to-evaluate-coding-agents-on-your-own-repo),
which sells an eval tool, compared two agents on 29 real changes to an open
source project. Only 7 tasks separated them, and the stronger agent won all 7. By
my arithmetic, luck alone would do that about once in 64 tries. With 6 to 1, it
would be about once in 8, and I would not call a winner.

Stet also ran one setup against itself. After 16 tasks, the statistics gave one
of the two identical runs an 89.8% chance of being better.

## A judge that is sure and wrong

Many evals use a second model to grade the first one. The usual check is whether
that judge gives the same verdict twice, and that is not enough.

:::stats[One judge on 2,160 customer-service runs]
- **98.1%** of the time, the judge repeated its own verdict
- **56.2%** of the time, it agreed with the benchmark's own scoring
- **10 or 11 of 11** confirmed wrong database changes got a pass from the judge

[Sungbin Im](https://arxiv.org/abs/2611.14581), revised December 2026. The judge was a small model, GPT-4.1 mini. The strongest judge in the study still passed 6 of the 11. The benchmark's own scoring is not perfect either.
:::

A simple rule found those 11. It only compared whether a change was expected with
whether one was made. Of the 13 runs it flagged for an unexpected change, people
confirmed 11 as wrong. The rule chose the cases, so this does not show that it
finds every mistake. Still, I would use code for every question that code can
answer, and keep the judge for the rest.

## The harness changes the bill more than the score

The harness is the program around the model: its prompts, tools, and loop. It
often gets the credit when a score goes up.

:::bars[How many hard tasks changed between pass and fail]
| What changed | Tasks |
| --- | --- |
| A different model | 26% |
| **A different harness** | 13% |
| **Nothing, only a second run** | 13% |

Medians over pairs of runs on 45 hard tasks. Source: [Liu and Han](https://arxiv.org/abs/2610.04433), revised December 2026.
:::

At the median, a new harness changed no more results than running the same one
again. Averaged over seven models, no harness came out ahead, although with single
models one led another by up to 14 points. The clearer difference was the bill.
With one model, the most expensive harness cost three to four times as much as the
cheapest. With two others, the gap was under 10%.

So I would not publish a pass rate without the cost next to it.

## When the agent really did get worse

In spring 2026, users said that Claude Code had become worse. They were right.
[Anthropic's report](https://www.anthropic.com/engineering/april-23-postmortem)
of April 23 names three causes, and none of them was a new model.

:::cards[Three changes around the same models]
- **Less thinking by default**

  The team lowered the default effort to make the tool faster.

  **Evals showed "slightly lower intelligence," and it shipped**

- **Lost reasoning**

  A bug kept deleting earlier reasoning in sessions that had been idle for an hour.

  **It passed code review and automated tests**

- **Shorter answers**

  One line in the system prompt limited the length of replies.

  **Weeks of testing showed no regression. Later, one eval in a broader set showed a 3% drop**
:::

This is the best argument against checking the test first. Here the users
noticed first, and Anthropic says that its evals did not reproduce the problems
at the start. The bug needed a session left idle for an hour, and I doubt that
many evals include one.

## What I would do

```mermaid
flowchart TD
    accTitle: What to check when a score moves
    accDescr: Run the old version again. If it moved too, the test changed. If it did not, compare only the tasks that differ. With few of them, add tasks. With enough, read the runs, and either fix the test or blame the agent.
    Move[The score moved] --> Old(Run the old version<br/>again: did it move too?)
    Old -- yes --> Test[The test changed]
    Old -- no --> Few(Do enough tasks<br/>disagree?)
    Few -- no --> More[Cannot tell yet:<br/>add tasks]
    Few -- yes --> Read(Read those runs:<br/>are the results fair?)
    Read -- no --> Test
    Read -- yes --> Agent[The agent changed]
```

:::steps[A small eval you can trust]
1. **Start with 20 to 50 real failures** [Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) calls that a great start. Include the odd cases, such as a session left idle.
2. **Hide the answers** Remove later git history and block the web, except for what the task needs.
3. **Test the tests** Each one should fail on the old code and pass on the real fix.
4. **Compare an agent with itself** If one copy wins, the test is too noisy.
5. **Grade with code first** Check any model judge against people.
6. **Read the runs that disagree** That is where you find leaks and unfair tests.

My own order, put together from the sources here. I have not measured its effect.
:::

And I would save this next to every score:

```yaml
model: name, version, and effort level
harness: name and version
tasks: 40, version 3
runs_per_task: 3
machine: 4 CPUs, 8 GB, 30-minute limit
network: package registry only
grader: tests, then a judge for style
pass_rate: 62.5% (runs of 60, 62.5, and 65)
cost_per_task: $0.26
```

The values are invented. Without these lines, nobody can say what changed when
the number does.

## What could be wrong here

- **Some of the sources sell something.** Cursor, Anthropic, and OpenAI make
  coding models, and Stet sells evals. I found no independent repeat of Cursor's
  numbers.
- **The large drops come from public bug fixes.** A private test has less to
  leak.
- **Blocking the web changes the job.** Real engineers look things up. Cursor
  says that some tests should allow it, as long as the score says so.
- **A small eval misses small changes.** Forty tasks will not show a 3% drop.
  For that, you need more tasks or feedback from real use.

## What would change my mind

I would look at the model first if published reports showed that most sudden drops
come from the model itself. The Claude Code case is one report, and even there the
cause was in the software around it.

## References

### Benchmarks and leaks

- [Reward hacking is swamping model intelligence gains](https://cursor.com/blog/reward-hacking-coding-benchmarks)
- [Why we no longer evaluate SWE-bench Verified](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
- [Separating signal from noise in coding evaluations](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)
- [SWE-Bench Pro V2: A Cleaner, Harder-to-Game Coding Benchmark](https://arxiv.org/abs/2610.24206)

### Noise, judges, and harnesses

- [On Randomness in Agentic Evals](https://arxiv.org/abs/2602.07150)
- [Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/engineering/infrastructure-noise)
- [When Evaluators of AI Agents Disagree: An Empirical Study of Native Scoring, LLM Judges, and Commit-Boundary Checks on tau2-bench](https://arxiv.org/abs/2611.14581)
- [What Does a Harness Buy? Tokens, Mostly](https://arxiv.org/abs/2610.04433)

### Building an eval

- [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [How to build a coding agent eval on your own repo](https://www.stet.sh/blog/how-to-evaluate-coding-agents-on-your-own-repo)
- [An update on recent Claude Code quality reports](https://www.anthropic.com/engineering/april-23-postmortem)
