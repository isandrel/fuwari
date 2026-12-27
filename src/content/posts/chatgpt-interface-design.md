---
title: "How ChatGPT's Interface Is Designed"
published: 2026-12-27
description: "Which views ChatGPT uses, when each one appears, how it is laid out, and what you can borrow for your own product. With sketches and mock-ups."
image: ""
tags: [GenAI, AI, Generative UI, UX]
category: "Development"
draft: false
lang: "en"
---

:::takeaways[In short]
- ChatGPT picks a view that fits the question: text, a ready-made card, or a layout that the model puts together for that one answer.
- The views look related because they share a few habits: the answer comes first, one number is large, lines are faint, and color has a meaning.
- You can use most of these habits without any AI. They are listed [further down](#what-you-can-borrow), with two prompts to copy.
:::

This post is based on what OpenAI has published and on a few outside articles. The
sketches are my own simplified drawings, not screenshots.

## Everyday views

Text is still one of the choices. When a simple text answer is the most useful one,
[ChatGPT can give you that](https://openai.com/index/gpt-6-for-everyone/). Some
questions come up so often that they have a ready-made card, such as the weather.

:::embed[Six everyday views, and when they appear]{src="chatgpt-interface-design/everyday-views.html"}
OpenAI names the stock card but does not show it in that article, so its layout here is my guess.
:::

- **Text:** the answer comes in the first sentence, and short sections follow.
- **Table:** it has horizontal lines only, a bold first column, and numbers on the right.
- **Source pills:** a small icon and a short name stand right after the claim. The [full list](https://aiuxplayground.com/teardowns/chatgpt/citations) opens from under the answer.
- **Weather card:** it has one large temperature, a row of days, and a line below them.

## Views built for the question

A ready-made card fits one kind of question. The weather card
[holds one place](https://openai.com/index/how-we-built-intelligent-ui/), so two places meant two cards. Since October, the model can
build a view for the question instead. OpenAI calls this Intelligent UI.

:::embed[The same question in two views]{src="chatgpt-interface-design/side-by-side.html"}
A mock-up with made-up walks. With two cards you carry the numbers from one to the other yourself. In one table you read across.
:::

In OpenAI's examples, the same shapes come back again and again:

:::embed[Nine shapes, and when they appear]{src="chatgpt-interface-design/built-views.html"}
My sketches of shapes in OpenAI's [launch post](https://openai.com/index/gpt-6-for-everyone/) and [engineering post](https://openai.com/index/how-we-built-intelligent-ui/).
:::

- **Paired cards:** both cards have the same rows, so the eye moves straight across.
- **Chart:** the finding stands above it in words, and a ring marks the chosen point.
- **Labelled drawing:** names and sizes sit on the thing itself, so it needs no legend.
- **Stepper:** the number stands between minus and plus, and the amounts below follow it.
- **Checklist:** each step has a small time, the action in bold, and one line of detail.

## Apps and long reports

Other companies can show their own cards in a chat. OpenAI's
[guidelines](https://developers.openai.com/plugins/concepts/ui-guidelines) keep these cards small: two buttons at most, no tabs, and no
scrolling inside the card. Bigger things get more room.

:::embed[Four places outside a normal answer]{src="chatgpt-interface-design/other-spaces.html"}
The report viewer follows a [description by MacRumors](https://www.macrumors.com/2026/02/11/chatgpt-deep-research-mode-document-viewer/): contents on the left, sources on the right.
:::

- **Card in the chat:** ChatGPT puts the name and icon of the app above it.
- **Row of cards:** every card has a picture and at most one button.
- **Full screen:** the message box stays, so you can go on asking.

## While the answer is still arriving

The model writes from top to bottom, and the view grows with it. You can already use
the first part while the rest is on its way, and ChatGPT
[keeps what you changed](https://openai.com/index/how-we-built-intelligent-ui/).

:::embed[An answer you can use before it is complete]{src="chatgpt-interface-design/streaming.html"}
A mock-up. Tick **Water**, then press **All**. The tick stays, and nothing jumps.
:::

## What stays in place

The answer can look different every time. The message box around it does not change.

:::embed[Only the answer changes]{src="chatgpt-interface-design/fixed-frame.html"}
A mock-up. Switch between the three answers and watch the message box.
:::

The rest of the app does change now and then. A new design for phones began to roll
out in November. It has a bar at the bottom with
[Home, More, and the tools that you pin](https://help.openai.com/en/articles/20001723-using-the-new-experience-in-the-chatgpt-mobile-app). The **New chat** button
[moved](https://www.androidauthority.com/chatgpt-mobile-redesign-user-complaints-3743460/) from the top of the screen into the menu with three dots.

## Sizes, lines, and color

:::embed[What makes a card easy to scan]{src="chatgpt-interface-design/anatomy.html"}
A mock-up in real pixels, with 8 px between the cards.
:::

| Detail | In ChatGPT |
| --- | --- |
| Normal text | 16 px, with 24 px from line to line |
| Small text | 14 px and 12 px |
| Weight | Mostly normal and semibold |
| Space | Steps of 4 px |
| Corners | 8 px on buttons, 12 px on menus, 16 to 20 px on cards, 24 px on the message box |
| Font | The one that comes with the device |
| Accent color | On data, links, and what is chosen |

These values come from [OpenAI's component library for apps](https://github.com/openai/apps-sdk-ui), its
[guidelines](https://developers.openai.com/plugins/concepts/ui-guidelines), and the pictures in its [engineering post](https://openai.com/index/how-we-built-intelligent-ui/). The main app may
differ a little.

## Why the views look related

A model could write ordinary HTML and choose every margin and font size again in each
answer. OpenAI found that this
[takes the model longer](https://openai.com/index/how-we-built-intelligent-ui/). Its own components bring those choices with them, so
the model has fewer things to decide.

:::cards[The same card, written in two ways]{columns=2}
- **Ordinary HTML**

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

  **Every size is a new choice**

- **Ready components**

  ```jsx
  <box border>
    <caption>Lake loop</caption>
    <title>6 km</title>
  </box>
  ```

  **Only the content is new**

My own example. The second one follows the markup that [OpenUI](https://www.openui.com/blog/how-chatgpt-intelligent-ui-works) found in ChatGPT on the web. The company behind OpenUI sells tools for generated interfaces.
:::

## What you can borrow

:::steps[Five habits that work in other products too]
1. **Match the view to the question** A comparison needs the same rows side by side. A change over time needs a line.
2. **Say the answer first** One sentence comes before the picture.
3. **Make one thing large** In the card above, the number is three times the size of its label.
4. **Keep the rest quiet** Try space or a faint line before a box, and save color for data, links, and what is chosen.
5. **Leave some things alone** Keep what people ticked or typed, and keep the controls they use every day in one place.

These are my conclusions from the examples above. A tool for experts who compare many numbers at once may need more than one large thing.
:::

### Two prompts to copy

The first one compares a screen of your own with these habits.

```prompt title="Prompt: compare my screen with these habits"
Compare one screen of <your product> with five design habits. Use the attached screenshot or code.

1. View: its shape fits the question that people bring to it, such as a table for a comparison or a line for a change over time.
2. Order: the answer or the main result comes first, in words.
3. Size: one thing is clearly larger than the rest, and labels are small.
4. Quiet: space or a faint line separates things before a box does. Color marks only data, links and what is chosen.
5. Stability: what people ticked or typed stays when the content changes, and everyday controls keep their place.

For each habit, write "follows", "differs" or "not checked", and name the place that shows it. Judge only what you can see. If something cannot be seen, say what you would need.

For each "differs", give the smallest change, and one reason to leave it as it is. Return one table with one row for each habit, then the one change that you would make first. If nothing differs, say so and suggest no change.
```

The second one goes into the system prompt of a chat product. Change the shapes to
those that your app can draw.

```prompt title="Prompt: let the answer take the right shape"
Choose the shape of each answer by the question:
- One fact: one sentence.
- Two to four things compared: your pick in one sentence, then one table with a column for each thing.
- Something that changes over time: the finding in one sentence, then a table with a row for each point in time.
- Things to do in order: one sentence with the result, then a numbered list.
- Anything else: short paragraphs.

Start with the answer. Use one shape in each answer. Write each number once, and refer to it when another line needs it. If a value is unknown, write "unknown" instead of filling the gap.
```

## What this leaves out

OpenAI chose the examples that it published, so this shows how the design is meant to
work, and not how every answer turns out. I found little about tablets. The app
changes often, and the details here are from December 27, 2026.

:::references
- [How we built Intelligent UI in ChatGPT](https://openai.com/index/how-we-built-intelligent-ui/)
- [GPT-6 and Intelligent UI for everyone](https://openai.com/index/gpt-6-for-everyone/)
- [UI guidelines](https://developers.openai.com/plugins/concepts/ui-guidelines)
- [Using the new experience in the ChatGPT mobile app](https://help.openai.com/en/articles/20001723-using-the-new-experience-in-the-chatgpt-mobile-app)
- [openai/apps-sdk-ui](https://github.com/openai/apps-sdk-ui)
- [How ChatGPT Intelligent UI works](https://www.openui.com/blog/how-chatgpt-intelligent-ui-works)
- [ChatGPT Citations UX: Inline Chips, Popovers & Sources](https://aiuxplayground.com/teardowns/chatgpt/citations)
- [ChatGPT's Deep Research Mode Gets a Fullscreen Document Viewer](https://www.macrumors.com/2026/02/11/chatgpt-deep-research-mode-document-viewer/)
- [ChatGPT's new mobile UI draws complaints over navigation, customization, and more](https://www.androidauthority.com/chatgpt-mobile-redesign-user-complaints-3743460/)
:::
