---
title: "7 套 AI 编程工作流怎么选：从 Skills、Spec 到多 Agent"
description: "Superpowers、OpenSpec、Spec Kit、BMAD、GSD……名字越收越多，团队的开发流程却未必更清楚。这篇文章不排热度榜，只回答两个问题：它们各自解决什么，以及你什么时候该用谁。"
date: 2026-08-13
categories: ["AI", "架构", "工程实践"]
tags: ["AI编程", "Agent", "工作流", "Skills", "Spec", "Superpowers"]
authors:
  - James Li
draft: false
---

# 7 套 AI 编程工作流怎么选：从 Skills、Spec 到多 Agent

> Superpowers、OpenSpec、Spec Kit、BMAD、GSD……名字越收越多，团队的开发流程却未必更清楚。这篇文章不排热度榜，只回答两个问题：它们各自解决什么，以及你什么时候该用谁。

把下面 7 个仓库同时放进一张选型表，问题马上就暴露了：

- `obra/superpowers`
- `Fission-AI/OpenSpec`
- `mattpocock/skills`
- `github/spec-kit`
- `bmad-code-org/BMAD-METHOD`
- `addyosmani/agent-skills`
- `open-gsd/gsd-core`

表面上，它们都在规范 Coding Agent。实际有的管 Agent **怎么做事**，有的管团队**用什么规格描述变化**，有的只提供一组可插拔 Skills，还有的专门对付长任务里的上下文腐化。

所以，真正该问的不是“哪个仓库最好”，而是：

> **你当前缺的是执行纪律、规格资产、工程能力，还是长任务的上下文管理？**

我把 7 个仓库的当前 README、官方文档和公开工作流过了一遍。结论先放这儿——==一个项目只应选一个主流程引擎，其余能力按缺口补齐。== 七套全装，通常不是严谨，是冲突。

<!-- more -->

![图：七个仓库的定位全景，基于各仓库官方资料整理](images/agent-workflow-repositories/01-landscape.png)

---

## 先分层：它们根本不在一张赛道上

如果把 AI 编程工作流拆成四层，这 7 个仓库会清楚很多。

**第一层：主流程与工程纪律。**

`superpowers`、`BMAD-METHOD`、`gsd-core`，以及全量启用时的 `agent-skills`，都会介入从想法、计划、实现到验证的多段流程。它们不是几条提示词，而是在决定 Agent 按什么顺序工作、哪里必须停下来、什么证据才算完成。

**第二层：规格与变更资产。**

`OpenSpec` 和 `spec-kit` 更关心 spec、plan、tasks 这些工件如何产生、审阅和演进。两者都属于 Spec-Driven Development（规格驱动开发），但重点不同：++OpenSpec 偏变更生命周期，Spec Kit 偏组织级模板与治理。++

**第三层：可组合工程 Skills。**

`mattpocock/skills` 与 `addyosmani/agent-skills` 都可以挑单项能力接入，例如需求追问、TDD、调试、代码评审或来源核验。区别在于，前者更像作者日常使用的锋利工具箱，后者同时提供了从 `/spec` 到 `/ship` 的完整生命周期入口。

**第四层：上下文与执行编排。**

`gsd-core` 把重点放在 context rot：任务越长，主上下文塞得越满，输出质量越容易下降。它用 milestone、phase、fresh-context subagents 和持久状态文件维持长期执行。

这四层可以组合，却不能无脑叠加。%%最容易踩的坑，是同时安装两套“主流程”，让它们都来负责设计、计划、TDD 和验收。%% Agent 不会因此更稳，只会遇到两套触发规则、两份计划和两种“完成”定义。

![图：主流程、规格层、能力插件与上下文执行层](images/agent-workflow-repositories/02-layer-map.png)

---

## 1. Superpowers：给 Coding Agent 装上一套工程纪律

### 定位

