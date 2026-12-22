# Presets

This document lists the three presets of this release: Light, Standard and Top-tier. It gives the model and effort that each preset selects for each role and AI assistant, the top models switch, the parallel limits and the design principles. It is for everyone who chooses a preset or wants to know why a preset has its values.

A preset is a named set of preferences that the release supplies. The data is in `policies/fast.json` (Light), `policies/balanced.json` (Standard) and `policies/quality.json` (Top-tier). The CLI uses the ids `fast`, `balanced` and `quality`. The page and this document use the labels. For the roles, see [Roles](roles.md). For model IDs, efforts and access requirements, see [Model catalog](model-catalog.md). The detailed evidence is in the [model review of 2026-12-21](../research/2026-12-21-model-review.md).

## Summary

| Preset | CLI id | Description | Parallel limit per assistant |
|---|---|---|---|
| Light | `fast` | Light models for every role. Limits last longest. | 2 |
| Standard | `balanced` | Stronger models for code, review, tests and docs. Fits most plans. | 3 |
| Top-tier | `quality` | High-end models for most roles. Uses limits fastest. | 2 |

Standard is the default preset. `setup --release` without `--preset` applies it. For the commands, see [Commands](../guide/commands.md).

## Design principles

The presets were reviewed on 2026-12-21. They are starting recommendations, not a quality ranking.

