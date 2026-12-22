# Verification

This document is the verification log of Agent Policy Kit (APK): the evidence recorded for each configuration release. It is for maintainers who cut a release and for readers who want to know what was checked. [Release](release.md) tells when to add a record.

## How to read a record

A record keeps these results separate:

- **Configuration checks:** tests, package checks and the files that APK writes.
- **Native loading:** a native client reads the files.
- **Model execution:** a provider runs a model with the settings.

A configuration check does not prove native loading. Native loading does not prove model execution, account access or model quality. `NOT CHECKED` means that the record has no evidence for that layer.

Each record names the platform and the date. Browser evidence, temporary homes, raw configuration fixtures and logs stay outside Git and npm.

## 0.7.0

macOS arm64, 2026-12-21.

| Layer | Evidence |
|---|---|
| Full Node 26.5.1 suite | PASS: 321/321, including the packed-package tests |
| Hosted CI | PASS on b262eb2, the head of the preparation pull request: macOS Node 22.13.0 and Ubuntu Node 24 suites and lint |
| Published 0.6.0 to 0.7.0 | PASS in isolated homes with the npm 0.6.0 package and the 0.7.0 tarball, Standard and Top-tier presets. ChatGPT, Claude, Gemini and Grok upgrade to 0.7.0, move back to 0.6.0, upgrade again in place and uninstall. `doctor` reports release 0.7.0 as `verified`. After the uninstall, the Claude `settings.json` has its original values. Kimi NOT CHECKED with a provisioned model pool: both versions return a prerequisite in an empty home |
| Written values | PASS for ChatGPT and Claude: the role files have the models and efforts of the Standard and Top-tier tables |
| Clients detected in this check | Codex CLI 0.179.0, Claude Code 2.1.354, Kimi Code 2.9.0, Antigravity CLI 1.6.1 and Grok Build 1.0.104 |
| Older Claude Code | PASS in unit tests: a detected version before 2.1.354 returns `claude-client-update-required` and no file changes |
| Native ChatGPT, Claude, Kimi, Gemini and Grok loading and provider execution | NOT CHECKED for 0.7.0. No live model tasks were used as configuration proof |
| Windows | NOT CHECKED |
| npm packaging | PASS: `npm pack --dry-run` lists 50 files. No private evidence or configuration |
| Model catalog | Reviewed on 2026-12-21; see the [model review](../research/2026-12-21-model-review.md). Configuration tests do not establish account access or model quality |

## 0.6.0

macOS arm64, 2026-11-09.

