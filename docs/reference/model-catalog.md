# Model catalog

This document describes `models/catalog.json`, the model catalog of this release. It explains the fields, lists the models and effort levels for each AI assistant, and records defaults, lifecycle dates and access requirements. It is for everyone who chooses a model in Custom or wants to know which values a release accepts.

## What the catalog is

The model catalog is a dated snapshot of the native subagent selectors that each AI assistant accepts. A selector is the value that a native role setting takes: a model ID, an alias or a tier. The catalog ships inside the package. One package version has one catalog, as with presets (see [Presets](presets.md)).

- The snapshot date is `reviewedAt`: 2026-12-21 UTC. The review read the installed native clients and the current vendor documentation. See the [model review of 2026-12-21](../research/2026-12-21-model-review.md).
- The configurator page and the preferences validation use the same data. For the validation rules, see [Preferences](../guide/preferences.md).
- APK never fetches a catalog at run time. Normal agent work never reads the catalog.
- The catalog is not a live inventory and not a list of what one account can use. Account access and custom deployment IDs vary.

Hidden security and utility models, session modes and private deployments are not in this inventory. Custom model IDs stay available where the native format supports them. Gemini is the exception: its role field accepts only the four tiers.

## Fields

The top level has `schemaVersion` (1), `reviewedAt`, `scope` and `clients`. `clients` has one entry for each assistant: `chatgpt`, `claude`, `kimi`, `gemini` and `grok`.

Each assistant entry has these fields:

| Field | Meaning |
|---|---|
| `label` | Name on the page and in output. |
| `efforts` | The native effort levels of the assistant. A custom model ID can request only these levels. An empty list means no per-role effort. |
| `observedClientVersion` | The native client version that the review checked. |
| `observation`, `note` | How the inventory was checked, and limits of the data. |
| `excluded` | Selectors that the review found but left out, each with a reason. |
| `models` | The known selectors. |

Each model entry has these fields:

| Field | Meaning |
|---|---|
| `id` | The native selector that APK writes. |
| `label` | The name on the page. |
| `kind` | `model`, `alias`, `inherit`, `native-alias` (Kimi) or `tier` (Gemini). |
| `efforts` | Native effort levels for this selector. An explicit effort outside this list is refused. An empty list allows only an unpinned effort. |
| `defaultEffort` | The native default effort. `null` means that the default is not documented. APK does not invent a value. |
| `source` | The primary source for the entry. |

Some entries have optional fields:

| Field | Meaning |
|---|---|
| `apiEfforts`, `apiDefaultEffort`, `apiSource` | Effort facts of the vendor API, where they differ from the native client. APK does not offer these levels. |
| `bundledDefaultEffort` | The default in the catalog that is bundled with the Codex CLI, where the signed-in server catalog differs. |
| `delegationModes` | Execution modes such as `ultra`. These are not effort levels. |
| `nativeSource` | A second source for the native behavior. |
| `minimumClientVersion` | The earliest native client version that runs the model. Setup stops with a prerequisite when it detects an earlier Claude Code. |
| `effortResolution` | How an alias or `inherit` resolves effort. |
| `lifecycle` | Status (`active`, `deprecated` or `retired`), a retirement date (`retirementDate`) or earliest retirement date (`earliestRetirement`), the scope and the source. Optional: the deprecation date (`deprecationDate`), the recommended replacement ID (`replacement`), a `note`, and `partners`, a list of partner platforms that set their own schedule. Each partner entry has `platform`, `source` and, where announced, the partner's own `status`, `earliestRetirement` or `endOfLife`, or a `note`. |
| `upstreamModelId`, `thinkingRequired`, `planRequirement` | Kimi: the upstream model, whether thinking must be on, and the plan that the model needs. |
| `documented` | `false` when the native client accepts a selector that the vendor documentation does not list. |

## Native and API capabilities

The `efforts` and `defaultEffort` fields describe native choices. The `apiEfforts` and `apiDefaultEffort` fields keep API facts where they differ. APK offers and validates only the native set for known IDs.

An effort level that the native picker does not show is not proof that the native file rejects it. For example, Codex 0.179.0 does not show `none` in its picker. APK still does not offer `none` for known Codex models.

`ultra` is a delegating execution mode in Codex. The catalog records it in `delegationModes`. APK does not offer it as an effort level.