- Subagent usage counts against the same plan limits as the main session. Each parallel session adds to that usage. The presets therefore differ in how much of the plan the subagents can use.
- APK ran no task benchmark for the presets. The reasons use vendor guidance and published measurements. Configuration tests check settings, not model quality.
- Vendors' effort labels and subscription usage are not directly comparable. One role can therefore get different effort levels in different assistants.
- Presets pin at most `high`. The exceptions are two choices of the top models switch: Claude at `xhigh` and Kimi at `max`. Higher levels stay available in Custom.
- No preset bans a model. A model that a preset does not select stays available in Custom. Personal avoid lists stay available in preferences and CLI input.
- Each table cell is `model · effort`. A cell without an effort means that the preset writes no effort, so the native default applies. Gemini cells have no effort because Antigravity has no per-role effort setting. Grok cells without an effort run at the native default, `high` for Grok 4.7. See [Roles](roles.md#how-effort-applies).

### Light

| Role | ChatGPT | Claude | Kimi | Gemini | Grok |
|---|---|---|---|---|---|
| Coder | Luna · high | Haiku 5.5 · medium | K2.8 Preview · low | Flash | Grok 4.7 · medium |
| Reviewer | Luna · high | Haiku 5.5 · high | K2.8 Preview · low | Flash | Grok 4.7 · medium |
| Code explorer | Luna · low | Haiku 5.5 · low | K2.8 Preview · low | Flash Lite | Grok 4.7 · low |
| Test writer | Luna · high | Haiku 5.5 · high | K2.8 Preview · low | Flash | Grok 4.7 · medium |
| Docs writer | Luna · low | Haiku 5.5 · low | K2.8 Preview · low | Flash Lite | Grok 4.7 · low |
| Task runner | Luna · low | Haiku 5.5 · low | K2.8 Preview · low | Flash Lite | Grok 4.7 · low |

Light uses light models for every role, so plan limits last longest. It suits entry plans and many parallel sessions.

- ChatGPT runs GPT-6 Luna at high for code, review and tests. OpenAI suggests high as the starting level for Luna. Luna is the cheapest Codex model at any level.
- Claude gives reviews and test creation more reasoning than the Coder. Checking edge cases is different from executing known steps.
- Kimi roles share one alias, and an alias has one effort. Light keeps that effort at low to save quota.
- Gemini uses Flash for code, review and tests, and Flash Lite for lighter work.
- Grok uses Grok 4.7 at a lower effort. xAI ended Grok Build 0.1 on 2026-11-19 and lists no cheaper coding model. Code, review and tests run at medium: on FrontierCode 2.0, Grok 4.7 scores 21.1% at low, 26.1% at medium and 28.9% at xhigh, and low costs about half of medium. Low for the lighter roles is a judgment.

### Standard

| Role | ChatGPT | Claude | Kimi | Gemini | Grok |
|---|---|---|---|---|---|
| Coder | GPT-6.2 Sol · medium | Sonnet 5.6 · high | K3.1 Pro · high | Pro | Grok 4.7 |
| Reviewer | GPT-6.2 Sol · high | Sonnet 5.6 · high | K3.1 Pro · high | Pro | Grok 4.7 |
| Code explorer | Luna · high | Haiku 5.5 · medium | K2.8 Preview · low | Flash | Grok 4.7 · low |
| Test writer | GPT-6.2 Sol · high | Sonnet 5.6 · high | K3.1 Pro · high | Pro | Grok 4.7 |
| Docs writer | GPT-6.1 Terra · medium | Sonnet 5.6 · medium | K3.1 Pro · high | Flash | Grok 4.7 |
| Task runner | Luna · low | Haiku 5.5 · low | K2.8 Preview · low | Flash Lite | Grok 4.7 · low |

Standard uses stronger models for implementation, review, test creation and documentation. It uses light models for fact gathering and mechanical work.

- ChatGPT runs GPT-6.2 Sol for code, review and tests. OpenAI recommends it for everyday agents, at the same Codex credits per token as GPT-6.1 Sol. Luna runs at high for exploration. GPT-6.1 Terra runs at medium for docs: OpenAI positions Terra for clear writing, at half of Sol's usage.
- Claude runs Sonnet 5.6 at high for code, review and tests. On the code-writing part of the Artificial Analysis Coding Agent Index (FrontierCode), Sonnet 5.6 scores 51.1 at high and 42.8 at medium, and Opus 5.6 at high 53.7. Over the whole index, high costs $1.00 per task and medium $0.66. In the CodeRabbit benchmark, the effort did not change how many issues Sonnet 5.6 found in review: 70.3% at low, medium and high.
- The Claude Coder effort is also the effort of Claude subagents that have no named role (capped at high). In Standard these subagents therefore run at high. See [Roles](roles.md#default-subagent-per-assistant).
- Claude's Haiku 5.5 explorer uses medium, its native default. It suits searches for files and references. For difficult questions about how code works, use a stronger model: Haiku at max scores 33.9 on that part of the index.
- Kimi uses K3.1 Pro for code, review, tests and docs, because Kimi is retiring K3 and K3 256K. K3.1 Pro needs thinking mode.
- Gemini uses Flash for exploration and docs.
- Grok uses Grok 4.7 for every role, at low for exploration and mechanical work.
- No Standard role uses Astra, Opus or Fable.

### Top-tier

| Role | ChatGPT | Claude | Kimi | Gemini | Grok |
|---|---|---|---|---|---|
| Coder | GPT-6.3 Astra · medium | Opus 5.6 · high | K3.1 Pro · high | Pro | Grok 4.7 |
| Reviewer | GPT-6.2 Sol · high | Opus 5.6 · high | K3.1 Pro · high | Pro | Grok 4.7 |
| Code explorer | GPT-6.2 Sol · medium | Opus 5.6 · low | K3.1 Pro · high | Pro | Grok 4.7 |
| Test writer | GPT-6.3 Astra · medium | Sonnet 5.6 · high | K3.1 Pro · high | Pro | Grok 4.7 |
| Docs writer | GPT-6.2 Sol · medium | Sonnet 5.6 · medium | K3.1 Pro · high | Pro | Grok 4.7 |
| Task runner | GPT-6.2 Sol · medium | Sonnet 5.6 · low | K2.8 Preview · high | Flash | Grok 4.7 · low |

Top-tier uses the strongest models where they help most, first of all for writing and reviewing code. It uses limits fastest. It suits top plans with few parallel sessions.

- ChatGPT runs GPT-6.3 Astra at medium for code and tests: 50.0 at $1.05 per task in the Coding Agent Index, against 47.5 at $0.76 for GPT-6.2 Sol at high. The Reviewer stays on Sol at high, which found 75.5% of the issues in the CodeRabbit review benchmark, against 74.6% for Astra at xhigh. Codex subagents without a named role copy the Coder, so they also run Astra at medium.
- Claude uses Opus 5.6 where it helps most: writing, reviewing and exploring code. At high it scores 58.7 at $2.06 per task in the Coding Agent Index, and Sonnet 5.6 at high 53.6 at $1.00. In the CodeRabbit benchmark, Opus at high found 75.5% of the issues and Sonnet 70.3%. On questions about a repository (SWE-Atlas-QnA in the same index), Opus at low scores 59.9, and higher efforts do not score higher. Sonnet at medium scores 51.3. Over the whole index, Opus at low costs $1.56 per task and Sonnet at medium $0.66. Sonnet 5.6 does the other work at a lower cost. For tests and docs this is a judgment: no published result compares the current models on them.
- ChatGPT explores with GPT-6.2 Sol at medium. It scores 50.3 on questions about a repository, against 46.8 for GPT-6.3 Astra at medium, and Sol at high scores 50.5. Documentation runs at medium in ChatGPT and Claude, because writing does not need the edge-case checking that high is for.
- In Kimi and Gemini, only the Task runner uses a lighter model. The Claude Task runner uses Sonnet 5.6 at low, which scores 48.5 at $0.51 per task.
- Kimi keeps one effort per shared alias. K2.8 Preview has no medium level, so the Kimi Task runner uses high.
- Kimi's Standard and Top-tier differ only in exploration and the Task runner.
- Gemini has one top tier, Pro. Gemini's Standard and Top-tier differ only in exploration, docs and the Task runner.
- Grok's Standard and Top-tier differ only in exploration.

## Top models switch

The top models switch is an option of Top-tier on the [configurator](../guide/configurator.md). It is not a separate preset. Each assistant has its own switch. The switch is off by default, because the top choices use limits much faster. Share links keep the switch state.

The switch gives the top choice of the assistant to the Coder, Reviewer and Test writer. It skips a role that has its own Top-tier value:

| Assistant | Top choice | Roles |
|---|---|---|
| ChatGPT | GPT-6.3 Astra · high | Coder and Test writer. The Reviewer stays on GPT-6.2 Sol · high. |
| Claude | Opus 5.6 · xhigh | Coder and Reviewer. The Test writer stays on Sonnet 5.6 · high and the Code explorer on Opus 5.6 · low. |
| Kimi | K3.1 Pro · max | Every role on the K3.1 Pro alias: Coder, Reviewer, Test writer, Code explorer and Docs writer |

Gemini and Grok have no top choice.

- **Claude:** Opus 5.6 at xhigh scores 59.7 at $3.11 per task in the Coding Agent Index. Fable 5.2 at xhigh scores 58.5 at $15.47. Fable 5.2 stays available in Custom.
- **Kimi:** K3.1 Pro at max scores 48.6 at $2.94 per task, and at high 39.1 at $2.50. Kimi sets one effort for each alias, so the switch must raise all roles that share it. APK refuses preferences that give one alias two efforts.

The default subagent setting of Claude caps the effort at high. The `xhigh` top choice therefore does not raise subagents that have no named role. See [Roles](roles.md#default-subagent-per-assistant).

## Parallel limits

The parallel limit is the maximum number of subagents that run at the same time in one session. The defaults are Light 2, Standard 3 and Top-tier 2 for each assistant.

- Light keeps short work bounded.
- Standard lets three independent responsibilities overlap.
- Top-tier limits long work on heavier models that runs at the same time.

These values are product defaults, not benchmark results. A limit does not start tasks and does not measure quality. Each assistant can override its limit on the page or with `--TOOL-max-concurrent`. Some assistants enforce the limit natively. For others it is guidance only. See [AI assistants](assistants.md#native-limits).

## Reasons by vendor

These are short reasons. The sources and the detailed comparisons are in the [model review of 2026-12-21](../research/2026-12-21-model-review.md).

- **OpenAI (ChatGPT):** OpenAI suggests GPT-6.3 Astra for complex investigations, GPT-6.2 Sol for everyday agents, Terra for fast, clear writing and Luna for narrow, repeatable work. In Codex credits per token, GPT-6.3 Astra costs 4 times Sol, Terra half of Sol and Luna a tenth of Terra. The message estimates for Plus are similar for GPT-6.3 Astra (18-150 per five hours) and GPT-6.2 Sol (17-180). At max effort, GPT-6.2 Sol scores lower than GPT-6.1 Sol in the Coding Agent Index (48.6 against 52.2). No GPT-6.1 Sol result at medium or high was found.
- **Anthropic (Claude):** Anthropic suggests medium as the start for Opus 5.6 and Sonnet 5.6, and high for work where verification matters. Opus 5.6 changes little between levels: 57.6 at medium, 58.7 at high and 59.7 at xhigh. Haiku stays the choice for simple subagent work.
- **Moonshot (Kimi):** Kimi names K3.1 Pro as the replacement for K3 and K3 256K. K3.1 Pro Highspeed has the same capabilities at about twice the quota, so no preset uses it.
- **Google (Gemini):** The presets use only the native role tiers of Antigravity. The tiers do not fix the underlying model, and there is no per-role effort. The tiers did not change, so the Gemini cells did not change.
- **xAI (Grok):** xAI recommends Grok 4.7 for code and everything else. Stronger roles keep its native default, `high`. Grok 4.7 at xhigh scores 41.6 at $15.35 per task in the Coding Agent Index, so Grok has no top choice. Grok 4.6 and 4.5 stay available in Custom at the same price.

The scores and costs per task are from the [Artificial Analysis Coding Agent Index](https://artificialanalysis.ai/agents/coding-agents), read on 2026-12-21. The costs are API prices, not plan usage.

Account access to each model varies by plan. A preset does not grant access. For plan requirements, see [Model catalog](model-catalog.md#access-requirements).

## What a preset does not freeze

A preset fixes the model IDs and effort levels that it writes. It does not fix what a provider alias or tier resolves to, and it does not keep a retired model available. For release selection and updates, see [Updates and removal](../guide/updates-and-removal.md). For the review procedure for the next release, see [Model review procedure](../maintainers/model-review.md).
