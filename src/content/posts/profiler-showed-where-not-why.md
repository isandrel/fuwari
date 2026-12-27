---
title: "The Profiler Showed Where. It Didn't Show Why."
published: 2026-12-27
description: "Before you speed up a slow step, work out the best time it could take. Four public cases in charts, and a prompt that does the arithmetic for you."
image: ""
tags: [Performance, Debugging, Coding Agents, AI Coding]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- Before you speed up a slow step, work out the **best time it could take**. One division is often enough.
- If the trace shows far more than that, the step is probably **waiting**, or doing work it does not need. A faster version of the same step will not fix either.
- [The prompt below](#a-prompt-that-does-the-arithmetic) does this for you and says what to measure next.
:::

## The trace blamed the wrong step

On December 15, 2026, an AMD team
[published a case](https://vllm.ai/blog/2026-12-15-when-the-trace-blamed-all-reduce)
from vLLM, a program that runs AI models. Eight GPUs shared the work. In the
trace, one step took nearly half of the time that the model needs to read a
prompt: the step where the GPUs add up their partial results.

The team almost rewrote that step. Then they worked out how long it should take.

:::bars[The data needed 0.26 ms. The GPUs were 7.81 ms apart.]
| What | Time |
| --- | --- |
| Moving the data, at most | 0.26 ms |
| **From the first GPU to the last** | 7.81 ms |

At most 39 MB has to move, and a clean run on the same machine reaches 150 to 240 GB/s. That makes 0.16 to 0.26 ms. Source: [AMD](https://vllm.ai/blog/2026-12-15-when-the-trace-blamed-all-reduce).
:::

No GPU can finish this step before all eight have arrived. Seven came early and
waited for 6 to 8 ms. The last one went through in 0.17 ms.

So the profiler was right about where the time went. The cause came earlier: the
CPU was late in giving one GPU its work. The title of this post is the team's
own lesson. A trace shows where the time is spent, but not why.

:::stats[What the fix changed, and what it did not]
- **460×** smaller gap between the GPUs in one sample, from 7.81 to 0.017 ms
- **1.54×** less time for the slowest GPU, from 6.11 to 3.97 s
- **1.48× and 1.63×** the throughput on two kinds of traffic, after tuning other parts too

The third result compares the whole new version with older published results. Source: [AMD](https://vllm.ai/blog/2026-12-15-when-the-trace-blamed-all-reduce).
:::

The 460 is how much the gap shrank. It is not how much faster the system became.

## A big gap has more than one cause

AMD's gap was waiting. I would not assume that every time. In these four cases, a
step took much longer than it needed, each time for another reason.

:::cards[Four reasons for a gap]
- **A late partner**

  Seven GPUs waited for the eighth.

  **0.26 ms needed, 6 to 8 ms measured**

- **A timer**

  Cloudflare sent one small request in three pieces. Two features of TCP then held back the rest.

  **Under 1 ms expected, about 40 ms measured**

- **One more round trip**

  After a pause, a ClickHouse server could send only a few packets before it had to wait for the client.

  **32 ms expected, 64 ms measured**

- **Extra work**

  My browser extension saved the result of every link check on its own, instead of in batches.

  **170 s before the fix, 50 s after**

Sources: [AMD](https://vllm.ai/blog/2026-12-15-when-the-trace-blamed-all-reduce), [Cloudflare](https://blog.cloudflare.com/reducing-double-spend-latency-from-40-ms-to-less-than-1-ms-on-privacy-proxy), [ClickHouse](https://clickhouse.com/blog/chasing-32ms-tail-latency-clickhouse), and [Bookmark Scout](https://github.com/isandrel/bookmark-scout/blob/main/apps/extension/tests/perf/perf.toml). The last one is a test with 19,500 links and a server that answers at once, on a laptop slowed down four times. The fix also made open pages read the results less often.
:::

The ClickHouse case took only twice as long as expected, and the extra half was
still all waiting. So look at the extra time too, and not only at the ratio. If
it matches a round trip or a timer, that is a strong hint.

Load is another hint. Cloudflare suspected a queue for connections, but a server
with at most 20 requests per second showed the same 40 ms. A queue grows with
load. A timer does not.

```mermaid
flowchart TB
    accTitle: How to tell the causes of a gap apart
    accDescr: Work out the best time. If the step is close to it and no known delay fits, the step is working. If not, check whether it is busy. If it is busy, look for extra work. If it is not, check whether the wait grows with load. If it does, it is a queue. If it does not, it is a timer, a round trip, or a late partner.
    Best[Work out<br/>the best time] --> Far(Far above it, or<br/>a known delay?)
    Far -- no --> Working[Working:<br/>now speed it up]
    Far -- yes --> Busy(Busy with real work<br/>the whole time?)
    Busy -- yes --> Extra[Extra work:<br/>count reads and saves]
    Busy -- no --> Load(Does the wait<br/>grow with load?)
    Load -- yes --> Queue[A queue]
    Load -- no --> Timer[A timer, a round trip,<br/>or a late partner]
```

## How to work out the best time

| The step | Best time | Example |
| --- | --- | --- |
| Moves data | size ÷ bandwidth | 39 MB ÷ 150 GB/s = 0.26 ms |
| Makes network calls | round trips × round-trip time | 1 × 32 ms = 32 ms |
| Handles many items | items × time each ÷ how many at once | 1,000 × 20 ms ÷ 10 = 2 s |

Use a speed that your own system has reached in a clean run. The number on a spec
sheet is usually higher, and then every step looks as if it is waiting.

## A prompt that does the arithmetic

Fill in the three lines at the top and give it to any AI assistant.

```text title="Working or waiting?"
One step of my system looks slow in a trace. Find out if it is working, waiting, or doing work it does not need. Do not suggest fixes yet.

Step: <what it does, in one sentence>
Measured: <time, and the tool that showed it>
Known: <size, number of items or calls, bandwidth or rate, round-trip time, how many run at once, times of other workers>

1. If a number you need is missing, stop and ask for it. Ask for three at most, and say how to measure each. Do not guess.
2. Work out the best possible time. Show the units.
   - Moving data: size / bandwidth
   - Network calls: round trips x round-trip time
   - Many items: items x time per item / how many run at once
   Prefer a rate measured on my system to one from a spec sheet.
   If a number is uncertain, keep the range.
3. Divide the measured time by the best time. Check if the extra time matches a known delay, such as a round trip or a timer.
4. Give one verdict, and the number that would change it:
   - WORKING: up to about 3 times the best time, and no known delay explains the rest
   - WAITING or EXTRA WORK: more than that, or a known delay. Say which one my numbers support
   - CANNOT TELL: my numbers fit more than one of these
5. Name one measurement to do next, and what each result means.

Use fewer than 200 words.
```

This is the top part, filled in with AMD's numbers:

```text title="Example"
Step: eight GPUs add up their partial results (an all-reduce)
Measured: seven GPUs spend about 6 to 8 ms in it, from the GPU profiler
Known: at most 39 MB moves; a clean run of the same operation on this machine reaches 150 to 240 GB/s; the last GPU to arrive spends 0.17 ms
```

The answer, shortened:

> **WAITING.** Best time: 0.16 to 0.26 ms. Seven GPUs took about 23 to 50 times
> that. The last one took about 1 time.
>
> **Next measurement:** record when each GPU starts, on one shared clock. If the
> last one starts 6 to 8 ms later, waiting is confirmed. If all start within
> about 0.2 ms, the verdict is wrong.

:::table[One run for each case, with one model]
| Case | Answer |
| --- | --- |
| AMD | Waiting for a late GPU |
| AMD, without the size and speed | No verdict. It asked for three numbers |
| Cloudflare | Waiting, probably for a timer of about 40 ms |
| ClickHouse | Waiting for one more round trip |
| Copying 100 GB at close to full network speed | Working |

The copy is an invented case, to see whether the prompt can also say "working." The numbers for the others were picked with the answer already known, so this is an easy test.
:::

An earlier version called the ClickHouse case "working," because 64 ms is only
twice 32 ms. That is why step 3 now asks about known delays.

If the answer is "working," the step is worth tuning.
["Make This 100x Faster" Is Half a Prompt](/posts/make-this-100x-faster-is-half-a-prompt/)
is about how to ask an agent for that.

## What could be wrong here

- **The main case is one setup.** It is one machine with eight AMD GPUs and one
  model, measured by AMD. I found no independent repeat.
- **The best time does not name the cause.** AMD ran the same command twice. The
  GPU work stayed within 0.7%, but the requests per second fell from 53.3 to
  42.9. That pointed to the CPU side.
- **"Busy" can mislead.** This profiler counted waiting GPUs as part of the step.
  Compare when each one starts.
- **"Three times" is a rule of thumb.** I have no data for that limit.

## What would change my mind

In all four cases, the fix was somewhere other than a faster version of the slow
step. I picked them because they fit. If a wider set of cases showed that steps
with a big gap usually do need a faster version, I would skip the arithmetic and
start tuning.

## References

- [When the Trace Blamed All-Reduce: Checking a Profiler Against Physical Bounds in vLLM](https://vllm.ai/blog/2026-12-15-when-the-trace-blamed-all-reduce)
- [Reducing double spend latency from 40 ms to < 1 ms on privacy proxy](https://blog.cloudflare.com/reducing-double-spend-latency-from-40-ms-to-less-than-1-ms-on-privacy-proxy)
- [Chasing that 32 ms tail latency in ClickHouse](https://clickhouse.com/blog/chasing-32ms-tail-latency-clickhouse)
- [Bookmark Scout: performance measurements](https://github.com/isandrel/bookmark-scout/blob/main/apps/extension/tests/perf/perf.toml)
