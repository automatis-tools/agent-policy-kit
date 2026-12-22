# Model review of 2026-12-21

This document records the evidence behind the presets and the model catalog of APK 0.7.0. It is for maintainers who prepare the next review and for users who want to know why a preset has its values. It lists the facts per vendor, the measurements, the changed and unchanged cells, and the open questions. The current values are in [presets](../reference/presets.md) and [model catalog](../reference/model-catalog.md). The procedure is in the [model review procedure](../maintainers/model-review.md). The previous review is the [model review of 2026-11-01](2026-11-01-model-review.md).

## Scope and method

The review date is 2026-12-21. It covers 99 preset cells: 90 cells in Light, Standard and Top-tier (6 roles × 5 assistants × 3 presets) and 9 cells under the top models switch. All pages were read on this date. APK ran no benchmark and no model task. Native settings were not changed.

| Assistant | Native client | Version | What was read |
|---|---|---|---|
| ChatGPT | Codex CLI | 0.179.0 | Bundled catalog, the catalog that a signed-in client receives, changelog |
| Claude | Claude Code | 2.1.354 | Vendor documentation |
| Kimi | Kimi Code CLI | 2.9.0 | Vendor documentation. The client model metadata was not compared. |
| Gemini | Antigravity CLI | 1.6.1 | The tier list in the agent tool description |
| Grok | Grok Build | 1.0.104 | Model IDs in the program, and `grok inspect --json` with an isolated `GROK_HOME` |

Primary sources are vendor documentation and announcements, the native clients and independent benchmark operators. Vendor benchmark numbers are primary for the claim of the vendor. They are not independent measurements.

## Retired and retiring models

