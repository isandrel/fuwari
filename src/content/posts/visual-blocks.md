---
title: Visual Blocks
published: 2026-12-27
description: 'Charts, cards and steps for posts, each written as plain Markdown'
image: ''
tags: [Example, Markdown, Fuwari]
category: 'Examples'
draft: true
lang: 'en'
---

Blocks that let a post show a comparison, a flow or a number instead of describing it. All figures and sources on this page are invented.

Each block is a `:::name[Title]` directive around a Markdown table or list, closed by `:::`. A paragraph after the table or list becomes the caption: name the source there, and say when a figure is an estimate or your own arithmetic. Titles, cells and captions can hold links and inline code. A mistake in the data stops the build with a message.

## Takeaways

The few points a hurried reader should leave with, near the top of the post.

:::takeaways[In short]
- Small batches finished in **half the time** of large ones.
- Most of the waiting came from the `review` queue, not from the work.
- I would set a limit on open items first and buy a faster machine second.
:::

````markdown
:::takeaways[In short]
- Small batches finished in **half the time** of large ones.
- Most of the waiting came from the `review` queue, not from the work.
- I would set a limit on open items first and buy a faster machine second.
:::
````

## Claim

The one sentence that a post of the kind `idea` argues for, at its top.

:::claim
A team that measures how busy people are will get busy people, and not finished work.
:::

````markdown
:::claim
A team that measures how busy people are will get busy people, and not finished work.
:::
````

## Stats

Two to four separate findings. The bold start of every item becomes the large figure, so it can be a number or a few words.

