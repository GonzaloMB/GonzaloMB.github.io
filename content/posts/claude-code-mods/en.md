---
title: "Claude Code mods | Five Hours to Save Two Minutes"
date: 2026-12-05
author: GonzaloMB
tags: ["claude-code", "claude-code-mods", "automation", "ai", "developer-tools"]
summary: "Why engineers spend hours automating two-minute chores, and the Claude Code mods I built for problems I made myself: progress bar, image previews, paste editor."
cover: /blog/claude-code-mods/cover.png
mentions:
  - https://github.com/GonzaloMB/claude-progress
  - https://github.com/GonzaloMB/claude-thumbnails
  - https://github.com/GonzaloMB/claude-paste
  - https://github.com/GonzaloMB/claude-multi
  - https://github.com/GonzaloMB/gonnawork
---

I have a confession. Some things in my day cost me two minutes. Two. A reasonable person does them and moves on. I create a folder, type `git init` and disappear for the evening.

If you are an engineer you know exactly what I mean. It is an occupational disease and there is no cure.

## The habit

The first time, you do it by hand. The second time, you wrinkle your nose. By the third you are already thinking about the architecture.

The numbers do not help. Take a two-minute chore, once a day, about 220 working days a year:

| Time spent automating it | Paid back after |
| --- | --- |
| 1 hour | 30 working days |
| 5 hours | 150 working days |
| 20 hours | almost 3 years |

xkcd drew this long ago: [Is It Worth the Time?](https://xkcd.com/1205/) We all know the chart. We all ignore it.

## The beautiful part

And I think that is fine, because this is the beautiful part of engineering: **inventing solutions to problems we create for ourselves**. Nobody asked me for a progress bar. Nobody else complains that `[Image #2]` has no picture. Just me. Which is exactly why fixing it feels so good.

You also walk away with something the chart does not count: you learn how your tool works inside, where its limits are and what it does when nobody is looking.

## My self-inflicted problems

I spend the day in [Claude Code](https://claude.com/claude-code), and it takes **mods**: plugins that change its own interface and behaviour, with panels, rows above the prompt and commands. For someone with my condition, that is an invitation.

```blueprint title="A mod, between you and Claude Code"
node me    0,0 "you" "prompt" actor
node cc    0,1 "Claude Code" "events" app
node model 0,2 "model" "untouched" model
node mod   1,1 "mod" "hooks" service
node band  1,0 "the band" "above prompt" app
edge me -> cc
edge cc <-> mod
edge cc -> model
edge mod -> band
```

### "Is it nearly done?" → claude-progress

Claude works. The spinner spins. I stare at it wondering if there is time for a coffee. [claude-progress](https://github.com/GonzaloMB/claude-progress) draws a bar above the prompt: exact when Claude keeps a task list, and otherwise an estimate, marked with `~`, based on your last 20 requests. It never pretends to know what it does not.

[![The claude-progress bar above the Claude Code prompt](/blog/claude-code-mods/progress.png)](/blog/claude-code-mods/progress.png)

### "Which one was image 2?" → claude-thumbnails

I paste three screenshots and Claude Code shows me `[Image #1] [Image #2] [Image #3]`. I have the memory of a goldfish. [claude-thumbnails](https://github.com/GonzaloMB/claude-thumbnails) draws a card for each image, before and after sending, with an `Open N` button.

[![claude-thumbnails cards for three images attached in Claude Code](/blog/claude-code-mods/thumbnails.png)](/blog/claude-code-mods/thumbnails.png)

Now the recursive part. While writing a prompt to ask for improvements, one of those endless ones without a single full stop, the previews got cut off until they were gone. Claude Code gives the area above the prompt fewer rows as the prompt grows. A problem I had caused twice: once by writing a mod, once by the way I write. The cards now shrink instead:

[![A long Claude Code prompt with the image previews in a single row](/blog/claude-code-mods/long-prompt.png)](/blog/claude-code-mods/long-prompt.png)

### "There is a typo in what I pasted" → claude-paste

You paste 40 lines, the prompt folds them into `[Pasted text #1 +40 lines]` and right then you spot the mistake. [claude-paste](https://github.com/GonzaloMB/claude-paste) adds an `Edit` button that opens the block in a side panel. Fix it, press Enter, done.

[![The claude-paste side panel editing a pasted block in Claude Code](/blog/claude-code-mods/paste.png)](/blog/claude-code-mods/paste.png)

### "My account ran out mid-refactor" → claude-multi

This one has [its own post](/en/blog/claude-multi-pro-max/): [claude-multi](https://github.com/GonzaloMB/claude-multi) runs several Claude accounts as one session. When one hits its limit, the conversation carries on in the next.

### "A new Mac, again" → gonnawork

[gonnawork](https://github.com/GonzaloMB/gonnawork) is my [workspace as code](/en/blog/gonnawork-macos-workspace/), and its installer now recommends these mods:

```bash
git clone https://github.com/GonzaloMB/gonnawork.git ~/gonnawork
cd ~/gonnawork && ./install.sh mods
```

## The rules I set myself

So the habit would not get out of hand:

- **They never call the model.** Zero tokens, zero credits. They watch what already happens and draw.
- **One problem, one mod.** Each installs on its own.
- **Fail quietly.** If an update moves something, a mod stops showing; Claude Code carries on.
- **Tests.** Yes, for a button. Do not judge me.

## Install them

Inside Claude Code, one line each:

```
/plugin install progress --marketplace GonzaloMB/claude-progress
/plugin install thumbnails --marketplace GonzaloMB/claude-thumbnails
/plugin install paste --marketplace GonzaloMB/claude-paste
```

claude-multi has its own installer:

```bash
curl -fsSL https://raw.githubusercontent.com/GonzaloMB/claude-multi/main/install.sh | zsh
```

Open a new session and that is it. Tried with Claude Code 2.1.332. claude-thumbnails, claude-paste and claude-multi are macOS only.

## Quick questions

**What is a Claude Code mod?** A plugin that changes the interface or behaviour of Claude Code: a panel, a row above the prompt, a command. You install it with `/plugin install`.

**Do these mods use tokens?** No. None of them calls the model or adds anything to your prompt.

**How do I remove one?** With `/plugin uninstall <mod>@<marketplace>`, for example `/plugin uninstall paste@claude-paste`.

**Are they official?** No. They are independent projects, not affiliated with Anthropic. MIT licensed: read them, change them, make them better.

## Was it worth it?

According to the xkcd chart, probably not. According to me, absolutely. Now if you will excuse me, I just spotted a chore that takes thirty seconds.
