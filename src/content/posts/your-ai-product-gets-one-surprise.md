---
title: "Your AI Product Gets One Surprise"
published: 2026-12-27
description: "Once an answer can look like anything, the buttons around it must never move. What I think ChatGPT got right and wrong, in mock-ups you can try."
image: ""
tags: [GenAI, AI, Generative UI, UX]
category: "Development"
kind: idea
draft: false
lang: "en"
---

:::claim
Once an answer can look like anything, nothing around it may move.
:::

People can take one surprise on a screen, and an AI product should spend it on the
answer.

ChatGPT spent it well at first. In October, its answers
[began to take any shape](https://openai.com/index/gpt-6-for-everyone/). Then came a
new design for its phone app, which began to roll out in November. It
[took the **New chat** button off the screen](https://www.androidauthority.com/chatgpt-mobile-redesign-user-complaints-3743460/)
and put it in a menu. I think it simplified the one part that should have stayed
boring.

:::embed[Find New chat three times]{src="one-surprise/find-new-chat.html"}
A mock-up. Go through the three answers and look for **New chat** each time. The first phone is the extreme case, not ChatGPT. The second is what I propose.
:::

On the first phone you search every time. On the second you search once.

If you only came for the prompts, they are [at the end](#two-prompts-to-copy).

## The answer is where a surprise pays

A new shape is worth the effort of reading it when it fits the question better
than the old one.

:::embed[One question, two shapes]{src="one-surprise/side-by-side.html"}
A mock-up with made-up walks. With two cards you carry the numbers from one to the other yourself. In one table you read across.
:::

ChatGPT's old weather card had this problem. It held one place, so two places
meant [two cards](https://openai.com/index/how-we-built-intelligent-ui/), one after
the other. This is a good place to change something.

## A button is not part of the answer

You read an answer because it is new. You do not read a button that you press
every day. You press it from memory. When it moves, you have to look for it
again.

:::embed[What one hidden button costs]{src="one-surprise/new-chat.html"}
A mock-up, not the real screens. The total is my arithmetic: one more tap for each new chat through the menu, 365 days a year.
:::

The taps are the small cost. The large one is that people must now know that the
menu holds the button.

There are shortcuts, such as a double tap on the Home tab. OpenAI's Justin Bleuel
showed three, and he
[called them "less obvious"](https://www.androidauthority.com/chatgpt-mobile-redesign-user-complaints-3743460/)
himself. A shortcut that nobody can see has the same problem as the menu: you have
to know it first.

### The best objection

:::cards{columns=1}
- **A redesign usually annoys people at first, and then they get used to it**

  In [a reader poll by Android Authority](https://www.androidauthority.com/chatgpt-mobile-redesign-user-complaints-3743460/) on this one, 70% said they hate it and switched back, but I would guess that annoyed readers are more likely to vote. OpenAI removed the button to make the app simpler, and some users like the cleaner look. By spring, the anger may be gone.

  That is fair, and I still disagree. [Lell Blog](https://lell.blog/posts/chatgpt-hid-new-chat/) has argued that the new app is tidier, not simpler. My reason is a different one. In an app that always looks the same, hiding a button can work, because people learn its new place once. Here, the rest of the screen has just stopped looking the same. The few buttons that stay put are now all that people can know by heart.

  OpenAI may not be sure either. The article by Android Authority says Bleuel hinted that the button may come back.
:::

## Two things inside the answer must stay put too

The shape of an answer may surprise people. What they did, and what a number says,
may not.

### What people did

:::embed[A tick must survive the rest of the answer]{src="one-surprise/streaming.html"}
A mock-up. Tick **Water**, then press **All**. The tick stays, and nothing jumps.
:::

ChatGPT does this well. It lets you use the first part of an answer while the rest
is still being written, and it
[keeps what you changed](https://openai.com/index/how-we-built-intelligent-ui/).

### What a number says

One of OpenAI's own [launch examples](https://openai.com/index/gpt-6-for-everyone/)
plans a roast. The counter at the top starts at 5 people and 2.0 kg of lamb. The
schedule below it is written for 2.4 kg and six people. Each part is right alone,
and the cook has to notice that they do not match.

:::embed[Two lines, one number]{src="one-surprise/one-number.html"}
A mock-up with a made-up recipe. Change the number of guests. With six, both versions look right, so a quick test would miss the mistake.
:::

## Even the surprise is built from boring parts

ChatGPT's answers are all different, and they still look related. The model does
not draw them from nothing. It arranges ready parts, and it uses the same few
shapes again and again.

:::embed[Six shapes that keep coming back]{src="one-surprise/shapes.html"}
My simplified sketches of shapes in OpenAI's [launch post](https://openai.com/index/gpt-6-for-everyone/) and [engineering post](https://openai.com/index/how-we-built-intelligent-ui/).
:::

The boring part is in the code as well. Each component brings its own spacing,
colors and font sizes, so the model does not choose them again in every answer.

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

  **Every answer can look different**

- **The component decides**

  ```jsx
  <box border>
    <caption>Lake loop</caption>
    <title>6 km</title>
  </box>
  ```

  **Only the content is new**

My own example. The second one follows the markup that [OpenUI](https://www.openui.com/blog/how-chatgpt-intelligent-ui-works), whose maker sells tools for generated interfaces, found in ChatGPT on the web.
:::

OpenAI gives an engineer's reason: the model has
[fewer decisions to get right](https://openai.com/index/how-we-built-intelligent-ui/).
I would add a reader's reason. The fewer things can differ, the less there is to
learn again.

## What I would do

:::steps[Spend the surprise on the answer]
1. **List what people press every day** Keep it visible, one tap away and in one place.
2. **Let the answer change its shape** Put the conclusion first, in one sentence.
3. **Keep what people did** A tick or a typed word must survive the rest of the answer.
4. **Store each number once** Everything that shows it reads it from there.
5. **Give every component good defaults** It should look right with nothing set.
:::

### Two prompts to copy

The first one checks an interface that you already have. Give it to a coding
agent in your repository, or to a chat with a few screenshots.

```prompt title="Prompt: find the wrong surprises"
Review the AI interface in the attached screenshots or code. My rule: only the answer may surprise people. Find what else can.

Check five points:
1. Buttons: everyday actions, such as starting a new chat, are visible, take one tap and stay in one place, whatever the answer looks like.
2. People's work: what someone ticked, typed or moved survives while the rest of the answer arrives.
3. Numbers: a value that shows in several places is read from one place.
4. Parts: every component looks right with no options set, so any two answers look related.
5. Order: each answer starts with its conclusion.

For each problem, give the place, what you saw, whom it hurts and the smallest fix. List only problems that you can point to in the material, without guessing about the rest. If a point holds, say so in a few words. An empty table is a good result. If a point cannot be checked from what you have, write "not checked" and say what you need.

Return one table with at most seven problems, ranked by how many people meet the problem and how badly it stops them. Do not praise the interface and do not suggest a redesign.
```

The second one goes into the system prompt of your own product. Change the
shapes to those that your app can draw.

```prompt title="Prompt: let the answer take the right shape"
Choose the shape of each answer by the question:
- One fact: one sentence.
- Two to four things compared: your pick in one sentence, then one table with a column for each thing.
- Something that changes over time: the finding in one sentence, then a table with a row for each point in time.
- Things to do in order: one sentence with the result, then a numbered list.
- Anything else: short paragraphs.

Start with the answer. Use one shape in each answer. Write each number once, and refer to it when another line needs it. If a value is unknown, write "unknown" instead of filling the gap.
```

## What would change my mind

I would drop the rule about buttons if people start as many new chats as before,
and just as fast, once the redesign is no longer new. Then the anger was only
about change, and a hidden button costs less than I think.

I have not seen numbers on that. If OpenAI has them, I would like to read them.
