---
title: "Grok Bot's Marketplace: What I'd Install, and What I'd Leave Alone"
published: 2026-12-27
description: "The catalog lists 711 plugins and 97 ready-made Bots. I would start with two plugins, and read a Bot's listing closely before adding it."
image: ""
tags: [AI Agents, Automation, Development Workflow]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- I would start with two plugins for apps you already use: one where work arrives, such as Gmail, and one where results are kept, such as Notion.
- Three of the ready-made Bots deserve a closer look. I would read the rest as examples.
- A Bot may read a connected app while you are away, so choose a plugin by what it can see, not only by what it can do.
:::

I have not installed or tested any of these. My picks rest on the listings, the
documentation and other people's reports, as I found them on December 27, 2026.
Where I found no hands-on report, I say so.

## Two catalogs under one name

Grok Bot is an agent that keeps working in the cloud while your laptop is closed.
Its [Marketplace](https://grok.com/marketplace) on the web holds two different
things. Inside the app, the plugin list has been called [Connect
apps](https://www.grokbotwiki.com/guides/grok-bot-whats-new) since October 2.

:::compare[Plugins give access, ready-made Bots give instructions]
| | Plugins | Ready-made Bots |
| --- | --- | --- |
| Listed | 711 | 97 |
| What you get | A connection to an app, often with skills for using it | A copy of someone's instructions, skills and routines |
| Who checks it | [Reviewed by hand](https://docs.grok.com/build/agents-window/plugins) before listing and at each update | Third-party Bots are [not verified or endorsed](https://spacexsi.com/legal/bot-sharing-terms) |
| What it reaches | The account you sign in with | The [plugins](https://docs.grok.com/grok-bot/computer-and-apps) and [shared computer](https://docs.grok.com/grok-bot/approvals-security-and-privacy) that all your Bots use |

The [plugin count](https://grok.com/marketplace/plugins) also covers Grok Build, the coding tool. The Grok Bot team made 58 of the 97 Bots.
:::

## The plugins I would install

:::bars[Slack and Notion are in about half of the ready-made Bots]
| Plugin | Bots that use it |
| --- | --- |
| [Slack](https://grok.com/marketplace/connector/slack) | 54 |
| [Notion](https://grok.com/marketplace/connector/notion) | 44 |
| [Gmail](https://grok.com/marketplace/connector/gmail) | 35 |
| [Linear](https://grok.com/marketplace/connector/linear) | 28 |
| [Google Calendar](https://grok.com/marketplace/connector/google-calendar) | 19 |
| [Figma](https://grok.com/marketplace/connector/figma) | 17 |

Out of 97 Bots, from each plugin's own page, in copies from December 22 to 27, 2026. I checked these six and GitHub, not all 711. The numbers show what the authors of the Bots chose. The pages show no install counts.
:::

:::cards[Four plugins, and who they suit]
- **Gmail**

  It sorts mail and prepares drafts. [One reviewer](https://aliakbarfakhri.com/grok-bot-review/) uses it that way and does not let it send. [Another](https://www.wrightmode.com/blog/grok-bot-setup-guide) has it sort mail twice every weekday.

  **If your work arrives by mail**

- **Notion**

  It keeps results outside the chat. [Jerad Hill](https://jeradhill.com/stopped-taking-notes-in-meetings/) has promises made in meetings filed there as tasks with due dates.

  **If you already keep tasks or notes there**

- **Slack**

  It searches channels and writes messages. They [go out under your name](https://www.wrightmode.com/blog/grok-bot-setup-guide), so I would make it ask before each one.

  **If your team already works in Slack**

- **Granola**

  Hill's Bot looks here for new meetings a couple of times a day. Hill had used Granola for about two months at that point.

  **Only if it already records your meetings**

Each one needs an account with that service. Hill's links to Granola are affiliate links, and the post says that no tool sponsored it.
:::

I would begin with Gmail and Notion, or with Linear in place of Notion for a
software team. Two are enough at first, because a connected app is [available to
every Bot you run](https://docs.grok.com/grok-bot/computer-and-apps).

A plugin is also a better start than letting the Bot click through a website.
[One user](https://forum.cursor.com/t/best-practices-for-using-grok-bot-more-token-efficiently/175188)
says that it takes less of the weekly allowance for the same action, though
without giving measurements.

## The ready-made Bots I would look at

:::cards[Three to read first]
- **[dr eggbot](https://grok.com/marketplace/bots/dr-eggbot-v2)**

  Asks what you prefer, then builds a new Bot. [One user](https://www.clearmud.ai/blog/i-installed-3-different-grok-bot-templates-from-strangers) let it check 31 Bots, got 16 flags, and kept it. It lists two checks that run on a schedule.

  **If you plan to run several Bots**

- **[Email Inbox Manager](https://grok.com/marketplace/bots/email-inbox-manager)**

  Sorts mail and drafts replies. It says that it never deletes and sends only after a yes. Its three scheduled jobs are off at first.

  **If your inbox is full. I found no hands-on report**

- **[Startup QA Bot](https://grok.com/marketplace/bots/startup-qa-bot)**

  Walks through your product on weekdays with its own test account. It only reads GitHub and Linear, and the daily run is off at first.

  **If you run a small product. I found no hands-on report**

Apart from the user's report, this is what the listings promise. It is not a test result.
:::

What I like about the last two is that they say what they will never do. That
gives you something to check.

:::warning[Check that the skills arrived]
From August to October, [several users
reported](https://forum.cursor.com/t/grok-bot-templates-preview-shows-skills-but-the-export-ships-skills-skills-are-never-delivered/169911)
that skills shown in a Bot's preview were missing after they added it. That
included dr eggbot. The last report I found is from October 21, 2026, and I found
no confirmation of a fix. Compare the skills with the preview before you rely on
the Bot.
:::

## What I would leave alone

| Item | Why | When I would reconsider |
| --- | --- | --- |
| **Anything that can pay or trade** | A wrong draft can be deleted. A payment often cannot be taken back. | After weeks of clean runs, and with approval for every payment |
| **[Researchy](https://grok.com/marketplace/bots/researchy)** | The research command in its listing uses `--always-approve`. That flag [approves tool calls by itself](https://docs.grok.com/build/features/permissions), except where a deny rule or a hook stops them. | Once you have read the command and set your own deny rules |
| **GitHub, for serious Git work** | The built-in connector can't rebase, force-push or delete a branch, [a user wrote](https://forum.cursor.com/t/grok-bot-github-connector-has-no-rebase-reset-force-push-or-branch-delete-and-theres-no-secure-way-to-store-auth-tokens-instead/178231) in November. | For creating branches and pushing small files |
| **X and Ahrefs, just to try them** | X needs [paid API credits](https://docs.grok.com/grok-bot/computer-and-apps). Ahrefs [doesn't work with a free account](https://forum.cursor.com/t/grokbot-ahref-connector-rate-limited/173206). | If you already pay for them |

## What a plugin can read while you are away

:::stats[Two Bots, five days, nobody asking]
- **31 reads** were attempted while nobody was talking to the Bots
- **5 apps** were involved: Google Calendar, Gmail, Slack, GitHub and Notion
- **0 of them** reached the data, because a security gateway held them all

[NewCore](https://newcore.com/blog/grok-bot-unattended-agent-access), November 17, 2026. NewCore makes the gateway that was used.
:::

NewCore says that Grok Bot's support described these as built-in check-ins. Team
admins can now turn them off with a setting called Proactive messages, which is
on by default. I found no such switch documented for a single user.

[A commenter on Hacker News](https://news.ycombinator.com/item?id=50532423) calls
the report an ad for a security product. The same comment blames calls made on a
schedule, not a decision by the model. I think both can be true, and neither
changes my advice: connect only what you would let the Bot read at any hour.

## How I would add the first one

:::steps[Four steps before any routine]
1. **Add one plugin and sign in** "Added" only means that it is installed.
2. **Ask something you can check** For example, the subjects of your last five messages.
3. **Limit its tools** Set sending, deleting and sharing to "Needs approval" or "Blocked".
4. **Remove what you did not use** After a week, uninstall it and revoke its access in the service too.

Each tool has had its own setting [since November 18](https://grok.com/product/bot/changelog). The last step follows [the documentation](https://docs.grok.com/grok-bot/approvals-security-and-privacy).
:::

After that, the harder question is when an automatic job is finished and when it
should call you. I wrote about that in [What Grok Bot's Best Practices Get Right,
and the Rule I'd Add](/posts/grok-bot-best-practices/).

## What would change my mind

Install counts and user ratings would. I found neither in the catalog, so a
plugin that thousands rely on looks the same as one that nobody uses. I would
also look at more of the Bots if each listing showed a real run.

## References

### Catalog and documentation

- [Bot Marketplace](https://grok.com/marketplace) and [Plugin Marketplace](https://grok.com/marketplace/plugins)
- [Use the computer and apps](https://docs.grok.com/grok-bot/computer-and-apps)
- [Approvals, security, and privacy](https://docs.grok.com/grok-bot/approvals-security-and-privacy)
- [Plugins](https://docs.grok.com/build/agents-window/plugins), Grok Build
- [Permissions](https://docs.grok.com/build/features/permissions), Grok Build
- [Grok Bot changelog](https://grok.com/product/bot/changelog)
- [Third-party bot terms](https://spacexsi.com/legal/bot-sharing-terms), effective August 22, 2026
- [What's new in Grok Bot 1.11](https://www.grokbotwiki.com/guides/grok-bot-whats-new), an unofficial guide

### Hands-on reports

- [Grok Bot Review: xAI's Always-On AI Agents Tested for 7 Days](https://aliakbarfakhri.com/grok-bot-review/)
- [Grok Bot setup: connectors list, bot teams and routines](https://www.wrightmode.com/blog/grok-bot-setup-guide)
- [I Stopped Taking Notes in Meetings. Granola and Grok Bot Do It Now](https://jeradhill.com/stopped-taking-notes-in-meetings/)
- [How to Install Grok Bot Templates: 3 Shared Templates Tested Live](https://www.clearmud.ai/blog/i-installed-3-different-grok-bot-templates-from-strangers)

### Problems and security

- [Grok Bot Made 31 Unattended Data Requests](https://newcore.com/blog/grok-bot-unattended-agent-access), NewCore
- [Grok Bot templates: preview shows skills, but they are never delivered](https://forum.cursor.com/t/grok-bot-templates-preview-shows-skills-but-the-export-ships-skills-skills-are-never-delivered/169911)
- [Grok Bot: GitHub connector has no rebase, reset, force-push or branch delete](https://forum.cursor.com/t/grok-bot-github-connector-has-no-rebase-reset-force-push-or-branch-delete-and-theres-no-secure-way-to-store-auth-tokens-instead/178231)
- [GrokBot - Ahref connector rate-limited](https://forum.cursor.com/t/grokbot-ahref-connector-rate-limited/173206)
- [Best practices for using Grok Bot more token-efficiently?](https://forum.cursor.com/t/best-practices-for-using-grok-bot-more-token-efficiently/175188)
