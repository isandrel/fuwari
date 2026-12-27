---
title: "Change the Answer, Not the Buttons"
published: 2026-12-27
description: "What makes ChatGPT's interface work, how it is built, and where it goes wrong, with mock-ups to try. For anyone building an AI product."
image: ""
tags: [GenAI, AI, Generative UI, UX]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- If you build an AI product, let the answer change its shape, and keep the controls where people left them.
- ChatGPT's answers change shape and still look alike, because most design choices are made in the components and not by the model.
- Its new phone app moved **New chat** into a menu. In one poll on the new design, 70% said they hate it and switched back.
:::

This is based on what OpenAI and others have published. The mock-ups are my own
drawings with made-up content, not screenshots.

## What I would copy

:::steps[Five rules for an AI product]
1. **Make every component look right with nothing set** The model then has fewer choices to get wrong.
2. **Say the answer first, then draw it** A reader who stops after one sentence still has the answer.
3. **Let people use the part that has arrived** What they ticked or moved must survive the rest of the answer.
4. **Keep each value in one place** Everything that shows it reads it from there.
5. **Leave the everyday controls alone** An answer can surprise people. A button should not.

Rules 1 and 3 are design goals that [OpenAI describes](https://openai.com/index/how-we-built-intelligent-ui/). The other three are my conclusions.
:::

### Two prompts to start with

The first one checks an interface that you already have. Give it to a coding
agent in your repository, or to a chat with a few screenshots.

```text title="Review my AI interface"
Review the AI interface in the attached screenshots or code.

Check five points:
1. Defaults: every component looks right with no options set, alone and beside the others.
2. Order: an answer starts with its conclusion. Charts, cards and lists come after it.
3. Streaming: people can use the part that has arrived, and nothing resets or jumps when the rest comes.
4. One source: a value that shows in several places is read from one place.
5. Controls: everyday actions, such as starting a new chat, are visible, take one tap and stay where they are.

For each problem, give the place, what you saw, whom it hurts and the smallest fix. Mark what you infer. If a point cannot be checked from what you have, write "not checked" and say what you need.

Return one table, ranked by how many people meet the problem and how badly it stops them. Do not praise the interface and do not suggest a redesign.
```

The second one goes into the system prompt of your own product. Change the
shapes to those that your app can draw.

```text title="Let the answer take the right shape"
Choose the shape of each answer by the question:
- One fact: one sentence.
- Two to four things compared: your pick in one sentence, then one table with a column for each thing.
- Something that changes over time: the finding in one sentence, then a table with a row for each point in time.
- Things to do in order: one sentence with the result, then a numbered list.
- Anything else: short paragraphs.

Start with the answer. Use one shape in each answer. Write each number once, and refer to it when another line needs it. If a value is unknown, write "unknown" instead of filling the gap.
```

## The answer takes the shape of the question

ChatGPT used to have cards that designers drew in advance. Its weather card held
one place. For two places it could show the card twice, but not
[side by side](https://openai.com/index/how-we-built-intelligent-ui/). Now the
model puts an answer together from small parts. OpenAI calls this Intelligent UI.

:::embed[The same question, answered in two shapes]{src="chatgpt-interface/side-by-side.html"}
A mock-up with made-up walks. On the left you carry the numbers from one card to the other yourself. On the right you read across.
:::

The parts are few, and they repeat from one answer to the next:

:::embed[Six shapes an answer can take]{src="chatgpt-interface/shapes.html"}
My simplified sketches of shapes that appear in OpenAI's [launch post](https://openai.com/index/gpt-6-for-everyone/) and [engineering post](https://openai.com/index/how-we-built-intelligent-ui/).
:::

Do people want this? In one study by Google, they did:

:::bars[How often raters preferred a generated interface]
| Compared with | Share of prompts |
| --- | --- |
| Plain text | 97.0% |
| The top website from a search | 90% |
| Text formatted in Markdown | 82.8% |
| A page made by a human expert | 35.3% |

Source: [Google Research](https://arxiv.org/abs/2604.09577), February 2026. It tested Google's own system, not ChatGPT. A page often took a minute or two to generate, and the raters did not count the wait.
:::

So a generated interface can beat text by a wide margin and still lose to a page
that a person designed. Waiting is the other weak point, and it explains much of
how ChatGPT is built.

## The defaults do the design work

A model that writes ordinary HTML chooses every margin, color and font size
again in each answer. OpenAI found that route slow, and it did not feel native
on a phone. Its own components bring those choices with them.

:::cards[Who decides how it looks?]{columns=2}
- **The model decides**

  ```html
  <div style="padding: 12px;
    border: 1px solid #ddd;
    border-radius: 16px">
    <p style="color: #777">
      Lake loop</p>
    <p style="font-size: 36px">
      6 km</p>
  </div>
  ```

  **Many chances to be wrong**

- **The component decides**

  ```jsx
  <box border>
    <caption>Lake loop</caption>
    <title>6 km</title>
  </box>
  ```

  **Less to write, less to get wrong**

My own example. The second one follows the markup that [OpenUI](https://www.openui.com/blog/how-chatgpt-intelligent-ui-works) found in ChatGPT on the web. OpenUI's maker sells tools for generated interfaces.
:::

OpenAI gives the reason in one sentence:

> The more layout, styling, and behavior each component supplies by default, the
> fewer decisions the model has to get right on that single pass and fewer
> tokens it has to spend on the details.

Companies that build plugins for ChatGPT get similar limits. These are from
[OpenAI's guidelines](https://developers.openai.com/plugins/concepts/ui-guidelines):

| Rule for a card in the chat | What I think it protects |
| --- | --- |
| Two actions at most | One clear next step |
| No tabs and no deeper pages | The chat stays the only place to navigate |
| No scrolling inside the card | A swipe always moves the chat |
| The system's font, in few sizes | Cards from different companies look related |

## A half-written answer is already usable

The model writes an answer from top to bottom. An interface that waited for the
end would leave you with an empty screen. OpenAI closes the open tags on the way,
so that each unfinished piece can already be drawn.

:::embed[An answer that you can use before it ends]{src="chatgpt-interface/streaming.html"}
A mock-up. Tick **Water**, then move to **All of it**. The tick stays, and nothing jumps.
:::

```mermaid
flowchart TB
    accTitle: How an answer becomes an interface
    accDescr: The model writes the answer as text and tags. The server closes what is still open and turns it into code. The code runs in a sandbox on the device, which keeps what the person changed. On phones, native views show the result. A tap goes back to the sandbox.
    Model[The model writes text and tags] --> Server[The server closes open tags and compiles]
    Server --> Sandbox[(A sandbox on the device runs it and keeps your changes)]
    Sandbox --> Views[Native views show it on a phone]
    Views -- a tap or a drag --> Sandbox
```

This is my summary of
[OpenAI's description](https://openai.com/index/how-we-built-intelligent-ui/). The
loop at the bottom matters most. A tap goes back to the sandbox, so the answer can
react without new text from the model. On the web, OpenUI
[found](https://www.openui.com/blog/how-chatgpt-intelligent-ui-works) that moving
a slider or ticking a box calls no model.

## Where it goes wrong

### The controls moved

In December, a new version of the phone app took the **New chat** button from the
top of the screen and put it in the menu with three dots.

:::embed[Starting a new chat]{src="chatgpt-interface/new-chat.html"}
A mock-up, not the real screens. The numbers count the taps. In the new app, a double tap on **Home** starts a new chat too, but nothing on the screen says so.
:::

:::bars[What readers said about the new design]
| Answer | Share |
| --- | --- |
| **I hate it, and I switched back** | 70% |
| I like it | 10% |
| It is okay | 10% |
| I do not use ChatGPT | 8% |
| I have not got it yet | 3% |

A poll by [Android Authority](https://www.androidauthority.com/chatgpt-mobile-redesign-user-complaints-3743460/), read on December 27, 2026. It asks about the whole design, not only the button. Readers chose to vote, so annoyed users may be overrepresented. The answers are shortened, and rounding takes them to 101%.
:::

OpenAI said it removed the button to make the app simpler. The screen is simpler.
The task is not: it now takes one more tap, and you have to know where to look.
The article also mentions users who like the cleaner look.

An answer is new every time, so people read it. A button they press many times a
day is a habit. Moving it costs every user something, even when the new place is
sensible.

### The parts can disagree

One of OpenAI's own
[launch examples](https://openai.com/index/gpt-6-for-everyone/) plans a roast. The
counter at the top starts at 5 people and 2.0 kg of lamb. The schedule below it
still describes 2.4 kg for six. Each part is right alone, and together they
confuse the cook.

:::embed[Two parts, one number]{src="chatgpt-interface/one-number.html"}
A mock-up with a made-up recipe. Change the number of guests. With six, both versions look right, so a quick test would miss the mistake.
:::

It can be worse than a roast. In [OpenUI's test](https://www.openui.com/blog/how-chatgpt-intelligent-ui-works),
switching what a chart showed turned a revenue figure from $6,930 into $256,410.

### Three smaller problems

:::cards[Not everyone gains from a richer answer]{columns=3}
- **It gets long**

  On a phone, one reader found that you have to [scroll far down](https://news.ycombinator.com/item?id=50002069) to reach the content.

- **It can lock people out**

  A blind iPhone user [reports](https://community.openai.com/t/accessibility-and-voice-over-for-visual-impaired-users/1426464) that the latest update works badly with VoiceOver, the screen reader. This is one report, not a test.

- **It is hard to turn off**

  The setting **Simple** [reduces](https://help.openai.com/en/articles/20001598-intelligent-ui-in-chatgpt) visual answers, but some may still appear.
:::

## What would change my mind

I found no published numbers on whether people understand these answers better or
finish sooner. If a test showed that they do not, I would go back to plain text
with a few good tables.

I would also take back the point about buttons if the complaints fade and people
start as many new chats as before. Then it was only the shock of a change.

## References

### From OpenAI

- [How we built Intelligent UI in ChatGPT](https://openai.com/index/how-we-built-intelligent-ui/)
- [GPT-6 and Intelligent UI for everyone](https://openai.com/index/gpt-6-for-everyone/)
- [Intelligent UI in ChatGPT](https://help.openai.com/en/articles/20001598-intelligent-ui-in-chatgpt)
- [UI guidelines](https://developers.openai.com/plugins/concepts/ui-guidelines)

### Research and reactions

- [Generative UI: LLMs are Effective UI Generators](https://arxiv.org/abs/2604.09577)
- [How ChatGPT Intelligent UI works](https://www.openui.com/blog/how-chatgpt-intelligent-ui-works)
- [ChatGPT's new mobile UI draws complaints over navigation, customization, and more](https://www.androidauthority.com/chatgpt-mobile-redesign-user-complaints-3743460/)
- [Accessibility and Voice over for visual impaired users](https://community.openai.com/t/accessibility-and-voice-over-for-visual-impaired-users/1426464)