| Model | State | Preset cells of 0.6.0 | Source |
|---|---|---|---|
| Grok Build 0.1 | End of life on 2026-11-19, "no longer served on the API" | 9 | [xAI release notes](https://docs.x.ai/developers/release-notes) (primary) |
| K3, K3 256K | "will soon be retired from the Kimi Code Plan", replacement K3.1 Pro | 9 | [Kimi Code models](https://www.kimi.com/code/docs/en/kimi-code/models.html) (primary) |
| GPT-5.6 Sol, GPT-5.6 Terra | Removed from the picker for most users on 2026-12-02. Codex switches to GPT-6.2 Sol and GPT-6.1 Terra from 2026-12-23. | 0 | [Codex models](https://learn.chatgpt.com/docs/models) (primary) |
| Sonnet 4.5 | Retired on 2026-11-30 | 0 | [Model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations) (primary) |
| Opus 4.5 | Deprecated on 2026-11-23, retires on 2027-01-22 | 0 | [Model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations) (primary) |

- The Kimi page gives no date. Search results named 2026-12-18, but the vendor page did not confirm it.
- Partner dates: Amazon Bedrock lists Sonnet 4.5 with end of life on 2027-04-08 and Opus 4.5 on 2027-05-23 in most regions ([Bedrock legacy models](https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html)). Google shut down Sonnet 4.5 on 2026-12-08 and shuts down Opus 4.5 on 2027-01-22 ([Google partner model deprecations](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/deprecations/partner-models)). Both are primary.

## New models and vendor guidance

| Finding | Source |
|---|---|
| Opus 5.6 costs $4 / $20 and Sonnet 5.6 $2 / $10 per 1M input / output tokens, the same as the 5.5 models. Fable 5.2 costs $8 / $40. | [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) (primary) |
| Claude Code runs Opus 5.6, Sonnet 5.6 and Fable 5.2 at medium by default. Opus 5.6 and Sonnet 5.6 need 2.1.354 or later. The Enterprise default stays Opus 5.5. | [Model configuration](https://code.claude.com/docs/en/model-config) (primary) |
| `CLAUDE_CODE_SUBAGENT_EFFORT` is now documented. It applies after the subagent's own effort and the spawner's effort. `CLAUDE_CODE_EFFORT_LEVEL` overrides all of them. | [Subagents](https://code.claude.com/docs/en/sub-agents) (primary) |
| GPT-6.2 Sol is for everyday agents, GPT-6.3 Astra for complex investigations, and Luna at high for narrow, repeatable work. High is for reviewer and security agents. | [Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents) (primary) |
| Codex credits per 1M tokens (input / cached / output): GPT-6.3 Astra 200 / 10 / 1,000, GPT-6.2 Sol and GPT-6.1 Sol 50 / 2.5 / 250, GPT-6.1 Terra 25 / 1.25 / 125, GPT-6 Luna 2.5 / 0.25 / 12.5. | [Codex pricing](https://learn.chatgpt.com/docs/pricing) (primary) |
| Plus estimates per five hours: GPT-6.3 Astra 18-150 messages, GPT-6.2 Sol 17-180, GPT-6 Astra 5-45. | [Codex pricing](https://learn.chatgpt.com/docs/pricing) (primary) |
| K3.1 Pro has the efforts low, high (default) and max, and needs thinking mode. It needs Plus or higher. | [Kimi Code models](https://www.kimi.com/code/docs/en/kimi-code/models.html) (primary) |
| xAI recommends Grok 4.7 for code and everything else. Grok 4.7, 4.6 and 4.5 have the efforts low, medium, high (default) and xhigh and the same price. | [xAI models](https://docs.x.ai/developers/models), [Grok 4.6](https://docs.x.ai/developers/models/grok-4.6), [Grok 4.5](https://docs.x.ai/developers/models/grok-4.5) (primary) |
| The Antigravity subagent tiers did not change. The documentation still lists `inherit`, `flash` and `pro`. | [Antigravity subagents](https://antigravity.google/docs/subagents) (primary) |

## Measurements

### Coding Agent Index

Artificial Analysis runs each model in a coding agent. The table gives the index, the mean API cost per task and the mean time per task. Source: [Artificial Analysis coding agents](https://artificialanalysis.ai/agents/coding-agents) (primary).

| Agent and model | Effort | Index | Cost per task | Minutes |
|---|---|---|---|---|
| Claude Code, Opus 5.6 | low | 57.5 | $1.56 | 13.4 |
| Claude Code, Opus 5.6 | medium | 57.6 | $1.64 | 14.9 |
| Claude Code, Opus 5.6 | high | 58.7 | $2.06 | 18.2 |
| Claude Code, Opus 5.6 | xhigh | 59.7 | $3.11 | 24.3 |
| Claude Code, Opus 5.5 | medium | 46.8 | $1.88 | 17.4 |
| Claude Code, Sonnet 5.6 | low | 48.5 | $0.51 | 12.9 |
| Claude Code, Sonnet 5.6 | medium | 50.2 | $0.66 | 15.4 |
| Claude Code, Sonnet 5.6 | high | 53.6 | $1.00 | 17.6 |
| Claude Code, Sonnet 5.5 | medium | 29.5 | $0.63 | 11.1 |
| Claude Code, Fable 5.2 | xhigh | 58.5 | $15.47 | 53.3 |
| Claude Code, Haiku 5.5 | max | 29.6 | $2.25 | 77.4 |
| Codex, GPT-6.3 Astra | medium | 50.0 | $1.05 | 8.1 |
| Codex, GPT-6.3 Astra | high | 53.6 | $2.15 | 10.5 |
| Codex, GPT-6.2 Sol | medium | 45.4 | $0.57 | 8.4 |
| Codex, GPT-6.2 Sol | high | 47.5 | $0.76 | 10.6 |
| Codex, GPT-6.2 Sol | max | 48.6 | $1.22 | 17.5 |
| Codex, GPT-6.1 Sol | max | 52.2 | $1.51 | 21.9 |
| Codex, GPT-6.1 Terra | max | 48.6 | $1.53 | 28.1 |
| Codex, GPT-6 Luna | max | 25.9 | $0.19 | 23.5 |
| Kimi Code, K3.1 Pro | high | 39.1 | $2.50 | 23.4 |
| Kimi Code, K3.1 Pro | max | 48.6 | $2.94 | 41.8 |
| Grok Build, Grok 4.7 | xhigh | 41.6 | $15.35 | 36.6 |

API costs do not show how much of a subscription plan a task uses. The page has no result for Grok 4.7 below xhigh, for GPT-6.1 Sol below max, for Haiku 5.5 and Luna below max, or for K2.8 Preview.

### Index parts

The index is the average of three benchmarks that fit different roles: FrontierCode 2.0 (code changes), Terminal-Bench 4.1 (work in a terminal) and SWE-Atlas-QnA (questions about a repository). The values are from the data of the same page.

| Agent and model | Effort | FrontierCode | Terminal-Bench | SWE-Atlas-QnA |
|---|---|---|---|---|
| Claude Code, Opus 5.6 | low | 53.9 | 58.6 | 59.9 |
| Claude Code, Opus 5.6 | medium | 53.0 | 62.6 | 57.3 |
| Claude Code, Opus 5.6 | high | 53.7 | 64.6 | 57.8 |
| Claude Code, Opus 5.6 | xhigh | 54.5 | 66.7 | 58.1 |
| Claude Code, Sonnet 5.6 | low | 43.0 | 54.0 | 48.4 |
| Claude Code, Sonnet 5.6 | medium | 42.8 | 56.6 | 51.3 |
| Claude Code, Sonnet 5.6 | high | 51.1 | 58.1 | 51.6 |
| Claude Code, Haiku 5.5 | max | 23.1 | 31.8 | 33.9 |
| Codex, GPT-6.3 Astra | medium | 40.0 | 63.1 | 46.8 |
| Codex, GPT-6.3 Astra | high | 43.8 | 67.2 | 49.7 |
| Codex, GPT-6.2 Sol | low | 28.1 | 40.9 | 42.5 |
| Codex, GPT-6.2 Sol | medium | 36.3 | 49.5 | 50.3 |
| Codex, GPT-6.2 Sol | high | 38.3 | 53.5 | 50.5 |
| Codex, GPT-6 Luna | max | 24.1 | 15.2 | 38.4 |
| Kimi Code, K3.1 Pro | high | 17.0 | 42.9 | 57.3 |
| Kimi Code, K3.1 Pro | max | 22.0 | 67.2 | 56.7 |
| Grok Build, Grok 4.7 | xhigh | 29.7 | 32.3 | 62.9 |

Small gaps can be noise: SWE-Atlas-QnA has 124 tasks with three attempts each.

### Other results by role

- **Grok 4.7 by effort:** FrontierCode 2.0 in Grok Build gives 21.1% at low ($3.87 per task), 26.1% at medium ($8.03), 26.5% at high ($11.09) and 28.9% at xhigh ($14.36). Source: [BenchLM](https://benchlm.ai/models/grok-4-7), which cites Cognition (secondary).
- **Haiku 5.5 as an explorer:** in 36 runs of three file-search tasks in one repository, Haiku at medium found everything that Opus 5.5 at medium found, at about 1/39 of the cost. Higher Haiku efforts were slower and not more correct. The author did not test questions that need judgment. Source: [Aivio Labs](https://www.aiviolabs.com/en/blog/haiku-5-5-as-a-subagent) (one user, small sample).
- **Test writing:** the [SWE Atlas Test Writing leaderboard](https://labs.scale.com/leaderboard/sweatlas-tw) has no result for Opus 5.6, Sonnet 5.6, GPT-6.2 Sol or GPT-6.3 Astra.
- **Docs and routine tasks:** no comparison of the current models was found.

### Code review

CodeRabbit measured how many known issues each model finds (recall). Source: [CodeRabbit](https://www.coderabbit.ai/blog/claude-opus-sonnet-5-6-code-review) (primary).

| Model | low | medium | high | xhigh |
|---|---|---|---|---|
| Opus 5.6 | 73.0% | 73.8% | 75.5% | 74.3% |
| Sonnet 5.6 | 70.3% | 70.3% | 70.3% | 71.6% |
| Sonnet 5.5 | 34.7% | 37.8% | 55.1% | 60.8% |
| GPT-6.2 Sol | 65.2% | — | 75.5% | 76.5% |
| GPT-6.3 Astra | 67.7% | — | — | 74.6% |

The 5.6 models have a lower precision than the 5.5 models, about 38% to 42% against 55%. They report more findings that are not issues.

### Vendor measurement of effort

Anthropic's FrontierCode 2.0 results give Sonnet 5.6 46.6 at medium and 49.5 at high, and Sonnet 5.5 15.0 and 22.9. Opus 5.6 stays between 55.7 and 57.6 at every level. Source: [Opus 5.6 and Sonnet 5.6](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) (primary, vendor).

## Decisions for 0.7.0

The owner approved these changes on 2026-12-21. They change 46 of 99 cells.

| Preset | Assistant | Cells | 0.6.0 | 0.7.0 | Main evidence | Confidence |
|---|---|---|---|---|---|---|
| Light | Grok | Coder, Reviewer, Test writer | Grok Build 0.1 | Grok 4.7 · medium | The old model ended. No cheaper Grok model exists. | High for the model, low for the effort |
| Light | Grok | Code explorer, Docs writer, Task runner | Grok Build 0.1 | Grok 4.7 · low | Same | High for the model, low for the effort |
| Standard, Top-tier | Grok | Code explorer (Standard), Task runner (both) | Grok Build 0.1 | Grok 4.7 · low | Same | High for the model, low for the effort |
| Standard | Kimi | Coder, Reviewer, Test writer, Docs writer | K3 256K · high | K3.1 Pro · high | Kimi names the replacement. | High |
| Top-tier | Kimi | All except the Task runner | K3 · high | K3.1 Pro · high | Same | High |
| Top models switch | Kimi | 3 cells | K3.1 Pro · high | K3.1 Pro · max | Index 48.6 against 39.1 at 18% higher cost. High is now the Top-tier value. | Medium |
| Standard | Claude | Coder | Sonnet 5.5 · high | Sonnet 5.6 · high | FrontierCode 51.1 at high against 42.8 at medium, for $1.00 against $0.66 per index task. Anthropic's own FrontierCode result shows a smaller gap: 49.5 against 46.6. | Medium |
| Standard | Claude | Reviewer, Test writer | Sonnet 5.5 · high | Sonnet 5.6 · high | High is the level for work where verification matters. | Medium |
| Standard | Claude | Docs writer | Sonnet 5.5 · medium | Sonnet 5.6 · medium | Same price, better results | High |
| Top-tier | Claude | Coder, Reviewer | Opus 5.5 · high | Opus 5.6 · high | Same price. Index 58.7 against 53.6 for Sonnet 5.6 at high. Review recall 75.5% against 70.3%. | High |
| Top-tier | Claude | Test writer | Opus 5.5 · high | Sonnet 5.6 · high | Half the cost per task of Opus 5.6 at high, for 5.1 index points less | Medium |
| Top-tier | Claude | Code explorer | Opus 5.5 · medium | Opus 5.6 · low | SWE-Atlas-QnA 59.9 against 51.3 for Sonnet 5.6 at medium. Higher Opus efforts do not score higher. | Medium |
| Top-tier | Claude | Docs writer | Opus 5.5 · medium | Sonnet 5.6 · medium | Index 50.2 at $0.66 against 57.6 at $1.64 for Opus 5.6. The index does not measure writing. | Medium |
| Top-tier | Claude | Task runner | Sonnet 5.5 · medium | Sonnet 5.6 · low | Index 48.5 at $0.51 against 29.5 at $0.63 | High |
| Top models switch | Claude | 3 cells | Opus 5.5 · xhigh | Opus 5.6 · xhigh | Ahead of Fable 5.2 at a fifth of the cost per task | High |
| Standard | ChatGPT | Coder | GPT-6.1 Sol · medium | GPT-6.2 Sol · medium | OpenAI's current guidance at the same credits | Medium |
| Standard | ChatGPT | Reviewer, Test writer | GPT-6.1 Sol · high | GPT-6.2 Sol · high | Same. Review recall 75.5%. | Medium |
| Top-tier | ChatGPT | Coder, Test writer | GPT-6.1 Sol · high | GPT-6.3 Astra · medium | Index 50.0 against 47.5 for Sol at high, with similar Plus estimates | Medium |
| Top-tier | ChatGPT | Reviewer | GPT-6.1 Sol · high | GPT-6.2 Sol · high | Review recall at least equal to Astra at xhigh | Medium |
| Top-tier | ChatGPT | Code explorer, Docs writer, Task runner | GPT-6.1 Sol · medium | GPT-6.2 Sol · medium | OpenAI's current guidance at the same credits | Medium |
| Top models switch | ChatGPT | 3 cells | GPT-6 Astra · high | GPT-6.3 Astra · high | Lower credits, more messages and the newer model | High |

### Effects of the top models switch

- The configurator applies a top choice only to code roles that have no Top-tier value of their own. The ChatGPT Reviewer now has one, so it stays on GPT-6.2 Sol at high when the switch is on. This agrees with the review recall above. The Claude Test writer also has one, so it stays on Sonnet 5.6 at high. The switch does not change the Claude Code explorer: it is not a code role.
- Kimi has one effort for each alias. With the switch on, all roles on `kimi-code/k3.1-pro` must run at max, also the Code explorer and the Docs writer. A configurator that raises only the code roles would make preferences that APK refuses. The website must handle this before it uses 0.7.0.

### Cells left unchanged on purpose

| Cell | Why it did not change |
|---|---|
| Gemini, all presets | The tiers and the missing per-role effort did not change. |
| Light, ChatGPT: Luna | Luna is still the current and cheapest model. |
| Light, Claude: Haiku 5.5 | Haiku 5.5 at max scores 29.6 at $2.25, while Sonnet 5.6 at low scores 48.5 at $0.51. No index result for Haiku at medium or high was found, so this stays a candidate for a local check. |
| Light, Kimi, and the Kimi Task runner and Standard explorer: K2.8 Preview | The model is current. No independent result was found. |
| Standard, ChatGPT: Luna explorer and Task runner, Terra Docs writer | Both models are current, and the vendor guidance is the same. |
| Standard, Claude: Haiku explorer and Task runner | Anthropic suggests Haiku for simple subagents. The small file-search test above agrees. Haiku is weak on difficult questions about code. |
| Grok 4.7 at its native default | xAI recommends it. The result at xhigh gives no reason for a higher effort. |

## Open questions for local verification

| # | Question | Why it matters |
|---|---|---|
| 1 | Is GPT-6.2 Sol better or worse than GPT-6.1 Sol at medium and high? At max it scores 3.6 points lower, mainly on questions about code. | Standard and Top-tier use GPT-6.2 Sol. |
| 2 | Is Grok 4.7 at low good enough for exploration, docs and routine tasks? | The results by effort cover only code changes. |
| 3 | Is Sonnet 5.6 at low a better Light choice than Haiku 5.5 when plan usage counts? | The measured cost per task favors Sonnet, but the only Haiku result is at max. The token price favors Haiku. |
| 4 | When does Kimi stop serving K3 and K3 256K? | Older setups fail or fall back after that date. |
| 5 | Which models do the Antigravity tiers use on each plan? | Google does not document it. |
| 6 | Can Codex start GPT-6 Luna as a subagent in every setup? [Issue 62467](https://github.com/openai/codex/issues/62467) reports that it could not. Users reported on 2026-12-18 that it works again. APK did not test it. | Light and Standard use Luna. |