:::stats[What other teams reported]
- **35 to 65%** of the waiting came from handovers ([Example Study](https://example.com/study))
- **40% shorter** queues, averaged across 14 teams, after one short rule to finish before starting ([Example Survey](https://example.com/survey))
- **No change** in the time an item was worked on, when only the machine was replaced (a small test)
- **9 of 14** teams kept the rule after three months

Without weekends, the 40% falls to 14%.
:::

````markdown
:::stats[What other teams reported]
- **35 to 65%** of the waiting came from handovers ([Example Study](https://example.com/study))
- **40% shorter** queues, averaged across 14 teams, after one short rule to finish before starting ([Example Survey](https://example.com/survey))
- **No change** in the time an item was worked on, when only the machine was replaced (a small test)
- **9 of 14** teams kept the rule after three months

Without weekends, the 40% falls to 14%.
:::
````

## Bars

Amounts to compare, all in one unit. Two more columns, low and high, draw a range as a line over the bar.

:::bars[Large batches took longer]
| Batch | Extra time | Low | High |
| --- | --- | --- | --- |
| Small | +20% | | |
| Medium | +77% | 60% | 96% |
| Large | +105% | 86% | 126% |

Estimates, with the 95% range as a line. Small batches had too few runs for one. Source: [Example Study](https://example.com/study), January 2026.
:::

````markdown
:::bars[Large batches took longer]
| Batch | Extra time | Low | High |
| --- | --- | --- | --- |
| Small | +20% | | |
| Medium | +77% | 60% | 96% |
| Large | +105% | 86% | 126% |

Estimates, with the 95% range as a line. Small batches had too few runs for one. Source: [Example Study](https://example.com/study), January 2026.
:::
````

A row with a label and no value starts a group. A label in bold brings its bar forward.

:::bars[How often the same note was followed]
| Where | Share of runs |
| --- | --- |
| Example Model Small | |
| **in `NOTES.md`** | 40.3% |
| in an inline comment | 6.9% |
| Example Model Large | |
| **in `NOTES.md`** | 40.3% |
| in an inline comment | 2.8% |

Share of runs with a detected influence, over 24 tasks.
:::

````markdown
:::bars[How often the same note was followed]
| Where | Share of runs |
| --- | --- |
| Example Model Small | |
| **in `NOTES.md`** | 40.3% |
| in an inline comment | 6.9% |
| Example Model Large | |
| **in `NOTES.md`** | 40.3% |
| in an inline comment | 2.8% |

Share of runs with a detected influence, over 24 tasks.
:::
````

A column named Kind gives each bar a color and the chart a legend. Press a name to see its bars alone. A column named Note stands under the label, and one named Detail opens in a card at the bar. All three can stand in any place, and you can use one without the others. Bold in the title colors the figure that it is about.

:::bars[Two of six queues hold **71%** of the open items]
| Queue | Open items | Kind | Note | Detail |
| --- | --- | --- | --- | --- |
| Reviews | 214 | People | 2.4 for each reviewer | Half of them have waited for more than a day. |
| Design questions | 141 | People | one person answers | Most ask for a decision, and not for a drawing. |
| Test runs | 62 | Machines | 8 at a time | A run takes 12 minutes and waits for 31. |
| Builds | 48 | Machines | | A build starts within a minute, except on Mondays. |
| Access requests | 21 | Outside | another team | Nobody here can speed them up. |
| Vendor tickets | 14 | Outside | | |

Counted on one Monday morning.
:::

````markdown
:::bars[Two of six queues hold **71%** of the open items]
| Queue | Open items | Kind | Note | Detail |
| --- | --- | --- | --- | --- |
| Reviews | 214 | People | 2.4 for each reviewer | Half of them have waited for more than a day. |
| Design questions | 141 | People | one person answers | Most ask for a decision, and not for a drawing. |
| Test runs | 62 | Machines | 8 at a time | A run takes 12 minutes and waits for 31. |
| Builds | 48 | Machines | | A build starts within a minute, except on Mondays. |
| Access requests | 21 | Outside | another team | Nobody here can speed them up. |
| Vendor tickets | 14 | Outside | | |

Counted on one Monday morning.
:::
````

## Split

The parts of one whole, up to four, with an optional note for each.

:::split[Where the delays came from]
| Cause | Share | Note |
| --- | --- | --- |
| Waiting in a queue | 57% | A limit on open items helps. |
| Doing the work | 31% | A faster machine can help. |
| Checking the result | 10% | |
| Not recorded | 2% | |

The shares are measured. The notes about what helps are mine.
:::

````markdown
:::split[Where the delays came from]
| Cause | Share | Note |
| --- | --- | --- |
| Waiting in a queue | 57% | A limit on open items helps. |
| Doing the work | 31% | A faster machine can help. |
| Checking the result | 10% | |
| Not recorded | 2% | |

The shares are measured. The notes about what helps are mine.
:::
````

A part in bold comes forward, and its note stands over the bar and points at it.

:::split[Only **10%** of the delay is worth a meeting]
| Cause | Share | Note |
| --- | --- | --- |
| Waiting in a queue | 57% | |
| **Unclear request** | 10% | One question at the start removes most of it. |
| Doing the work | 33% | |

The shares are measured. The note is mine.
:::

````markdown
:::split[Only **10%** of the delay is worth a meeting]
| Cause | Share | Note |
| --- | --- | --- |
| Waiting in a queue | 57% | |
| **Unclear request** | 10% | One question at the start removes most of it. |
| Doing the work | 33% | |

The shares are measured. The note is mine.
:::
````

## Funnel

How many are left after each step. The bars are to scale, and the share between two steps is worked out for you.

:::funnel[Few visits end in an order]
| Step | Count |
| --- | --- |
| Visits to the shop | 10,000 |
| Put something in the cart | 1,300 |
| Started to pay | 78 |
| Finished the order | 65 |

My arithmetic: I read the published percentages as shares of visits and scaled them to 10,000.
:::

````markdown
:::funnel[Few visits end in an order]
| Step | Count |
| --- | --- |
| Visits to the shop | 10,000 |
| Put something in the cart | 1,300 |
| Started to pay | 78 |
| Finished the order | 65 |

My arithmetic: I read the published percentages as shares of visits and scaled them to 10,000.
:::
````

## Cards

Two to four things side by side. Every item opens with a bold name. A last paragraph that is all bold is the point of the card.

:::cards[Similar delays, different fixes]
- **Queue**

  The item waits until a worker is free, so more open items mean more waiting.

  **Limit what is open**

- **Handover**

  The item waits for a person to pass it on.

  **Remove a step**

- **Rework**

  The item comes back after it was done.

  **Check at the start**

"Rework" is used as in the [Example Study](https://example.com/study).
:::

````markdown
:::cards[Similar delays, different fixes]
- **Queue**

  The item waits until a worker is free, so more open items mean more waiting.

  **Limit what is open**

- **Handover**

  The item waits for a person to pass it on.

  **Remove a step**

- **Rework**

  The item comes back after it was done.

  **Check at the start**

"Rework" is used as in the [Example Study](https://example.com/study).
:::
````

Cards also hold code, for before and after.

:::cards[The same comment, rewritten]
- **Before: an assignment**

  ```ts
  // TODO(bug/1234): remove this retry
  // when the gateway is fixed
  ```

- **After: a reason**

  ```ts
  // The gateway can drop the first request
  // after a cold start, so retry once.
  ```

The cost is that a reader no longer sees that a fix is planned.
:::

````markdown
:::cards[The same comment, rewritten]
- **Before: an assignment**

  ```ts
  // TODO(bug/1234): remove this retry
  // when the gateway is fixed
  ```

- **After: a reason**

  ```ts
  // The gateway can drop the first request
  // after a cold start, so retry once.
  ```

The cost is that a reader no longer sees that a fix is planned.
:::
````

## Compare

Two things, row by row. The first row becomes the large figures.

:::compare[Small or large batches]
| | Small | Large |
| --- | --- | --- |
| Median time to merge | 2.5 h | 21 h |
| Comments for each review | 3 | 11 |
| Good for | Changes that can ship alone | A move that cannot be split |

Example figures over one quarter.
:::

````markdown
:::compare[Small or large batches]
| | Small | Large |
| --- | --- | --- |
| Median time to merge | 2.5 h | 21 h |
| Comments for each review | 3 | 11 |
| Good for | Changes that can ship alone | A move that cannot be split |

Example figures over one quarter.
:::
````

## Trend

One value over time, in equal steps. A note marks what happened at one point.

:::trend[Reviews got 11 hours faster in eight weeks]
| Week | Hours | Note |
| --- | --- | --- |
| Week 1 | 26 h | |
| Week 2 | 27 h | |
| Week 3 | 24 h | A limit on open items |
| Week 4 | 21 h | |
| Week 5 | 19 h | |
| Week 6 | 19 h | |
| Week 7 | 16 h | |
| Week 8 | 15 h | |

Median time from the request to the first answer.
:::

````markdown
:::trend[Reviews got 11 hours faster in eight weeks]
| Week | Hours | Note |
| --- | --- | --- |
| Week 1 | 26 h | |
| Week 2 | 27 h | |
| Week 3 | 24 h | A limit on open items |
| Week 4 | 21 h | |
| Week 5 | 19 h | |
| Week 6 | 19 h | |
| Week 7 | 16 h | |
| Week 8 | 15 h | |

Median time from the request to the first answer.
:::
````

## Steps

A short procedure at a glance. Long steps with commands stay under normal headings.

:::steps[Four steps, in this order]
1. **Count what is open** Include items that wait for someone else.
2. **Set the limit a little lower** One or two below the count is enough to notice a change.
3. **Finish before starting** At the limit, help with an open item instead of taking a new one.
4. **Look again after two weeks**

My own reading of the sources. I have not measured these exact steps.
:::

````markdown
:::steps[Four steps, in this order]
1. **Count what is open** Include items that wait for someone else.
2. **Set the limit a little lower** One or two below the count is enough to notice a change.
3. **Finish before starting** At the limit, help with an open item instead of taking a new one.
4. **Look again after two weeks**

My own reading of the sources. I have not measured these exact steps.
:::
````

## One value for one block

Colors, sizes and limits come from the `config` folder. Values in `{}` after the title change them for that block only. `tone` takes one color, or a list with one for each item.

:::takeaways[In violet]{tone="violet"}
- One color for the whole block.
:::

````markdown
:::takeaways[In violet]{tone="violet"}
- One color for the whole block.
:::
````

:::stats[Smaller figures, all in one color]{tone="rose" name="1.25rem"}
- **12 of 14** teams kept the rule
- **3 days** less waiting
:::

````markdown
:::stats[Smaller figures, all in one color]{tone="rose" name="1.25rem"}
- **12 of 14** teams kept the rule
- **3 days** less waiting
:::
````

:::bars[Thinner bars]{bar="0.5rem" tone="violet"}
| Batch | Extra time |
| --- | --- |
| Small | +20% |
| Large | +105% |
:::

````markdown
:::bars[Thinner bars]{bar="0.5rem" tone="violet"}
| Batch | Extra time |
| --- | --- |
| Small | +20% |
| Large | +105% |
:::
````

:::split[Room for shares that add up to 96%]{tolerance=5 tone="violet rose"}
| Cause | Share |
| --- | --- |
| Waiting | 60% |
| Working | 36% |
:::

````markdown
:::split[Room for shares that add up to 96%]{tolerance=5 tone="violet rose"}
| Cause | Share |
| --- | --- |
| Waiting | 60% |
| Working | 36% |
:::
````

:::funnel[One digit is enough]{share-digits=1}
| Step | Count |
| --- | --- |
| Read the page | 900 |
| Wrote back | 77 |
:::

````markdown
:::funnel[One digit is enough]{share-digits=1}
| Step | Count |
| --- | --- |
| Read the page | 900 |
| Wrote back | 77 |
:::
````

:::cards[One below the other]{columns=1 tone="amber violet"}
- **Now** the item waits.
- **Later** it moves.
:::

````markdown
:::cards[One below the other]{columns=1 tone="amber violet"}
- **Now** the item waits.
- **Later** it moves.
:::
````

:::compare[Smaller figures, other colors]{tone="violet rose" figure="1.25rem"}
| | Now | Later |
| --- | --- | --- |
| Open items | 14 | 6 |
| Limit | None | Two for each person |
:::

````markdown
:::compare[Smaller figures, other colors]{tone="violet rose" figure="1.25rem"}
| | Now | Later |
| --- | --- | --- |
| Open items | 14 | 6 |
| Limit | None | Two for each person |
:::
````

:::trend[A flat line, without zero]{zero=false height="6rem"}
| Month | Share |
| --- | --- |
| May | 97.1% |
| June | 97.4% |
| July | 97.2% |
| August | 98.0% |
:::

````markdown
:::trend[A flat line, without zero]{zero=false height="6rem"}
| Month | Share |
| --- | --- |
| May | 97.1% |
| June | 97.4% |
| July | 97.2% |
| August | 98.0% |
:::
````

:::steps[Larger circles]{marker="2.5rem" tone="blue"}
1. **Count** what is open.
2. **Set** the limit.
:::

````markdown
:::steps[Larger circles]{marker="2.5rem" tone="blue"}
1. **Count** what is open.
2. **Set** the limit.
:::
````

See [the guide](https://github.com/isandrel/fuwari/blob/main/docs/visual-blocks.md) for every value, and for changing one post or the whole site.

## Tables and notes

A plain Markdown table and a note need no block around them, and take the same colors and corners. Columns of numbers line up on the right. A wide table scrolls on a phone while its first column stays.

| Team | Open items | Median wait | Rule in use | Next review |
| --- | --- | --- | --- | --- |
| Checkout | 14 | 2.5 h | Two for each person | January, with the whole group |
| Search | 6 | 1.1 h | None | After the holidays |
| Payments | 31 | 21 h | Finish before starting | February |

`:::table` gives a table a title, a caption or its own values, such as names that sort the rows:

:::table[Files in each folder]{sortable=true}
| Folder | Files | Size | Last change |
| --- | --- | --- | --- |
| Handover log | 38 | 2.4 MB | 2026-11-02 |
| Archive | 1,204 | 310 MB | 2025-06-30 |
| Queue notes | 9 | 0.1 MB | 2026-12-19 |

Press a column name to sort.
:::

````markdown
:::table[Files in each folder]{sortable=true}
| Folder | Files | Size | Last change |
| --- | --- | --- | --- |
| Handover log | 38 | 2.4 MB | 2026-11-02 |
| Archive | 1,204 | 310 MB | 2025-06-30 |
| Queue notes | 9 | 0.1 MB | 2026-12-19 |

Press a column name to sort.
:::
````

A long table that only some readers need folds under its title. The number is the count of its rows:

:::table[Every folder, one by one]{fold=true}
| Folder | Files | Size | Last change |
| --- | --- | --- | --- |
| Handover log | 38 | 2.4 MB | 2026-11-02 |
| Archive | 1,204 | 310 MB | 2025-06-30 |
| Queue notes | 9 | 0.1 MB | 2026-12-19 |
| Drafts | 57 | 4.8 MB | 2026-12-20 |
| Templates | 12 | 0.6 MB | 2026-08-14 |
:::

````markdown
:::table[Every folder, one by one]{fold=true}
| Folder | Files | Size | Last change |
| --- | --- | --- | --- |
| Handover log | 38 | 2.4 MB | 2026-11-02 |
:::
````

:::note
A note, from `:::note` or `> [!NOTE]`.
:::

:::tip[A tip with its own title]
Titles go in brackets, as with a block.
:::

:::important
Something the reader must know.
:::

:::warning
Something that may go wrong.
:::

:::caution{tone="violet"}
Something with a cost, here in another color: `:::caution{tone="violet"}`.
:::

::github{repo="isandrel/fuwari"}

## A sample of its own

A drawing that only one post needs is an HTML file in `src/embeds`, not a block. This one is `src/embeds/example.html`:

:::embed[A lamp with two states]{src="example.html"}
A made-up sample. It has no script and follows the light and dark mode.
:::

```markdown
:::embed[A lamp with two states]{src="example.html"}
A made-up sample. It has no script and follows the light and dark mode.
:::
```

## Sources

Link the words of the text to the source, as in any Markdown. `:::references` at the end of the post holds one list of links, each with the title of its source, and does the rest:

- Every link to a listed source gets a small number. A press on it, or a pointer that rests on it, shows the title and the site, with a way to the list.
- The list is closed until a reader opens it. It follows the order of the text, and an arrow leads back to each place. A source that the text does not link stands under "Further reading".

A link to one section of a listed page counts as well, such as [the method of the study](https://example.com/study#method). The list of this page is at its end.

````markdown
Most of the waiting came from [handovers](https://example.com/study).

:::references
- [Example Study: Where the Waiting Comes From](https://example.com/study)
- [Example Handbook](https://example.com/handbook)
:::
````

## Prompts to copy

A prompt or a checklist for the reader goes in a `prompt` fence with a title. Long lines wrap, also on a phone, and the copy button gives them back as they were written. What stands in `<angle brackets>` is marked as a part to fill in.

```prompt title="Prompt: what are we waiting for?"
Read the last ten items in <your review queue>. For each one, say in one line what it waits for: a person, a check, or a decision.

- Name the item and the day it was opened.
- Do not change or close anything.
- If you cannot tell, write "unknown" and what you would need to see.
```

````markdown
```prompt title="Prompt: what are we waiting for?"
Read the last ten items in <your review queue>. For each one, say in one line what it waits for: a person, a check, or a decision.
```
````

## Links between posts

A link to another post is written with its address, as in [the example of code blocks](/posts/expressive-code/). A pointer or the Tab key shows its title, description and date. A link to a section of the same post is written with `#`, as in [Tables and notes](#tables-and-notes). A post, a draft or a section that is not there stops the build.

## Flows and small edits

Two needs are covered without a new block. A `mermaid` fence draws a flow with branches or a loop. Draw it from top to bottom (`TB`), so it fits a phone. It is drawn again when the screen turns, and a wide one can be zoomed.

```mermaid
flowchart TB
    accTitle: How an item moves through the queue
    accDescr: An item is planned, worked on and checked. A failed check sends it back to the work. A reviewer accepts it or sends it back.
    Plan[Write down what done means] --> Work[Do the work]
    Work --> Check[Run the checks]
    Check -- fail --> Work
    Check -- pass --> Review{Does the reviewer accept it?}
    Review -- no --> Work
    Review -- yes --> Done[Done]
```

For a small edit inside one piece of code, mark the lines with `del` and `ins`, as in [Expressive Code Example](/posts/expressive-code/).

:::references
- [Example Survey: Fourteen Teams and One Short Rule](https://example.com/survey)
- [Example Handbook](https://example.com/handbook), a source that the text does not link
- [Example Study: Where the Waiting Comes From](https://example.com/study)
- [Visual blocks](https://github.com/isandrel/fuwari/blob/main/docs/visual-blocks.md), the guide of this repository
:::
