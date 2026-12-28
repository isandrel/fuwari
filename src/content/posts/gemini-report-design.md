---
title: "How Gemini's Deep Research Report Is Designed"
published: 2026-12-27
description: "Which charts, tables and source lists a Gemini research report uses, how each one reacts, and what you can borrow for your own charts. With mock-ups to try."
image: ""
tags: [GenAI, AI, Generative UI, UX]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- A Gemini research report reads like one long page. The charts stand between the paragraphs, and the sources stay closed until you ask for them.
- The title of a chart states its finding and colors the figure behind it. More detail waits in a card that opens at a bar.
- I added two of these ideas to the charts of this blog. You can [try them below](#the-same-ideas-on-this-blog), and there are two prompts to copy.
:::

This post describes one Deep Research report that I opened on December 27, 2026, in
Chrome on a computer, in a wide and in a narrow window. The mock-ups are my own
examples, with made-up content about street trees.

## The page around the report

The report opens beside the chat. The bar at its top stays in place while you scroll.

:::embed[The report in a wide and in a narrow window]{src="gemini-report-design/page.html"}
A mock-up. Press **Contents**, or the three lines in the narrow window.
:::

- **Wide window:** the chat stays on the left, and Contents opens as a menu.
- **Narrow window:** the report fills the window, and Contents comes up from the bottom.
- **After a press on a chapter:** the page scrolls there instead of jumping. The menu does not mark the chapter that you are reading.

## Sources that open under a paragraph

Many paragraphs end with a small gray button. Until you press it, the text shows no
source numbers.

:::embed[Sources open under the paragraph that they belong to]{src="gemini-report-design/sources.html"}
A mock-up. Press the arrow after a paragraph, then the other one.
:::

- **Numbers:** they appear in the open paragraph only, and start from 1 in each paragraph.
- **Lines:** the room for the numbers is always there, so the lines above do not move.
- **One at a time:** when you open another paragraph, the first one closes.
- **Many cards:** the row scrolls sideways, and fades at the edge when there are more.

At the end of the report, one list holds the sources used, and a closed one holds those
browsed but not used. In my report they had 197 and 378 entries. The second list shows
[what Gemini read and then left out](https://www.misunderstoodmarketing.com/2026/05/your-content-is-being-read-it-just-isnt.html).

## Charts inside the report

Google [added images, charts and interactive simulations](https://blog.google/products/gemini/visual-reports/) to these reports in
December 2025. Its [help page](https://support.google.com/gemini/answer/15719111) lists them for the AI Ultra plan, and not for reports that
use Gmail or Drive as a source. My report had three figures, all made of bars.

### Several small charts under one finding

:::embed[Four numbers, one whole, and its parts]{src="gemini-report-design/numbers-and-parts.html"}
A mock-up. Point at a part or a bar, or tap it.
:::

- **Title:** it states the finding. One figure in it has a color, and the same color comes back below.
- **Number cards:** gray stands for background, and blue and orange for what the title is about.
- **Pointer:** a short note under the bar points at the one part that deserves attention.
- **Basis:** the words on the right say what was counted.
- **Dark card:** it repeats the value in a full sentence and adds what it means.

### One against the others

:::embed[The same chart in a wide and in a narrow window]{src="gemini-report-design/comparison.html"}
A mock-up. In the narrow window, each name moves above its bars.
:::

- **Color:** the subject of the chart is blue, and everything it is compared with is gray.
- **Difference:** it stands in small type with the name, so nobody has to subtract.
- **Values:** every bar has its number beside it, in both windows.

### A legend that filters

:::embed[Press a name to see it alone]{src="gemini-report-design/filter.html"}
A mock-up. Press a name in the legend, then press it again. Point at a bar for its card.
:::

- **Fading:** the other bars turn pale and keep their places, so the order and the scale stay the same.
- **Two charts at once:** each has its own unit, and one press filters both.
- **Notes:** a few words follow each value. In a narrow window most of them are left out.
- **Hint:** a line beside the legend says what you can press and where to point.

## Tables, lists, and other forms

:::embed[Four more parts of the report]{src="gemini-report-design/other-parts.html"}
A mock-up. **Show thinking** and the second list of sources are closed at first.
:::

- **Table:** it has no frame, and the first column is bold. A wide one scrolls sideways.
- **Create:** it offers a web page, an infographic, a quiz, flashcards, an audio overview, or something that you describe.
- **Share & Export:** you can share the report, send it to Google Docs or a notebook, or copy the text.

## The same ideas on this blog

The bar charts here had no legend and no details. Now they can have both:

:::bars[The oldest survey still holds the most trees: **26.4** thousand]
| Survey | Thousand trees | Kind | Note | Detail |
| --- | --- | --- | --- | --- |
| River Park | 26.4 | By hand | 2021 | Twelve people wrote the trees down in one summer. |
| Old Town | 19.8 | By car | 2023 | Counted from pictures that were taken on the street. |
| Harbor | 12.5 | By car | 2023 | Some trees were counted twice and taken out again. |
| Hillside | 10.1 | By drone | 2025 | The only survey with the height of each tree. |
| North Side | 6.6 | By hand | 2022 | It covers the parks and leaves out the streets. |

An example with made-up numbers. Press a name in the legend, or point at a bar.
:::

A bar that shows the parts of a whole can now point at one of them:

:::split[A date is set for **15%** of the street trees]
| Part | Share | Note |
| --- | --- | --- |
| Checked | 42% | |
| **Booked** | 15% | The crew comes in May. |
| Not yet | 43% | |

An example, with made-up numbers again.
:::

Two things I left as they were. The cards here keep a soft fill and get no colored edge.
And a source here opens in a card over its number, so the text below it does not move.

## What you can borrow

:::steps[Five habits for your own charts]
1. **State the finding in the title** Color the one figure that it rests on.
2. **Write the values into the chart** Nobody should have to point at a bar to learn its number.
3. **Keep the extras one press away** A card can say what a value means. The chart is complete without it.
4. **Fade instead of removing** A filter that keeps every bar in place also keeps the comparison.
5. **Say what can be pressed** A few words beside the legend are enough.

These are my conclusions from the figures above.
:::

### Two prompts to copy

The first one checks a chart that you already have.

```prompt title="Prompt: check a chart before you publish it"
Check the chart in <image, code or description>. The reader should learn from it <what the chart is for>.

1. Title: it states the finding as a sentence, and the data supports it.
2. Values: every number that the title rests on can be read without pointing at anything.
3. Color: each color has one meaning, and a label or a legend says which.
4. Basis: the unit and what was counted stand next to the chart.
5. Actions: if something can be pressed or opened, a few words say so.

For each point, write "follows", "differs" or "not checked", and name the place that shows it. Judge only what you can see. Work out every figure in the title again from the data.

For each "differs", give the smallest change. Return one table with one row for each point. If nothing differs, say so and suggest no change.
```

The second one prepares a chart from a table.

```prompt title="Prompt: turn a table into a chart that reads alone"
Turn this table into the text of a bar chart. Do not draw it.

<paste the table>

Give me:
- a title that states the finding in one sentence, with the one figure that it rests on in bold
- the bars from the largest to the smallest, each with its value as the table writes it
- two to four kinds for the bars, only if the table shows them
- a note of up to five words under a name, only where it saves the reader some arithmetic
- a caption with the unit, what was counted, and the source

Use only numbers from the table. Below the chart text, show how you worked out each number that the table does not hold. If the table has no clear finding, say so, and give a title that only names the subject. If something for the caption is not in the table, write "unknown".
```

## What this leaves out

I looked at one report, so other reports can have other charts. It held no photo, line
chart or simulation. I did not look at the phone app.

:::references
- [Bring your research to life with integrated visual reports from Gemini Deep Research](https://blog.google/products/gemini/visual-reports/)
- [Use Deep Research in Gemini Apps](https://support.google.com/gemini/answer/15719111)
- [Your Content Is Being Read. It Just Isn't Being Credited.](https://www.misunderstoodmarketing.com/2026/05/your-content-is-being-read-it-just-isnt.html)
:::
