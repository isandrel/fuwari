---
title: "The Slower a Step Looks, the Less You Should Optimize It"
published: 2026-12-27
description: "A step that takes 30 times its best time spends about 3% of it on real work. A small test, a rule for when to tune and when to leave the code alone, and a prompt to check your own trace."
image: ""
tags: [Performance, Debugging, Coding Agents, AI Coding]
category: "Development"
draft: false
lang: "en"
---

When a trace shows one step far above the rest, the usual next move is to make
that step faster. I think that is often the wrong move. The further a step is
above its best possible time, the less of that time is its own work.

:::takeaways[In short]
- A step that takes 30 times its best time spends about **3%** of it on real work. A faster version can only cut into that 3%.
- My rule: up to about **3 times** the best time, tune the step. Above that, look for what it is waiting for, or what it could skip.
- The best time is often in your trace already. Look at the **fastest** run of the step, not the slowest. [A prompt](#check-your-own-step) does the rest.
:::

## Most of a very slow step is not work

:::bars[How much of the step is real work]
| Time the step takes | Real work |
| --- | --- |
| Its best time | 100% |
| 2 times | 50% |
| **3 times** | 33% |
| 10 times | 10% |
| 30 times | 3% |

My arithmetic. The best time is how long the needed work takes with nothing in its way. This is Amdahl's law, used on one step instead of a whole program.
:::

At twice the best time, faster code can still save a lot. At 30 times, even
perfect code saves almost nothing, and that is the step everybody looks at.

## A test: deleting all the work saved nothing

A client asks a server one small question, and the server works for about 1 ms.
The client sends the question in three pieces.
[Cloudflare once did the same](https://blog.cloudflare.com/reducing-double-spend-latency-from-40-ms-to-less-than-1-ms-on-privacy-proxy)
by accident. Its checks took about 40 ms, where the team expected less than 1 ms.

:::bars[The usual time for one question]
| Version | Time |
| --- | --- |
| As it was | 44.0 ms |
| The work twice as fast | 44.0 ms |
| No work at all | 44.0 ms |
| **The same work, question sent in one piece** | 0.8 ms |

Medians of 200 questions, with client and server on one Linux machine. Three runs agreed to within 0.1 ms. The small savings disappear because this Linux moves such timers in steps of 4 ms.
:::

The first two changes made the step's own code better, and nobody would notice.
Linux held back the rest of the question until the first piece was confirmed, and
a timer delayed that by about 40 ms.

```py title="wait_or_work.py" collapse={1-29}
import hashlib, socket, statistics, threading, time

ROUNDS = 200

def work(loops):                        # the real work of the step
    for _ in range(loops):
        hashlib.sha256(b"x" * 1000).digest()

def serve(listener, loops):
    conn, _ = listener.accept()
    buffer = b""
    while chunk := conn.recv(4096):
        buffer += chunk
        while b"\r\n" in buffer:        # answer only complete requests
            _, buffer = buffer.split(b"\r\n", 1)
            work(loops)
            conn.sendall(b"ok\r\n")

def measure(pieces, loops):
    listener = socket.create_server(("127.0.0.1", 0))
    threading.Thread(target=serve, args=(listener, loops), daemon=True).start()
    client = socket.create_connection(listener.getsockname())
    times = []
    for _ in range(ROUNDS):
        start = time.perf_counter()
        for piece in pieces:            # one write for each piece
            client.sendall(piece)
        client.recv(4096)
        times.append((time.perf_counter() - start) * 1000)
    return statistics.median(times), min(times)

three, one = [b"get ", b"token", b"\r\n"], [b"get token\r\n"]
for name, pieces, loops in [
    ("as it was", three, 1000),
    ("work twice as fast", three, 500),
    ("no work at all", three, 0),
    ("sent in one piece", one, 1000),
]:
    median, fastest = measure(pieces, loops)
    print(f"{name:20} median {median:6.2f} ms   fastest {fastest:6.2f} ms")
```

## Look at the fastest run, not the slowest

In that test, the first of the 200 questions took only 1.0 ms, because Linux does
not use the timer yet on a new connection. That one run shows the best time, and
you do not have to know anything about networks to see it.

The same clue was in a much bigger trace, which an
[AMD team](https://vllm.ai/blog/2026-12-15-when-the-trace-blamed-all-reduce)
published in December 2026. Eight GPUs ran one AI model. Adding up their partial
results took nearly half the time of one phase, and the team almost rewrote that
step.

:::bars[One step on eight GPUs]
| GPU | Time in the step |
| --- | --- |
| **0** | 0.17 ms |
| 1 | 7.84 ms |
| 2 | 6.09 ms |
| 3 | 7.93 ms |
| 4 | 7.98 ms |
| 5 | 7.97 ms |
| 6 | 7.97 ms |
| 7 | 7.98 ms |

One sample from the trace. Source: [AMD](https://vllm.ai/blog/2026-12-15-when-the-trace-blamed-all-reduce), Figure 1.
:::

Seven GPUs came early and waited. GPU 0 came last and went straight through. The
team traced the delay to the host, the side of the machine that hands work to the
GPUs. Their first clue was arithmetic: 39 MB at 150 GB/s takes 0.26 ms. The
fastest bar tells the same story.

The authors conclude that a trace shows where the time goes, but not why. I would
go further. The slowest row shows where. The fastest row often shows why.

Sometimes fast runs are hard to find. At Cloudflare, the delay affected a large
portion of the requests. Then work the best time out from the size and the
bandwidth, or from the number of round trips. Use a speed that your own system has reached. A spec sheet usually
promises more, and then every step looks as if it is waiting.

## The best objection

Sometimes the step's own code really is the problem. A loop that asks a database
once for each row can be 100 times too slow, and the fix is in that loop.

I agree about the place, but not about the method. The fix is not to do the same
work faster. It is to leave work out.

My browser extension
[Bookmark Scout](https://github.com/isandrel/bookmark-scout/blob/main/apps/extension/tests/perf/perf.toml)
is an example. In its test, checking 19,500 links went from 170 to 50 seconds.
The check itself is the same. The extension now saves results in batches instead of
one at a time, and open pages read them less often.

So above 3 times, I would not ask "how do I make this faster?" I would ask two
other questions: what is it waiting for, and what can it skip?

```mermaid
flowchart TB
    accTitle: What to do with a slow step
    accDescr: Compare the usual time with the best time. Up to about three times, tune the step. Above that, ask if it is busy with real work the whole time. If it is, find work to skip. If it is not, ask if the wait grows with load. If it does, it is a queue. If it does not, it is a timer, a round trip, or a late partner.
    Ratio(How far above<br/>its best time?) -- up to 3 times --> Tune[Tune the step]
    Ratio -- more --> Busy(Is it busy<br/>the whole time?)
    Busy -- yes --> Skip[Find work<br/>to skip]
    Busy -- no --> Load(Does the wait<br/>grow with load?)
    Load -- yes --> Queue[A queue]
    Load -- no --> Timer[A timer, a round trip,<br/>or a late partner]
```

## Check your own step

Fill in the four lines at the top and give this to any AI assistant.

```text title="Working or waiting?"
One step of my system looks slow in a trace. Find out if it is working, waiting, or doing work it does not need. Do not suggest fixes yet.

Step: <what it does, in one sentence>
Measured: <the usual time, and the tool that showed it>
Fastest: <the fastest run or worker for the same step, if known>
Known: <size, number of items or calls, bandwidth or rate, round-trip time, how many run at once>

1. Work out the best possible time and show the units.
   - Moving data: size / bandwidth
   - Network calls: round trips x round-trip time
   - Many items: items x time per item / how many run at once
   Compare it with the fastest run. If they disagree, say which one you trust and why.
2. If you have neither a fastest run nor the numbers for step 1, stop and ask for them. Ask for three at most, and say how to measure each. Do not guess.
3. Divide the measured time by the best time. Then show best time / measured time as a percentage: that share is the real work, and a faster version of the work can only cut into that share.
4. Check if the extra time matches a known delay, such as a round trip or a timer.
5. Give one verdict, and the number that would change it:
   - WORKING: up to about 3 times the best time, and no known delay explains the rest
   - WAITING or EXTRA WORK: more than that, or a known delay. Say which one my numbers support
   - CANNOT TELL: my numbers fit more than one of these
6. Name one measurement to do next, and what each result means.

Use fewer than 200 words.
```

It had the right answer in five of five cases, with one run each and one model.
With AMD's numbers it said "waiting for a late GPU." Without them it gave no
verdict and asked for three numbers. For an invented copy of a 100 GB file at
almost full network speed, it said "working." The answers were known when the
numbers were picked, so this was an easy test.

If the answer is "working," do tune the step.
["Make This 100x Faster" Is Half a Prompt](/posts/make-this-100x-faster-is-half-a-prompt/)
is about how to ask an agent for that.

## Where the rule can fail

- **Three is a rule of thumb.** A
  [ClickHouse query](https://clickhouse.com/blog/chasing-32ms-tail-latency-clickhouse)
  took 64 ms instead of 32. That is only twice the best time, and the extra half
  was all waiting. So also check if the extra time matches a round trip or a timer.
- **The fastest run can lie.** It may have hit a cache or stopped early. Make sure
  that it did the same work.
- **The test is small and built to wait.** It shows what a timer can hide. It does
  not show how often that happens.
- **A small share can still be worth money.** At a very large scale, 3% counts.
  I would still go for the other 97% first.

## What would change my mind

The arithmetic is safe, but the best time is an estimate. If people who tried this
were usually wrong about the best time by ten times or more, the rule would send
them the wrong way. Then I would go back to tuning whatever is on top.

:::references
- [Reducing double spend latency from 40 ms to < 1 ms on privacy proxy](https://blog.cloudflare.com/reducing-double-spend-latency-from-40-ms-to-less-than-1-ms-on-privacy-proxy)
- [When the Trace Blamed All-Reduce: Checking a Profiler Against Physical Bounds in vLLM](https://vllm.ai/blog/2026-12-15-when-the-trace-blamed-all-reduce)
- [Bookmark Scout: performance measurements](https://github.com/isandrel/bookmark-scout/blob/main/apps/extension/tests/perf/perf.toml)
- [Chasing that 32 ms tail latency in ClickHouse](https://clickhouse.com/blog/chasing-32ms-tail-latency-clickhouse)
:::