## ChatGPT (Codex)

The inventory has 12 model IDs from the catalog that is bundled with Codex CLI 0.179.0. The signed-in server catalog of 2026-12-21 shows 9: it has no GPT-5.5 and hides GPT-5.6 Sol and Terra. Efforts follow the bundled catalog. Defaults follow the server catalog where it differs.

| ID | Label | Native efforts | Native default |
|---|---|---|---|
| `gpt-6.3-astra` | GPT-6.3 Astra | low, medium, high, xhigh, max | medium (bundled: low) |
| `gpt-6.2-sol` | GPT-6.2 Sol | low, medium, high, xhigh, max | low |
| `gpt-6.2-astra` | GPT-6.2 Astra | low, medium, high, xhigh, max | low |
| `gpt-6-astra` | GPT-6 Astra | low, medium, high, xhigh, max | medium (bundled: low) |
| `gpt-6.1-sol` | GPT-6.1 Sol | low, medium, high, xhigh, max | low |
| `gpt-6.1-terra` | GPT-6.1 Terra | low, medium, high, xhigh, max | low |
| `gpt-6-sol` | GPT-6 Sol | low, medium, high, xhigh, max | medium |
| `gpt-6-luna` | GPT-6 Luna | low, medium, high, xhigh, max | medium |
| `gpt-5.6-sol` | GPT-5.6 Sol (retires 2026-12-23) | low, medium, high, xhigh, max | low |
| `gpt-5.6-terra` | GPT-5.6 Terra (retires 2026-12-23) | low, medium, high, xhigh, max | medium |
| `gpt-5.6-luna` | GPT-5.6 Luna | low, medium, high, xhigh, max | medium |
| `gpt-5.5` | GPT-5.5 (API key only) | low, medium, high, xhigh | medium |

- The ChatGPT level set for custom IDs is none, minimal, low, medium, high, xhigh and max.
- `ultra` is a delegation mode of every listed Astra, Sol and Terra model. `persistent` is a long-running mode of GPT-6.3 Astra. APK offers neither.
- Excluded: the hidden specialized selectors `gpt-daybreak-blue-latest` and `gpt-daybreak-red-latest`, the internal utility `codex-auto-review`, and the hidden, undocumented `gpt-reserve` from the server catalog.

## Claude (Claude Code)

The inventory has 17 versioned IDs, 4 family aliases and `inherit`. The review checked Claude Code 2.1.354.

| ID | Label | Native efforts | Native default |
|---|---|---|---|
| `claude-fable-5-2` | Fable 5.2 | low, medium, high, xhigh, max | medium |
| `claude-opus-5-6` | Opus 5.6 | low, medium, high, xhigh, max | medium |
| `claude-sonnet-5-6` | Sonnet 5.6 | low, medium, high, xhigh, max | medium |
| `claude-fable-5-1` | Fable 5.1 | low, medium, high, xhigh, max | high |
| `claude-opus-5-5` | Opus 5.5 | low, medium, high, xhigh, max | medium |
| `claude-sonnet-5-5` | Sonnet 5.5 | low, medium, high, xhigh, max | medium |
| `claude-haiku-5-5` | Haiku 5.5 | low, medium, high, xhigh, max | medium |
| `claude-fable-5` | Fable 5 | low, medium, high, xhigh, max | high |
| `claude-opus-5` | Opus 5 | low, medium, high, xhigh, max | high |
| `claude-sonnet-5` | Sonnet 5 | low, medium, high, xhigh, max | high |
| `claude-opus-4-8` | Opus 4.8 | low, medium, high, xhigh, max | high |
| `claude-opus-4-7` | Opus 4.7 | low, medium, high, xhigh, max | xhigh |
| `claude-opus-4-6` | Opus 4.6 | low, medium, high, max | high |
| `claude-sonnet-4-6` | Sonnet 4.6 | low, medium, high, max | high |
| `claude-opus-4-5-20251101` | Opus 4.5 (retires 2027-01-22) | none | not documented |
| `claude-sonnet-4-5-20250929` | Sonnet 4.5 (retired) | none | not documented |
| `claude-haiku-4-5-20251001` | Haiku 4.5 | none | not documented |
| `fable` | Fable (alias) | low, medium, high, xhigh, max | medium |
| `opus` | Opus (alias) | low, medium, high, xhigh, max | not documented |
| `sonnet` | Sonnet (alias) | low, medium, high, xhigh, max | not documented |
| `haiku` | Haiku (alias) | low, medium, high, xhigh, max | not documented |
| `inherit` | Inherit main model | low, medium, high, xhigh, max | not documented |