| Layer | Evidence |
|---|---|
| Full Node 26.5.1 suite | PASS: 316/316, including the packed-package tests |
| Hosted CI | PASS on main fb95d3f: macOS Node 22.13.0 and Ubuntu Node 24 suites and lint ([run](https://github.com/automatis-tools/agent-policy-kit/actions/runs/42755902113)) |
| Published 0.5.2 against 0.6.0 without the option | PASS in isolated homes for Claude: receipt format v4, upgrade from 0.5.2, move back and uninstall. Native files from the default preset are identical between 0.5.2 and 0.6.0 for Claude, ChatGPT and Grok. Kimi and Gemini NOT CHECKED by comparison; their presets and role data have no change from 0.5.2 |
| Published 0.5.2 against 0.6.0 with the option | PASS in isolated homes: receipt format v5. 0.5.2 `doctor` reports `INVALID_RECEIPT`, setup and uninstall stop with exit 3, setup with no input stops with `INVALID_POLICY`, and no file changes. A 0.6.0 setup without the option returns to v4, which 0.5.2 can read and remove |
| Receipts older than 0.5.2 | NOT CHECKED by a run for this release |
| Native Claude loading of `autoCompactWindow` and compaction at that window through an APK setup | NOT CHECKED for 0.6.0. No live model tasks were used as configuration proof |
| Native ChatGPT, Claude, Kimi, Gemini and Grok loading and provider execution | NOT CHECKED for 0.6.0 |
| Windows | NOT CHECKED |
| npm packaging | PASS: `npm pack --dry-run` lists 49 files. No private evidence or configuration |
| Model catalog | Unchanged from 0.5.2 |

## 0.5.2

macOS arm64, 2026-11-01.

| Layer | Evidence |
|---|---|
| Full Node 26.5.1 suite | PASS: 398/398. New byte-for-byte tests cover TOML round trips for nine originals (including CRLF, empty and comment-only files and files without a final line break), one to three Grok setups for seven originals, ChatGPT with and without `[agents]`, user lines next to APK's separator and line break, and forged `addedLineBreak` values |
| Hosted CI | PASS on main c6b0434: macOS Node 22.13.0 and Ubuntu Node 24 suites and the site build ([run](https://github.com/automatis-tools/agent-policy-kit/actions/runs/41386000485)) |
| Published 0.5.1 to 0.5.2 | PASS in isolated homes with the npm 0.5.1 package and the 0.5.2 tarball, Standard and Light presets. ChatGPT, Claude, Gemini and Grok upgrade to 0.5.2, move back to 0.5.1 and upgrade again in place. Kimi NOT CHECKED with a provisioned model pool: both versions return a prerequisite in an empty home |
| Byte-for-byte restoration | PASS: 0.5.1 setup, 0.5.2 upgrade, 0.5.2 replacing setup and 0.5.2 uninstall give back the original Grok and ChatGPT `config.toml` (`cmp`). A sequence that includes a replacing setup of 0.5.1 keeps the one empty line that 0.5.1 left, as the release notes describe |
| Native ChatGPT, Claude, Kimi, Gemini and Grok loading and provider execution | NOT CHECKED for 0.5.2. No live model tasks were used as configuration proof |
| npm packaging | PASS: `npm pack --dry-run` lists 50 files. No private evidence or configuration |
| Model catalog | Unchanged from 0.5.0 |

## 0.5.1

macOS arm64, 2026-11-01.

| Layer | Evidence |
|---|---|
| Full Node 26.5.1 suite | PASS: 387/387. New tests cover the Grok read-only role files, 0.4.0 and 0.5.0 Grok installs that verify, update in place and uninstall, the `show` capability warning, and the assistant notes on the page |
| Hosted CI | PASS on main 6691f94: macOS Node 22.13.0 and Ubuntu Node 24 suites and the site build ([run](https://github.com/automatis-tools/agent-policy-kit/actions/runs/41381777278)) |
| Published 0.5.0 to 0.5.1 | PASS in isolated homes with the npm 0.5.0 package and the 0.5.1 tarball, Standard preset. ChatGPT, Claude, Gemini and Grok upgrade to 0.5.1 and move back to 0.5.0 in place. The Grok `apk-reviewer.md` has `capabilityMode: read-only` with 0.5.1 and `permission_mode: plan` again after the move back. Kimi NOT CHECKED with a provisioned model pool: both versions return a prerequisite in an empty home |
| Grok read-only roles | PASS by source reading and a non-live `grok inspect --json` of Grok Build 1.0.70 with an isolated profile: `capabilityMode` is parsed (an invalid value drops the agent) and `read-only` is listed. A live model task with a read-only role is NOT CHECKED |
| Browser | PASS in a local Chromium preview: the Kimi, Gemini and Grok notes in their details views, none for ChatGPT and the All view (#33) |
| Native ChatGPT, Claude, Kimi, Gemini and Grok loading and provider execution | NOT CHECKED for 0.5.1. No live model tasks were used as configuration proof |
| npm packaging | PASS: `npm pack --dry-run` lists 50 files. No private evidence or configuration |
| Model catalog | Unchanged from 0.5.0 |

## 0.5.0

macOS arm64, 2026-11-01.

| Layer | Evidence |
|---|---|
| Full Node 26.5.1 suite | PASS: 381/381. New tests cover the Grok role effort (frontmatter, explicit `role=model:effort`, share links, `show`, a rebuilt 0.4.0 install), the Standard Claude Coder at high and its default subagent effort, the Claude 4.5 lifecycle data, the undo box and the share-address rule |
| Hosted CI | PASS on main 19844f5: macOS Node 22.13.0 and Ubuntu Node 24 suites and the site build ([run](https://github.com/automatis-tools/agent-policy-kit/actions/runs/41377664489)) |
| Published 0.4.0 to 0.5.0 | PASS in isolated homes with the npm 0.4.0 package and the 0.5.0 tarball, Standard preset. ChatGPT, Claude, Gemini and Grok upgrade to 0.5.0 and move back to 0.4.0 in place. Kimi NOT CHECKED with a provisioned model pool: both versions return a prerequisite in an empty home |
| Grok role effort | PASS: an explicit `worker=grok-4.7:xhigh` writes `effort: xhigh` in `apk-worker.md`; moving back to 0.4.0 removes the line. A non-live `grok inspect --json` with an isolated profile lists the generated agents. That the effort reaches a model request is NOT CHECKED with a live task |
| Browser | PASS in a local Chromium preview: no share fragment on first load or with steps 1–2 only, a fragment after a mode is chosen, none after Reset form; Standard Claude Coder at Sonnet 5.5 high; Grok 4.7 effort buttons; the undo box with the 0.5.0 uninstall command and its copy button |
| Native ChatGPT, Claude, Kimi, Gemini and Grok loading and provider execution | NOT CHECKED for 0.5.0. No live model tasks were used as configuration proof |
| npm packaging | PASS: `npm pack --dry-run` lists 50 files. No private evidence or configuration |
| Model catalog | Reviewed on 2026-11-02; see the [model review](../research/2026-11-01-model-review.md). Configuration tests do not establish account access or model quality |

## 0.4.0

macOS arm64, 2026-11-01.

| Layer | Evidence |
|---|---|
| Full Node 26.5.1 suite | PASS: 371/371. The suite includes the real-tarball tests with source access denied, the Claude default subagent effort capped at high and its receipt ownership, top choices with a model and an effort in share links and link restore, and the host guard for `src/release.mjs` |
| Hosted CI | PASS on main 8bf7681: macOS Node 22.13.0 and Ubuntu Node 24 suites and the site build ([run](https://github.com/automatis-tools/agent-policy-kit/actions/runs/41368583940)) |
| Two synthetic releases | PASS: the actual 0.4.0 tarball and a synthetic next-version tarball. A to B to A, mixed applied versions, drift safety and restoration of the original user values |
| Published 0.3.0 to 0.4.0 | PASS in isolated homes with the npm 0.3.0 package and the 0.4.0 tarball, Top-tier preset. ChatGPT, Gemini and Grok upgrade to 0.4.0 and move back to 0.3.0 in place. Claude upgrades in place; `doctor` reports release 0.4.0, source `release`, preset `quality`. The Claude move back to 0.3.0 reports `INVALID_RECEIPT` and changes nothing; after `uninstall --client claude --apply` with 0.4.0, setup with 0.3.0 succeeds. Kimi NOT CHECKED with a provisioned model pool: both versions return a prerequisite in an empty home |
| Written values | PASS: after the upgrade, ChatGPT `apk-explorer` has `model_reasoning_effort = "medium"`; Claude `apk-worker` has Opus 5.5 at high, `apk-explorer` Opus 5.5 at medium, and `settings.json` has `CLAUDE_CODE_SUBAGENT_EFFORT` = `high` |
| Browser | PASS in a local Chromium preview: the Top-tier mode with the top models switch off and on, its label with model and effort, and the Claude details with Opus 5.5 at XHigh for code, review and tests |
| Native ChatGPT, Claude, Kimi, Gemini and Grok loading and provider execution | NOT CHECKED for 0.4.0. No live model tasks were used as configuration proof |
| npm packaging | PASS: `npm pack --dry-run` and `npm publish --dry-run` list 50 files. No private evidence or configuration |
| Model catalog | Reviewed on 2026-11-01; see the [model review](../research/2026-11-01-model-review.md). Configuration tests do not establish account access or model quality |

## 0.3.0

macOS arm64, 2026-11-01.

| Layer | Evidence |
|---|---|
| Full Node 26.5.1 suite | PASS: 368/368. The suite includes the real-tarball tests with source access denied, desktop app bundle detection and the renamed `chatgpt` and `gemini` IDs. A second run with `/Applications` replaced by a missing directory also passed 368/368, so no test depends on apps installed on the host |
| Hosted CI | PASS on main e8c6ac3: macOS Node 22.13.0 and Ubuntu Node 24 suites and the site build ([run](https://github.com/automatis-tools/agent-policy-kit/actions/runs/41348755442)) |
| Two synthetic releases | PASS: the actual 0.3.0 tarball and a synthetic 0.4.0 tarball. A to B to A, mixed applied versions, drift safety and restoration of the original user values |
| Published 0.2.0 to 0.3.0 | PASS in an isolated HOME with the npm 0.2.0 package. ChatGPT (Codex) reports `OWNERSHIP_CONFLICT` in both directions until the creating version removes its settings. Then setup succeeds. Claude upgrades to 0.3.0 and moves back to 0.2.0 in place. Grok upgrades in place. Kimi NOT CHECKED with a provisioned model pool |
| Desktop app detection | PASS with the installed apps and a `PATH` without CLIs: the bundled `codex-cli 0.166.0-alpha.5.1` of ChatGPT Desktop and the bundled Claude Code 2.1.309 of Claude Desktop, both reported as `desktop_app` |
| Browser | PASS in local Chromium previews: the "AI assistants" step empty and with two assistants, its note, the All scope and the generated `--chatgpt` command |
| Native ChatGPT, Claude, Kimi, Gemini and Grok loading and provider execution | NOT CHECKED for 0.3.0. No live model tasks were used as configuration proof |
| npm packaging | PASS: `npm pack --dry-run` and `npm publish --dry-run` list 45 files. No private evidence or configuration |
| Model catalog | Unchanged from 0.2.0, apart from the `chatgpt` and `gemini` keys and the general labels: ChatGPT 9 selectors, Claude 19 selectors, Kimi 6 preferred aliases, Gemini 4 Antigravity tiers, Grok 4 model IDs. Configuration tests do not establish account access or model quality |

## 0.2.0

macOS arm64, 2026-11-01.

| Layer | Evidence |
|---|---|
| Full Node 26.5.1 suite | PASS: 350/350. The suite includes the real-tarball tests with source access denied, native generation for selected roles, Grok Build files under an isolated `GROK_HOME`, per-tool limits and expanded page commands |
| Hosted CI | PASS on main 7f8666d: macOS Node 22.13.0 and Ubuntu Node 24 suites and the site build ([run](https://github.com/automatis-tools/agent-policy-kit/actions/runs/41283600922)) |
| Two synthetic releases | PASS: the actual 0.2.0 tarball and a synthetic 0.3.0 tarball. A to B to A, mixed applied versions, drift safety and restoration of the original user values |
| Page command through npx | PASS: the generated multiline command runs through a real shell and npx with the local tarball. Independent Codex 5 and Claude 2 limits and the Grok Build values are read back from the native files |
| Preset audit | PASS: an independent review compared every preset, tool and role with the catalog and the documentation. It found no data defects. Wording fixes were applied, and a test keeps the documentation tables in sync |
| Grok Build discovery | PASS: `grok inspect --json` with Grok Build 1.0.70 lists an `apk-*` agent from an isolated `GROK_HOME`. Model selection and execution NOT CHECKED |
| Native Codex, Claude, Kimi and Antigravity loading and provider execution | NOT CHECKED for 0.2.0. No live model tasks were used as configuration proof |
| Browser | The owner reviewed local previews manually. No automated browser run for 0.2.0 |
| npm packaging | PASS: `npm pack --dry-run` and `npm publish --dry-run` list 42 files. No private evidence or configuration |
| Model catalog | Codex 9 selectors, Claude 19 selectors, Kimi 6 preferred aliases, Antigravity CLI 4 tiers, Grok Build 4 model IDs. Configuration tests do not establish account access or model quality |

## 0.1.0

macOS arm64, 2026-10-30.

| Layer | Evidence |
|---|---|
| Full Node 26.5.1 suite | PASS: 248/248. The suite includes both real-tarball tests with source access denied, native generation for selected roles, v2, v3 and v4 ownership and expanded page commands |
| Minimum Node 22.13.0 suite | PASS: 248/248, with the checksum-verified official runtime outside the denied source checkout |
| Two synthetic releases | PASS: actual 0.1.0 and 0.2.0 tarballs with a changed model and changed shared role and instruction definitions. A to B to A, mixed applied versions, rollback of a late replacement, drift safety and restoration of the original user values |
| Selected page roles through npx | PASS: the shipped page formatter produced explicit Reviewer and Researcher options (Researcher is now Code explorer) for selected Codex and Claude fixtures, including independent effort. The actual multiline command ran offline through a real shell and npx with the local tarball. Installed tools that were not selected stayed unchanged. A later reduction and removal of roles succeeded. A late failure after a role deletion restored the complete earlier installation |
| Package and state removal | PASS: the native files and standalone consumer fixtures stay readable without the package, the source and the state |
| Desktop Google Chrome | PASS: the approved four-step layout, the empty, missing, error and ready states, per-tool modes, append order, automatic All and manual scope, synchronized role rows, visible per-tool model and effort arguments, actual clipboard copy, the fallback for a denied clipboard and protection against a stale copy |
| Custom input browser regression | PASS: real typing followed directly by an effort click or a Copy click, without Tab, works with reduced motion. The earlier lost-click case was reproduced before the fix. Normal, reduced and fallback motion checks are recorded separately from model execution |
| Independent review | PASS: an independent review of the URL codec and the controller, and a scoped final review of animation, hover and the label cache. The review of the preset and role integration found fixes for the six-role schema bounds and the live Custom Fable notices, and verified them. Fresh targeted checks passed 76/76. Full suites passed 248/248 on both runtimes |
| URL and checklist behavior | PASS in local HTTP Chrome tabs. The exact command is restored from a shared link. An imported copy stays incomplete. Reset clears the state and the hash. No mode is selected by default. The first mode choice shows no warning. Selecting only Custom shows no overwrite warning, while genuine edits, mixed bases and the limit stay protected. Navigation that only changes the view keeps the copy status. Settings changes clear it. Invalid links do not produce a command. Hint and marker keyframes hold at offsets 0 to 0.5 and fade by offset 1 over 4000 ms |
| Model catalog | Dated release snapshot: Codex 9 selectors, Claude 19 selectors, Kimi 6 preferred aliases, Antigravity CLI 4 tiers. API effort metadata is separate. Configuration tests do not establish account access or model quality |
| Native Codex and Antigravity loading | Only historical parser and listing checks with positive and malformed negative controls. The new subset behavior has file and consumer fixtures, not fresh proof that the vendor clients load it |
| Native Claude and Kimi loading and provider execution | NOT CHECKED. No live model tasks were used as configuration proof |
| Six-role compatibility | PASS: inspection of legacy four-role v2, v3 and v4 receipts, owned removal, explicit expansion to six roles, drift refusal and late rollback. Six-alias Kimi v4 plans, inspects and removes 14 bounded operations |
| npm packaging | PASS: inspection of the 38 package files and consumption of the real local tarball. No npm publication |
| Hosted macOS and Linux CI | The public workflow runs are linked from the GitHub release. The local results above do not establish hosted CI |
| Deployment and publication | The GitHub release records the public status and the downloadable artifacts. The package checks in this record apply to the reviewed tarball |

Notes for 0.1.0:

- At 0.1.0, the 0.2.0 packages were synthetic test fixtures, not public releases.
- Expanded commands keep the selected limit and the avoid lists. `:native` round-trips an unpinned effort.
- A matrix of 2835 cases over presets, roles and tools produces identical native role files and routing instructions.
- Real-shell tests keep IDs with colons, `@` and brackets, and prevent pathname expansion.
- The same pinned command consumes the published npm release. The verified local tarball supports tests before publication.
