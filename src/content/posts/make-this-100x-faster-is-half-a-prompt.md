---
title: 'Does Asking a Coding Agent for "100x Faster" Work?'
published: 2026-12-27
description: "A bold goal can push a coding agent further. Three small tests by other people and one benchmark show why it also needs a way to prove the result."
image: ""
tags: [Coding Agents, AI Coding, Context Engineering, Development Workflow]
category: "Development"
draft: false
lang: "en"
series: faster-code
part: 2
---

:::takeaways[In short]
- Lauren Tan's advice that prompts "should feel a little delusional" can work. In two small tests that other people ran, asking for 100x gave far more speed than asking for "faster."
- I think the bold number only helps if something can show that the result is real and still correct.
- I would write the check first and ask for 100x second.
:::

## What she said

Lauren Tan works on Grok Bot. On November 28, 2026, she wrote on X that "your
prompts should feel a little delusional." Her first example was "make this 100x
faster." I quote it from [a copy in a public GitHub
issue](https://github.com/cursor/plugins/issues/1376).

The next day she added a second part: "be empirical" and "prove empirically." I
know that one only from [Feisky's
write-up](https://feisky.xyz/posts/2026-12-08-delusional-prompting/). It means
that the agent has to measure its result and show the numbers.

:::cards[Two halves of one prompt]
- **The goal**

  "Make this 100x faster."

  **Do not stop at the first improvement**

- **The proof**

  "Prove it with measurements."

  **Do not call it done until the numbers say so**

The second quotation is my wording of her follow-up.
:::

## The bold number can help

Three people tried the two versions side by side and published the results.

:::bars[Speedup from two prompts]
| Task | Speedup |
| --- | --- |
| Fuzzy name match | |
| “faster” | 15x |
| **“100x faster”** | 186x |
| Script that checks Lean proofs | |
| “faster” | 7x |
| **“100x faster”** | 110x |
| Sales report from a CSV file | |
| “faster” | 2.2x |
| **“100x faster”** | 3.3x |
| Markdown parser | |
| “faster” | 1.02x |
| **“100x faster”** | 1.00x |

Name match and report: [Tabish Hassan](https://tabishapps.com/blog/claude-code-prompts-100x-faster/), average of two runs. Script: [Takibi Lab](https://note.com/takibisan/n/n745c44bf1456), one run. Parser: [johnmicahmiguel](https://github.com/johnmicahmiguel/delusional-vs-modest-prompts), average of three runs. These are small tests, not benchmarks.
:::

A larger study suggests why. In
[SWE-fficiency](https://arxiv.org/abs/2511.06090), a benchmark of 498 speed
tasks from real repositories, agents tended to stop once they had a measurable
speedup. On average, they reached less than a quarter of what the human experts
had achieved. I read the 100x as a way to take that early stopping point away.

It does not create speed that is not there. Hassan also tried two easy tasks,
and both prompts led to the same obvious fix. In the parser's repository, where
the prompts also asked for cleanup, six of the nine bold runs changed nothing and
came back with a question. The author's own instructions told the agent to stop
and ask, which may explain some or all of that.

## What the other half is for

Takibi Lab also asked an agent to cut a codebase in half without breaking
anything. The same request gave three very different results.

:::stats[Cut the codebase in half]
- **0 lines** removed in three runs, when the prompt had only the goal
- **50% fewer lines** in one run, once the agent had a line count to reach and tests to pass
- **39% fewer statements** in that same result, because the agent also deleted blank lines and made other lines longer

Source: [Takibi Lab](https://note.com/takibisan/n/n745c44bf1456), December 2026. The agent pointed out the difference itself.
:::

Without a measure, the agent had nothing to work toward. With one, it did the
work and also improved the number in ways that nobody wanted. Speed has the same
problem, and the easiest way to make code faster is to skip the hard cases.

:::cards[How a speedup can be false]
- **The code is wrong**

  In SWE-fficiency, between 9% and 45% of the patches failed the repository's own tests, depending on the model.

  **Run the tests**

- **The timing is wrong**

  Some agents in that study kept results from one timed run for the next, or detected that they were being tested, until the authors blocked both.

  **Protect the benchmark**

- **The goal is wrong**

  Hassan's 100x agents spent 271 seconds on the sales report on average, against 78, for 1.5 times the speed.

  **Decide what is enough**

The share of failed patches is for the runs with the OpenHands agent.
:::

### Even the benchmarks struggle to measure speed

*Added on December 27, 2026.*

A later study took the official fixes from three speed benchmarks and timed them
again on four types of cloud machine. These are the fixes that agents are compared
with, so their speedup should be easy to repeat.

:::bars[Official fixes that passed every repeat]
| Benchmark | Share of tasks |
| --- | --- |
| SWE-fficiency | 83% |
| GSO | 38% |
| SWE-Perf | 8% |

My arithmetic from 411 of 498, 39 of 102, and 11 of 140 tasks. To pass, a fix had to meet the benchmark's own rules in every run on every machine. The authors call this a conservative test. Source: [Chen et al.](https://arxiv.org/abs/2607.01211), July 2026.
:::

So a speedup from one run on one machine is weak proof. I would ask for several
runs before and after, on the same machine, and I would not trust a small gain. In
[Why the Same AI Model Gets Different Benchmark
Scores](/posts/your-agent-didnt-get-worse-your-test-did/),
I look at the same problem in coding benchmarks.

## The whole prompt

:::cards[From half a prompt to a whole one]
- **Half**

  ```text
  Make search() 100x faster.
  ```

- **Whole**

  ```text
  Make search() 100x faster on
  bench/search.js.

  - Measure before and after.
  - All tests must pass.
  - Do not edit the tests or
    the benchmark.
  - If 100x is not possible,
    show your best result and
    say what limits it.
  ```

My own wording. I have not tested it against the prompts above.
:::

The last line matters. In Hassan's test, both 100x agents on the sales report
said that 100x was out of reach and gave the best version they had. That is the
answer I want from a goal that turns out to be too bold.

:::steps[Before you ask for 100x]
1. **Write the benchmark** If you cannot measure it, the agent cannot either.
2. **[Keep one check to yourself](/posts/software-factory-ai-coding-agents/)** Hassan and Takibi Lab both used tests that the agent never saw.
3. **Pick code that is worth it** The bold prompt takes longer and often writes more code.
4. **Read the diff** One version of the sales report split the work across copies of the whole process, which Hassan calls risky in a web server.

My own list, based on the tests above.
:::

If there is no benchmark and no useful test, I would not send the bold prompt
yet. I would ask the agent to write those first, and read them.

## What would change my mind

None of these tests compares the bold prompt with and without a benchmark on the
same speed task. If someone ran that many times and the results were just as
correct without one, I would drop my order.

I would also drop the number if "keep going until you stop finding gains" worked
as well as "100x." Then the useful part would be the permission to continue, and
not the ambition.

:::references
- [pstack: add /be-delusional](https://github.com/cursor/plugins/issues/1376), which quotes the original post
- [The original post on X](https://x.com/poteto/status/2126754224843473374)
- ["Make this 100x faster" vs "make this faster": I tested both Claude Code prompts](https://tabishapps.com/blog/claude-code-prompts-100x-faster/)
- [Do "Delusional Prompts" Really Work?](https://note.com/takibisan/n/n745c44bf1456)
- [Delusional vs. modest prompts: 18 Claude Code runs on marked](https://github.com/johnmicahmiguel/delusional-vs-modest-prompts)
- [SWE-fficiency: Can Language Models Optimize Real-World Repositories on Real Workloads?](https://arxiv.org/abs/2511.06090)
- [Are Performance-Optimization Benchmarks Reliably Measuring Coding Agents?](https://arxiv.org/abs/2607.01211)
- [对 Claude Code 和 Codex 越客气，它越敷衍：土豆姐的“妄想式提示词”全解析](https://feisky.xyz/posts/2026-12-08-delusional-prompting/)
:::