[Superpowers](https://github.com/obra/superpowers) 的官方定义很直接：一套建立在可组合 Skills 之上的完整软件开发方法。它不是先给 Agent 一张任务清单，而是先改变 Agent 的行为顺序。

典型流程是：

```text
brainstorming
  → using-git-worktrees
  → writing-plans
  → subagent-driven-development / executing-plans
  → TDD
  → code review
  → finishing a branch
```

需求没说清，不写代码；设计没确认，不出实施计划；代码没验证，不宣布完成。**它管的是过程纪律。**

### 核心功能

- 用连续提问澄清目标，比较不同方案，再形成设计稿；
- 把设计拆成带精确路径和验证命令的细粒度计划；
- 用子 Agent 分任务执行，并做规格符合性与代码质量复核；
- 强制 TDD、系统化调试、完成前验证和分支收尾；
- 支持 Claude Code、Codex、Cursor、Gemini CLI、Copilot CLI、OpenCode 等多种宿主，但安装入口各不相同。

### 适用场景

个人使用时，它适合一个很具体的问题：你已经能让 Agent 写出代码，却经常在中途发现方向错了、测试是后补的、完成结论只靠一句“应该可以”。Superpowers 会把这些自由发挥换成检查点。

团队使用时，它适合统一工程动作，例如所有功能都先过设计确认，所有缺陷都先走根因定位，所有完成声明都附验证结果。&&如果团队缺的是“Agent 做事没有章法”，它通常比先上重型规格平台更对症。&&

### 不要用错

它不是需求中心，也不是跨仓库规格注册表。它的默认流程有明确观点，依赖 Git 分支、worktree、测试和评审条件。对于改一行配置、补一处文案这类任务，完整门禁可能偏重。

一句话选择：@@想先把 Agent 的工程习惯掰正，选 Superpowers。@@

---

## 2. OpenSpec：把每次改动变成可审阅的规格资产

### 定位

[OpenSpec](https://github.com/Fission-AI/OpenSpec) 是面向 AI Coding Assistant 的 SDD 框架。它当前主推 artifact-guided workflow，并明确强调 fluid、iterative、brownfield-friendly。

这不是一句宣传语。它的核心结构就是一次“变更”：

```text
/opsx:explore
  → /opsx:propose
  → proposal.md + specs/ + design.md + tasks.md
  → /opsx:apply
  → /opsx:archive
```

规格使用普通 Markdown，以 Requirement 和 WHEN/THEN Scenario 描述行为。人审计划，Agent 再写代码。

### 核心功能

- `explore` 在不创建正式变更前探索方案；
- `propose` 为一次改动生成提案、规格、设计和任务；
- `apply` 按任务实施，`archive` 归档变更并更新长期规格；
- expanded profile 还提供 verify、onboard、bulk-archive 等命令；
- Stores 可以把规划放到独立仓库，服务跨仓功能和共享需求。

这里有一条必须写清：!!OpenSpec Stores 当前仍是 beta。!! 如果团队要把它作为跨仓需求源，应先用非关键项目试点，别一上来就替换现有治理系统。

### 适用场景

个人可以把它当“改动账本”：每个功能为什么做、行为如何变化、技术上怎么落、最终归档到哪里，都留在仓库里。它对存量项目很友好，不要求从空仓库开始。

团队则可以围绕 `proposal/spec/design/tasks` 做 Git 评审。API、Web 和共享库跨三个仓库时，Stores 试图解决“一个变更、一个计划、多个代码库”的问题。

### 不要用错

OpenSpec 管好的是规格变化，不会自动替你补齐组织级测试制度、发布审批或项目管理。把它和执行型框架组合时，还要明确谁生成 `tasks`，否则很容易出现 OpenSpec 一份任务、另一个框架再生成一份。

一句话选择：@@想让每个变更都有可审阅、可追踪、可归档的规格，选 OpenSpec。@@

---

## 3. Matt Pocock Skills：不接管流程，只补你缺的那把工具

### 定位

[mattpocock/skills](https://github.com/mattpocock/skills) 的立场和前两者明显不同。README 直接批评了 GSD、BMAD、Spec Kit 这类“拥有整个流程”的方案，转而提供小型、可修改、可组合的 Skills。

我认为这是七个仓库里边界最鲜明的一个：**它不要求你换开发操作系统，只想把几个高频失误做成可重复动作。**

### 核心功能

- `grill-with-docs` 通过追问澄清改动，同时维护 `CONTEXT.md` 和 ADR；
- `to-spec`、`to-tickets` 把讨论转成规格与可追踪任务；
- `tdd`、`diagnosing-bugs`、`code-review` 分别约束测试、排障和评审；
- `domain-modeling` 与 `codebase-design` 强化统一语言和模块边界；
- `wayfinder` 用 Issue Tracker 中的决策任务规划超出单次会话的大块工作。

安装后，每个仓库运行一次 `/setup-matt-pocock-skills`，选择 GitHub、Linear 或本地文件作为 Issue Tracker，并配置 triage 标签和文档路径。官方还特别提醒：插件版与可编辑版不要同时安装，否则每个 Skill 会出现两份。

### 适用场景

个人开发者如果已有稳定流程，只是 Agent 不会追问、调试爱猜、代码评审太泛，这套工具很合适。挑一个 Skill，用在一个真实痛点上，成本很低。

团队可以把 `CONTEXT.md`、ADR、Issue 拆解和评审规则接入现有体系。但这里需要一点克制：这些 Skills 源自作者的工程习惯，%%团队应该 fork、固定版本并改成自己的规则，而不是把个人偏好原样升级为组织制度。%%

### 不要用错

它不是一套现成的全流程。选择自由意味着组合责任也在你手里：什么场景触发、文档归谁、升级怎么审，都需要自己定。

一句话选择：@@已有流程，只缺几项强工程能力，选 Matt Pocock Skills。@@

---

## 4. Spec Kit：把 SDD 做成组织可定制的生产线

### 定位

[GitHub Spec Kit](https://github.com/github/spec-kit) 同样做 SDD，但它比 OpenSpec 更像一套可治理、可扩展的组织模板系统。

它的主流程很规整：

```text
/speckit.constitution
  → /speckit.specify
  → /speckit.plan
  → /speckit.tasks
  → /speckit.implement
```

`constitution` 用来建立代码质量、测试、体验与性能等项目原则；后续 spec、plan 和 tasks 都受这些原则约束。

### 核心功能

- 分开描述 what/why 与技术实现，避免需求一开始就被技术方案绑死；
- 把规格转成计划、任务，必要时再转成 GitHub Issues；
- 用 `clarify` 补全含糊点，用 `analyze` 做跨工件一致性检查；
- 用 checklist 验证需求文字本身的完整性、清晰度和一致性；
- 用 Extensions 增加能力，用 Presets 覆盖模板与术语，用 Bundles 组合角色配置。

### 适用场景

个人使用时，它适合愿意完整实践 SDD 的开发者，尤其是新产品或边界复杂的功能。你会得到一条非常清楚的“原则—规格—计划—任务—实现”路径。

团队使用时，价值更大。Presets 可以承载组织的合规格式或领域术语，项目级 overrides 处理单仓例外，Bundles 则按角色装配能力。++如果目标是建立组织可复用的 SDD 标准，Spec Kit 比单纯复制几份 Markdown 模板更扎实。++

### 不要用错

它会生成更多正式工件。短任务或探索性原型未必需要走完整流程。测试、发布与跨仓需求所有权也不会凭空出现，仍要通过团队流程或扩展补齐。

一句话选择：@@想把 SDD 做成团队或组织标准，选 Spec Kit。@@

---

## 5. BMAD-METHOD：复杂项目需要的不只是“写代码”

### 定位

[BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) 覆盖的面最宽。它把 AI Driven Development 定义为整个交付过程：做什么、系统如何组织、随着认知变化如何调整，而不仅是实现代码。

它会按工作规模调整流程。明确的小改动可以直接进入构建；复杂项目则引入更深的产品、架构、UX、开发与测试视角，并用 brief、specification、architecture 等工件延续决策。

### 核心功能

- `bmad-build` 接收改动目标并选择合适路径，`bmad-help` 解释下一步和可选步骤；
- 支持新项目，也支持先对 established codebase 建立经过核验的上下文；
- 用专业角色视角暴露未说出口的产品与技术假设；
- 可以从头到尾使用，也可以只把 brief、spec 和 architecture 带入现有交付流程；
- 官方还提供 Builder、Test Architect、Loop、Game Dev Studio 等扩展模块。

### 适用场景

个人做一个长期产品时，常常同时兼任产品经理、架构师、开发和测试。BMAD 的价值，是让这些视角显式出现，而不是让 Agent 直接把模糊假设写进代码。

团队场景更典型：需求复杂、角色较多、存量系统历史长，而且“为什么这么设计”需要跨阶段保留。此时 BMAD 能提供比单一 spec 模板更完整的推演框架。

### 不要用错

说实话，它也是七套方案里学习成本较高的一类。角色、模块和工件都多。已有产品、架构、测试体系的团队，要先做职责映射；否则只是把现有会议和文档又复制一遍，名字换成了 Agent。

一句话选择：@@复杂产品需要多专业视角和持久决策上下文，选 BMAD。@@

---

## 6. Addy Osmani Agent Skills：从定义到发布的工程质量包

### 定位

[addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) 把高级工程师常用的流程、质量门禁和实践封装成 Skills。它既能整套运行，也能单项安装。

官方提供 8 个生命周期命令：

```text
/spec → /plan → /build → /test → /review → /ship
                    ↘ /webperf  /code-simplify
```

仓库当前列出 24 个 Skills：23 个生命周期 Skills，加一个负责路由的 `using-agent-skills`。

### 核心功能

- 需求访谈、想法收敛、规格驱动和任务拆解；
- 薄垂直切片、TDD、上下文工程和官方来源驱动开发；
- 测试、代码健康评审、Web 性能审计、代码简化与发布检查；
- `/build auto` 可在一次计划批准后连续实现，但仍保留逐任务测试与提交，并在失败或高风险步骤暂停；
- 支持整包接入，也可以只安装 `test-driven-development`、`interview-me` 等单个 Skill。

### 适用场景

个人想快速补齐工程门禁，可以从单个 Skill 开始；例如框架代码经常凭印象写，就引入 `source-driven-development`，合并前检查太松，就引入 review 能力。

团队想建立共享质量基线，也可以使用完整生命周期命令。对于存量仓库，官方 Adoption Guide 给的是 incremental、verification-first 路径。这一点我赞同：&&先证明一个门禁真的减少返工，再扩大覆盖范围。&&

### 不要用错

如果你已经在用 Superpowers、Spec Kit 或 BMAD 作为主流程，不要再把 Addy 的整套生命周期同时打开。挑缺失能力即可。另外，官方已记录一个具体限制：通过 `npx` 单独安装某个 Skill 时，仓库级 `references/` 不会一并复制，补充清单可能不可用。

一句话选择：@@想要可整套、也可单点接入的生产级工程 Skills，选 Addy Osmani Agent Skills。@@

---

## 7. GSD Core：专门处理长任务里的上下文腐化

### 定位

[GSD Core](https://github.com/open-gsd/gsd-core) 是轻量的 meta-prompting、上下文工程和 SDD 系统。它盯着一个很实际的问题：会话越长，研究、计划、日志和实现细节全挤进主上下文，Agent 的判断质量开始下滑。

它把每个 milestone 切成五步：

```text
Discuss → Plan → Execute → Verify → Ship
```

重研究、规划和执行交给 fresh-context subagents，主会话只保留关键状态。`STATE.md`、`CONTEXT.md` 等工件跨会话延续信息。

### 核心功能

- 每个 phase 先讨论决策，再规划、执行、验证和交付；
- 规划会检查任务是否能装进一份新上下文；
- 执行按 parallel waves 展开，每个执行者从干净上下文开始；
- 验证阶段走查真实结果，发现问题后生成修复计划；
- `/gsd-new-project` 处理新项目，`/gsd-onboard` 接入存量仓库。

### 适用场景

个人使用时，它适合一个功能已经明显超出单次会话容量，需要跨多天、多个阶段持续推进的情况。你不再指望一段越来越长的聊天记录维持全部记忆。

团队可以把 milestone/phase 当成交付节奏，让不同执行者在独立上下文中并行推进，再在 Verify 阶段汇合。前提是代码所有权、合并策略和人工审批边界已经明确。

### 不要用错

短任务没有必要支付 subagent 编排和状态工件的成本。官方描述的 fresh `200k-token` context 也是当前流程设定，不能推导为所有宿主都有相同窗口或并发能力。

一句话选择：@@主要痛点是长任务的上下文腐化与分阶段执行，选 GSD Core。@@

---

## 横向对比：别打总分，看缺口

下表里的“约束”和“成本”是我根据默认流程的工件数量、门禁、角色与 subagent 依赖做的判断，不是官方评级。

| 仓库               | 主要解决什么           |  约束 | 接入成本 | 更适合谁               | 最有辨识度的产物                        |
| ------------------ | ---------------------- | ----: | -------: | ---------------------- | --------------------------------------- |
| Superpowers        | Agent 工程纪律         |    高 |       中 | 个人、小团队           | 设计稿、细粒度计划、验证结果            |
| OpenSpec           | 变更规格生命周期       |    中 |    低—中 | 个人到跨仓团队         | proposal、specs、design、tasks、archive |
| Matt Pocock Skills | 按需工程能力           | 低—中 |       低 | 资深个人、小团队       | CONTEXT、ADR、tickets、评审结果         |
| Spec Kit           | 组织级 SDD 模板与治理  | 中—高 |       中 | 团队、组织             | constitution、spec、plan、tasks         |
| BMAD               | 产品到交付的自适应流程 |    高 |       高 | 复杂项目、多角色团队   | brief、specification、architecture      |
| Addy Agent Skills  | 全生命周期质量门禁     |    中 |    低—中 | 个人、工程团队         | PRD、计划、测试、review、ship 检查      |
| GSD Core           | 长任务上下文与阶段执行 | 中—高 |       中 | 复杂个人项目、并行团队 | STATE、CONTEXT、phase plan、PR          |

![图：约束与接入成本为作者判断，能力依据各仓库官方资料整理](images/agent-workflow-repositories/05-comparison.png)

这张表里没有“全能冠军”。OpenSpec 比 Superpowers 更会管理变更规格，不等于更会约束 TDD；Matt 的 Skills 更轻，不等于能替代 BMAD 的多角色推演；GSD 更擅长长任务，也不意味着每个需求都该开一批 subagents。

![图：按真实痛点选择，而不是按热度选择](images/agent-workflow-repositories/03-decision-tree.png)

---

## 个人怎么选

### 你刚开始规范 Coding Agent

先用 **Superpowers**。它能最快暴露“没澄清就开写、没验证就收工”这类行为问题。觉得整套太重，再退到 Addy 或 Matt 的单项 Skills。

### 你已有自己的流程，只缺局部能力

选 **Matt Pocock Skills** 或 **Addy Agent Skills**。前者偏个人化、可改造的工程工具；后者覆盖面更完整，也更方便建立从 spec 到 ship 的统一入口。

### 你在维护长期存量项目

需求变更经常丢失，优先 **OpenSpec**；会话太长、阶段太多，优先 **GSD Core**。一个管变更工件，一个管执行上下文，不是同一道题。

### 你一个人承担复杂产品的多种角色

考虑 **BMAD**。当问题不只是“怎么实现”，而是“做什么、架构如何承载、测试如何证明”，多专业视角才有价值。

## 团队怎么选

### 小团队想统一 Agent 的工程动作

首选 **Superpowers** 或 **Addy Agent Skills**。前者流程观点更强，后者更容易按 Skill 渐进接入。二选一做主流程，不要全量叠加。

### 团队想让需求、设计和实现对得上

偏变更管理和 brownfield，选 **OpenSpec**；偏组织原则、模板、角色 Bundle 和扩展，选 **Spec Kit**。

### 项目复杂，产品、架构、UX、测试都要参与

选 **BMAD**。但先画出现有角色与 BMAD 角色的映射表，明确哪些工件沿用、哪些停止维护。

### 任务跨阶段、跨会话，还要并行执行

选 **GSD Core**。它的核心卖点不是“又一套 spec”，而是 fresh-context subagents、phase loop 和跨会话状态。

这也是我的最终判断：**个人选择看最痛的一处，团队选择看谁拥有流程。** 前者可以从一个 Skill 开始，后者必须先定唯一主引擎。

---

## 三套组合，够用了

![图：轻量、中量、重度三档组合与职责边界](images/agent-workflow-repositories/04-combination-levels.png)

### 轻量：一个主流程 + 一个单点 Skill

```text
Superpowers
  + source-driven-development（只负责官方资料核验）
```

适合个人和 3—8 人小团队。Superpowers 负责设计、计划、实现和验证；额外 Skill 只补一个明确缺口。不要再安装另一套 `/spec → /plan → /build`。

### 中量：规格资产 + 工程执行

```text
OpenSpec
  + Superpowers（或 Addy Agent Skills，二选一）
```

适合存量项目和多仓变更。OpenSpec 是规格事实源，执行框架负责 TDD、调试与评审。关键约定只有一条：`proposal/spec/design` 归 OpenSpec，实施任务只保留一份。

### 重度：复杂项目治理 + 长任务执行

```text
BMAD 或 Spec Kit（二选一）
  + GSD Core 的阶段与上下文策略
  + 少量专项 Skills
```

适合长期、多人、多阶段项目。BMAD 偏多专业视角，Spec Kit 偏组织 SDD 治理；GSD Core 处理 phase 与上下文。这个组合不能直接“安装即用”，必须先做职责映射和小范围试点。

我不建议一开始就上重度组合。先拿一个真实功能跑完完整周期：记录触发了哪些规则、生成了哪些工件、哪道门禁真的挡住问题、哪份文档没人看。^^删掉无效步骤，比再装一个热门仓库更有价值。^^

---

## 选型落点

这 7 个仓库真正提供的，不是七种更长的提示词，而是七种不同的控制面：

- Superpowers 控制工程纪律；
- OpenSpec 控制变更规格；
- Matt Pocock Skills 提供可插拔工程动作；
- Spec Kit 控制 SDD 模板与组织原则；
- BMAD 管理复杂项目里的多专业决策；
- Addy Agent Skills 提供完整质量能力包；
- GSD Core 控制长任务的上下文与阶段执行。

选型时，先写下团队当前最贵的一次返工来自哪里。需求理解错了？规格漂移了？Agent 跳过测试？长会话失控？答案会比 Star 数更有用。

**那么问题来了：**  
如果只能先治理一件事，你会选 A：让 Agent 严格按工程流程做事，还是 B：让需求、设计、任务和代码始终对得上？欢迎在评论区留下 A 或 B，再补一句你正在用的 Coding Agent。

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