- The native effort table of Claude Code omits Opus 4.5, although the API supports effort for it (`apiEfforts`: low, medium, high). The page therefore offers no effort for Opus 4.5.
- Alias and `inherit` rows list the levels that a role can request. The resolved provider model can clamp or ignore them. Aliases can resolve to a different model over time and per provider. Use a versioned ID when you need predictable capabilities.
- Excluded: `best`, `default`, `opus[1m]`, `opusplan` and `sonnet[1m]`. These are session or context selectors, not distinct subagent models. A custom native ID stays available.

## Kimi (Kimi Code)

The inventory has 6 upstream models through preferred native aliases. The review checked Kimi Code 2.9.0 and the Kimi Code models page. Native aliases use the `kimi-code/` prefix.

| ID | Label | Upstream ID | Native efforts | Native default |
|---|---|---|---|---|
| `kimi-code/k3.1-pro` | K3.1 Pro | `k3.1-pro` | low, high, max | high |
| `kimi-code/k3.1-pro-highspeed` | K3.1 Pro Highspeed | `k3.1-pro-highspeed` | low, high, max | high |
| `kimi-code/k3` | K3 (retiring) | `k3` | low, high, max | high |
| `kimi-code/k3-256k` | K3 · 256K (retiring) | `k3-256k` | low, high, max | high |
| `kimi-code/kimi-for-coding` | K2.8 Preview | `kimi-for-coding` | low, high, max | max |
| `kimi-code/kimi-for-coding-highspeed` | K2.7 Code HighSpeed | `kimi-for-coding-highspeed` | none | not documented |

