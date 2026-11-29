---
title: "claude-multi | The Plan Between Pro and Max"
date: 2026-11-28
author: GonzaloMB
tags: ["claude-code", "ai", "zsh", "developer-tools"]
summary: "Pro runs out mid-refactor and Max costs five times as much. How two or more Pro accounts work as one Claude Code session: accounts as folders, a launcher loop and a switch that keeps your context."
---

7 p.m. I'm deep in a refactor, the tests are finally green, Claude is on fire, and then: *You've hit your 5-hour limit · resets 11pm.*

Four hours. I could go for a walk. I could touch grass. Or I could engineer my way out of it. You already know which one I picked: [claude-multi](https://github.com/GonzaloMB/claude-multi).

## The gap on the pricing page

At the time of writing, Pro costs $20 a month and the next plan up, Max, costs $100 for five times the usage. Nothing sits in between. A second Pro account does:

| Plan | Per month | Usage (Pro = 1×) |
| --- | --- | --- |
| Pro | $20 | 1× |
| 2 × Pro | $40 | 2× |
| Max | $100 | 5× |

For me, 2× is the sweet spot: around eight hours a day with coding agents without hitting a wall. The problem with two accounts was never the money. It was the juggling: log out, log in, lose the conversation, explain the task again, guess which account still has room. Load balancing, done by a human, badly.

## Accounts are folders

Claude Code keeps everything in a config folder, and `CLAUDE_CONFIG_DIR` points it at another one. So account A is `~/.claude` and account B is `~/.claude-b`. A sync step symlinks everything shareable into A's folder: sessions, history, memory, `CLAUDE.md`, settings, skills and plugins. Logins and caches are never shared. Same brain, separate wallets.

```bash
account add b   # creates ~/.claude-b, sharing everything but the login
claude-b        # log in once with the second account
account add c   # and c, d… the same way
```

Because sessions are shared, `claude --resume <id>` finds the same conversation from either account. That one fact makes everything else possible.

## Failover with your context intact

The launcher wraps `claude` in a loop. When an account hits its limit, you get a question instead of an upgrade menu. Press `1`, Claude exits, and the launcher reopens **the same session ID** on the next account with room. Claude carries on where it stopped.

```blueprint title="When the limit hits"
group 2,0 1x2 "accounts"
node me     0,0 "you" "claude" actor
node launch 1,0 "launcher" "zsh loop" service
node a      2,0 "account A" "~/.claude" agent
node usage  0,1 "usage" "cached 60 s" service
node pick   1,1 "next account" "with room left" service
node b      2,1 "account B" "~/.claude-b" agent
node api    0,2 "Anthropic" "/usage figures" ext
node shared 1,2 "shared state" "sessions · memory" db
edge me -> launch
edge launch -> a "run"
edge launch -> pick "limit hit"
edge usage -> pick "5h · week"
edge pick -> b "resume"
edge api -> usage
edge shared -> pick "session ID"
```

## Engineering the boring parts

- **Be polite to the API.** Usage comes from the same endpoint `/usage` reads, cached for a minute. Five open sessions still make about one request a minute per account.
- **Degrade gracefully.** That endpoint isn't a public API. If it changes, the figures go blank and switching keeps working. The nice-to-have can fail; the must-have can't.
- **Keep secrets boring.** Each OAuth token is read from the macOS keychain and handed to `curl` through stdin, so it never shows up in a process list or on disk. It goes to one place only: `api.anthropic.com`.
- **Mind the context.** Above 200k tokens, the conversation is compacted on its way to the next account.

## Finding the balance

My rules: the default account goes first, so the second one is fresh for the evening push. Mid-task, I switch. If I was about to stop anyway, I pick *wait*, and the session resumes by itself when the limit resets. `CC_AT_LIMIT` sets the behaviour: `ask`, `switch` or `stop`.

And if I'm regularly draining both accounts, that's the data telling me Max is the right plan. Fine. claude-multi did its job: it gave me the numbers.

One rule that isn't mine: every account must be your own paid subscription, used by you. Don't share accounts, and read Anthropic's [Consumer Terms](https://www.anthropic.com/legal/consumer-terms) and [Usage Policy](https://www.anthropic.com/legal/aup). claude-multi is an independent project, not affiliated with Anthropic.

Is it over-engineered? It's a zsh loop, some symlinks and a cache. For a wall I hit every single day, that feels like exactly the right amount of engineering.