- Both K3.1 Pro variants require thinking (`thinkingRequired`).
- K2.8 Preview has no medium level.
- Kimi will soon retire K3 and K3 256K from the Kimi Code Plan. The replacement is K3.1 Pro.
- An alias must exist in the native configuration before setup. For how setup resolves a missing preferred alias, see [AI assistants](assistants.md#kimi-kimi-code).

## Gemini (Antigravity)

The native role field takes a tier, not a model ID. The review checked the Antigravity CLI 1.6.1.

| ID | Label | Documented |
|---|---|---|
| `pro` | Pro | yes |
| `flash` | Flash | yes |
| `flash_lite` | Flash Lite | no |
| `inherit` | Inherit main model | yes |

- The Antigravity subagent documentation lists only `inherit`, `flash` and `pro`. The agent tool description of CLI 1.6.1 also lists `flash_lite`. Presets that use Flash Lite therefore rely on an undocumented tier.
- Google does not document which Gemini model each tier uses. The server sets it for each account.
- The session model inventory of Antigravity is a different surface. The role tier field cannot select it.
- There is no per-role effort. `--effort` and `/effort` apply to the whole session.

## Grok (Grok Build)

The inventory has 4 model IDs from the documented xAI model list. The review checked Grok Build 1.0.104.

The client `efforts` list is `low`, `medium`, `high`, `xhigh` and `max`: the values that Grok Build 1.0.104 accepts in the `effort` field of an agent file. A custom model ID can request these levels. Grok Build drops an agent with any other value.

| ID | Label | Native efforts | Native default |
|---|---|---|---|
| `grok-4.7` | Grok 4.7 | low, medium, high, xhigh | high |
| `grok-4.6` | Grok 4.6 | low, medium, high, xhigh | high |
| `grok-4.5` | Grok 4.5 | low, medium, high, xhigh | high |
| `grok-build-0.1` | Grok Build 0.1 (retired) | none | none |

- The levels and defaults come from the xAI model pages. `max` is not listed for these models, so APK does not write it for them.
- xAI ended Grok Build 0.1 on 2026-11-19. It stays in the catalog so that an older setup can be read and explained. No preset uses it.
- For where APK writes the effort and how Grok Build applies it, see [Roles](roles.md#how-effort-applies).

## Lifecycle

| Model | Status | Date | Scope |
|---|---|---|---|
| GPT-5.5 | retired | 2026-10-14 | Codex with ChatGPT sign-in. API-key sign-in keeps access. |
| GPT-5.6 Sol, GPT-5.6 Terra | deprecated since 2026-12-02 | retirement 2026-12-23 | Codex. Replacements: `gpt-6.2-sol` and `gpt-6.1-terra`. |
| Sonnet 4.5 | retired | 2026-11-30 | Claude API, Claude Platform on AWS, Claude Models on Google Cloud (Anthropic managed) and Microsoft Foundry. Replacement: `claude-sonnet-5-6`. |
| Opus 4.5 | deprecated since 2026-11-23 | retirement 2027-01-22 | The same platforms. Replacement: `claude-opus-5-6`. |
| Haiku 4.5 | active (legacy) | earliest retirement 2026-10-15 | The same platforms. No deprecation notice. |
| K3, K3 256K | retiring | no date on the models page | Kimi Code Plan. Replacement: `kimi-code/k3.1-pro`. |
| Grok Build 0.1 | retired | 2026-11-19 | xAI API. xAI recommends Grok 4.7 for code. |

Partner platforms set their own schedules:

| Model | Amazon Bedrock | Google Cloud (Google managed) |
|---|---|---|
| Sonnet 4.5 | Legacy. End of life 2027-04-08. | Shut down on 2026-12-08 |
| Opus 4.5 | Legacy. End of life 2027-05-23. | Deprecated. Shutdown 2027-01-22. Existing customers only. |
| Haiku 4.5 | Not on the legacy list | Not on the deprecations page |

- This is the state on 2026-12-21. A role that names a retired model fails on the platforms in the table.
- Anthropic gives at least 60 days' notice before it retires a model. The Haiku 4.5 date is a floor, not a scheduled date. It passed without an announcement.
- The Claude Code alias `haiku` resolves to Haiku 4.5 outside the Anthropic API. See [AI assistants](assistants.md#claude-model-aliases-on-other-providers).

A release does not keep a retired model available. See [Updates and removal](../guide/updates-and-removal.md).

## Access requirements

A catalog entry does not grant access. The account plan and the provider decide access.

- **GPT-6.3 Astra and GPT-6.1 Terra** are for the Plus, Pro, Business, Enterprise and Edu plans. OpenAI rolls out GPT-6.3 Astra in stages.
- **Opus 5.6 and Sonnet 5.6** require Claude Code 2.1.354 or later. On Enterprise, the organization must allow Opus 5.6. Zero data retention can restrict it.
- **Fable 5.2** requires Claude Code 2.1.321 or later. **Fable 5.1** requires 2.1.257 or later. Depending on the plan, Fable can use usage credits. Non-interactive runs bill those credits without a consent prompt. APK does not change billing settings.
- **K3.1 Pro and K3** need the Kimi Plus plan (legacy name Moderato) or higher.
- **The 1M context of K3.1 Pro and K3, and every Highspeed model** need the Kimi Pro plan (legacy name Allegretto) or higher. On Plus, both stay at 256K context.
- **Quota:** Kimi documents about twice the quota usage for K3.1 Pro Highspeed compared with K3.1 Pro, and for K3 compared with K3 256K. K2.7 Code HighSpeed uses about three times the quota.
- **Grok:** account access to each model varies by plan.

## Sources

Each entry has a `source` URL in `models/catalog.json`. The main sources are:

- ChatGPT: [OpenAI models](https://learn.chatgpt.com/docs/models) and the Codex CLI 0.179.0 bundled and server catalogs.
- Claude: [Claude Code model configuration](https://code.claude.com/docs/en/model-config), [model lifecycle](https://platform.claude.com/docs/en/about-claude/model-deprecations), [Bedrock legacy models](https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html) and [Google partner model deprecations](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/deprecations/partner-models).
- Kimi: [Kimi Code models](https://www.kimi.com/code/docs/en/kimi-code/models) and [membership](https://www.kimi.com/code/docs/en/kimi-code/membership.html).
- Gemini: [Antigravity subagents](https://antigravity.google/docs/subagents?tab=cli) and CLI 1.6.1.
- Grok: [xAI models](https://docs.x.ai/developers/models), [xAI release notes](https://docs.x.ai/developers/release-notes) and [Grok Build subagents](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/16-subagents.md).

For how maintainers update the catalog for a release, see [Model review procedure](../maintainers/model-review.md).
