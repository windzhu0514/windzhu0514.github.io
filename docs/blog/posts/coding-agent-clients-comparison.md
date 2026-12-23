---
title: "多 Agent 管理与编排：六款工具怎么选"
description: "同一个仓库里，两个 Coding Agent 各改一块代码。切到手机后，你能继续其中一个任务，还是只能看进度？"
date: 2026-10-14
categories: ["AI", "效率技巧", "工程实践"]
tags: ["AI编程", "Agent", "多Agent", "T3 Code", "Orca", "Codex"]
authors:
  - James Li
draft: false
---

# 多 Agent 管理与编排：六款工具怎么选

> 同一个仓库里，两个 Coding Agent 各改一块代码。切到手机后，你能继续其中一个任务，还是只能看进度？

Orca 默认给工作区建 Git worktree；Paseo 可以选普通目录或 worktree，但会话必须挂在项目下。T3 Code 则允许直接开一个无项目对话，临时查个问题不用先建项目。这些差异比「支持多少种 agent」更容易影响日常操作。

这篇比较六款工具，先分清两件事：「管理」是能同时开、找回和接手续跑多个任务；「编排」是由谁拆任务、派给哪个 agent、结果怎么交接。六款工具其实站在不同层级——ADE 工作台、常驻 daemon、对话控制面、第一方模型宿主、IM 桌面和可视化工作流工作区——并不完全是同层硬碰硬。

先看一张总览图建立全局地图；前六节只讲每款最拉开差距的能力和真实边界，完整的十六项对照留在第七节查表。

<!-- more -->

![六款多 Agent 工具一图速览，对照站位、组织粒度、隔离方式、远程与主要边界](images/coding-agent-clients-comparison/six-tools-overview.png)

_六款工具的站位与核心差异速览，详表见正文第七节。_

---

## 一、Orca：给 agent 的完整工作台

**站位**：++ADE（Agent Development Environment）++，MIT 开源，覆盖 macOS / Windows / Linux 桌面与 iOS / Android 伴生 App。它把「并行跑多个 agent」做成一个完整 IDE，worktree 是一等公民。

![Orca 的新建 worktree 窗口，可选择项目、运行机器和 agent](images/coding-agent-clients-comparison/orca-parallel-worktrees.png)

_Orca 新建 worktree 时，可以选项目、运行机器和 agent。图片来源：[Orca 官方 GitHub](https://github.com/stablyai/orca#readme)。_

- **工作区多开与并行隔离**：采用「项目 → 工作区」结构，默认新建 Git worktree 并从默认分支切新分支；==一个工作区里能同时开多个对话、多个 agent 原生 CLI 和多个终端窗口==。一个 prompt 可以扇出给 5 个 agent，各跑各的 worktree，比完 diff 取赢家，还能在 AI diff 上直接写行内批注发回给 agent。内置 WebGL 终端（无限分屏、重启保留 scrollback）和真实 Chromium（Design Mode 点页面元素直接把 HTML、CSS 和截图喂给 agent），另有 `orca-computer-use` 覆盖没有 CLI 或 API 的桌面操作。
- **Agent 生态、Bot 与 Markdown 记忆**：预置 Claude Code、Codex、Cursor CLI、Gemini、Copilot、OpenCode、Pi，官方口径是「只要能在终端里跑就能接」，支持列表覆盖 Grok、Kimi、Qwen Code、DeepSeek Harness、Goose、Devin 等 30 余种 CLI agent。GitHub 和 Linear 是原生面板，可直接从 issue 起工作区、审 PR；也支持把自主 Bot 接到 ++Slack、GitHub、Linear++ 派活并在原线程返回结果，Bot 的行为规范和持久记忆直接落盘为 `SOUL.md` 和 `MEMORY.md`，可读可改。定时任务走 `orca automations`，结构化多 agent 编排（`orca orchestration`）在 Settings → Experimental 中开启，`orca` CLI 甚至允许 agent 反过来脚本驱动工作台。
- **远程、移动端与配置复用**：远端有三条路——SSH worktree（自动重连、端口转发）、Remote Orca Server（beta，建议走 Tailscale）和独立云 VM（本地笔记本休眠后 agent 仍可继续跑）。手机伴生 App 定位 read-mostly，但实际能新建工作区、开终端、跑 Quick Commands（含 Agent Prompt）、审阅并提交代码，配对走 Orca Relay 免端口转发，能把所有 host 的 worktree 汇总成一个列表。Skill 可用 `orca skills` 批量装到多个 agent 并共享 `.agents/skills`，MCP 在 Settings → Integrations 统一配，历史会话可扫描磁盘后调用原 CLI 续接。
- **主要边界**：没有独立的无项目会话；%%默认给新启动的 agent 预填跳过审批的参数（`--dangerously-skip-permissions`、`--yolo` 之类）%%；桌面打包版默认采集匿名使用统计（不含 prompt、源码和仓库名），可通过 `DO_NOT_TRACK=1` 或 `ORCA_TELEMETRY_DISABLED=1` 关闭。

---

## 二、Paseo：daemon 为中心的编排台

**站位**：++开源常驻 daemon 编排台++（Apache-2.0，LICENSE 含第三方组件例外）。桌面、手机、网页和 CLI 不是四套产品，而是连向同一个 daemon 的四种客户端。

![Paseo 桌面端工作空间与移动端会话](images/coding-agent-clients-comparison/paseo-workspace.png)

_Paseo 桌面端并排显示工作空间、会话和代码改动，右下角是移动端会话。图片来源：[Paseo 官方 GitHub](https://github.com/getpaseo/paseo#readme)。_

- **三层结构与跨机子代理**：采用「项目 → 工作空间 → 会话」三层，工作空间必须挂在项目下，可选 `local` 或 `worktree`（细分 branch-off / checkout-branch / checkout-pr）；==一个工作空间里可同时开多个会话、多个 agent 原生 CLI 和多个终端窗口==。每会话绑一个 provider 和模型，官方 README 列出 Claude Code、Codex、Copilot、OpenCode、Pi、Antigravity、Muse Code。最有辨识度的是子代理能力——任意 agent 都能通过 CLI 或 MCP 调 `create_agent`，&&跨 provider、跨机器、跨工作空间都不影响父子关系，且父子之间还能继续发消息&&。
- **定时、多机与原生移动端**：定时任务拆成两种，`schedule` 按 cron 起全新 agent，`heartbeat` 按 cron 把提示送回已有会话。桌面端在 `Settings → Add host` 填 `ssh://` 即可同时纳管本机内置 daemon 和多个远端 daemon（也支持 Docker 形态）。手机端是完整原生 App，走端到端加密 relay（默认关闭需手动配对）或 Tailscale 直连，能直接起新 agent、看 diff、跑脚本。`history` 插件可按原生 session id 续接 Codex、Claude Code、OpenCode 的历史会话（含归档与外部启动的会话）。
- **实测坑点与边界**：没有无项目会话入口；%%实测新建内置终端时不会自动切到当前项目目录%%；Hub 只支持从 GitHub / Slack / Discord 事件触发，并非 IM 内对话；MCP 按 agent 生命周期配、没有统一 Skill 面板；项目目前由单人开发维护。

---

## 三、T3 Code：按对话组织任务

**站位**：++开源 agent harness 控制面++（Electron 桌面、网页与 iOS / Android，背后运行本机 `t3` 服务）。不碰模型也不转售 token，专门统一调度本机已登录的各类 agent。

![T3 Code 的桌面端对话与 Lineage 面板](images/coding-agent-clients-comparison/t3-code-desktop.png)

_T3 Code 在主对话里显示子 agent 的运行状态，右侧 Lineage 面板列出各子对话。图片来源：[T3 Code 官网](https://t3.codes/)。_

- **轻量两层与高频交互**：结构只有「项目 → 对话」两层，新建对话时按需建 worktree；支持 **No project** 无项目会话（落到 `~/.t3/scratch/` 按日期和首句命名）。每条对话独立选 agent 和模型，==中途可直接切换==。`Usage → Limits` 面板里，Codex 和 OpenCode Go 的订阅额度已实测可见；官方文档还列出 Claude Code、Cursor、Grok Build、Antigravity 与 Muse Code（各有登录或运行条件，手机小组件仅显 Codex 和 Claude；账号额度与 Usage 里的 token、估算成本不是一回事）。
- **Side chat、手机终端与多路由远程**：**Side chat（侧边聊天）**很实用——敲 `/side` 或 `/btw` 起一条继承上下文、共用目录的旁支，主对话继续跑，旁支首次回复前会先确认是否改文件或跑命令，空闲后用 **Bring back** 把结果带回主线。==手机端对话里也能直接开终端、查看项目文件==；输入框敲 `/` 调出命令面板（`/model`、`/code-review`、`/verify` 等）；`t3.json` 可配 `runOnSettle` 在结算时跑清理；`Settings → Scheduled tasks` 支持按项目和机器定时跑任务；权限分 Supervised / Auto-accept edits / Auto / Full access 四档按对话生效。多机方面可连多个 environment，同一机器挂 LAN、Tailscale、公网、SSH、T3 Connect 多条路由按速度自动切换，换 Wi-Fi 不用改地址；Android 稳定版在 Google Play，beta APK 在 GitHub Releases。
- **协作、导入与工具桥**：子 agent 跑在独立子对话里并在 Lineage 面板追踪，但子对话不能直接收消息，后续指令得发给父对话。历史导入覆盖 Claude Code、Codex、Pi（桌面首次启动及 `/welcome`，`t3` CLI 不支持，网页版 `/welcome` 以当前版本实测为准；Claude 侧 `/t3` 只能带单个会话）。T3 通过自带 MCP 桥向不同 provider 共享内置工具（未见统一配任意第三方 MCP 的界面），Skill 自动发现 Claude / Cursor / Antigravity 目录并支持受管同步。
- **数据采集争议与关闭方法**：2026 年 11 月下旬，社区审计源码（`Identify.ts` 等）引发了一次不小的信任风波。争议集中在三点：早期官网曾写过「No telemetry. Unless you opt in」（年中撤下），但自 2026 年 3 月起产品使用遥测默认开启，向 `ingest.t3.codes`（转发至 PostHog）上报 provider、模型、推理强度、权限模式、耗时与 token 计数；代码还读取了本机其他工具的鉴权文件——Codex 的 `~/.codex/auth.json` 和 Claude Code 的 `~/.claude.json`——提取账号标识做 SHA-256 哈希去重；T3 Connect 远程诊断则通过 OpenTelemetry 向 Axiom 上报连接时序、路径和错误类型，而桌面端当时没有显眼开关。公允地说，官方文档（`docs/user/telemetry.md`）与独立审计都确认，&&提示词、回复文本、源码文件内容和明文 API Key 并没有被采集&&；风波后项目方移除了读取第三方鉴权文件的逻辑并补齐了文档。如果在意数据外发，配置好环境变量并**彻底重启桌面端或服务**就能关掉：

```bash
# 1. 关闭产品使用遥测（DO_NOT_TRACK=1 优先级更高）
# macOS / Linux 写入 ~/.zshrc 或 ~/.bashrc 后重启应用；Windows 在用户环境变量中添加同名键值
export T3CODE_TELEMETRY_ENABLED=false
export DO_NOT_TRACK=1

# 2. 同时关闭 OpenTelemetry / Axiom 连接诊断追踪
export T3CODE_OTEL_SDK_DISABLED=true
# 或通用变量：export OTEL_SDK_DISABLED=true
```

手机端可在 `Settings → About T3 Code → Diagnostics` 分别关闭崩溃报告与连接追踪；企业环境可在托管策略里设 `"telemetry": false`。另外注意两点边界：项目仍处早期（README 自称 Expect bugs）；MIT 许可只覆盖源码，不含 T3 Tools 商标与品牌，分发 fork 必须改名并声明非官方。

---

## 四、ChatGPT 桌面版：官方模型的一体化

**站位**：++第一方闭源宿主++，把 Codex 官方模型、云任务、定时任务和手机端做成一条线。

![ChatGPT 桌面版的 Codex 侧栏，显示置顶项目和最近对话](images/coding-agent-clients-comparison/chatgpt-codex-desktop.png)

_ChatGPT 桌面版的 Codex 侧栏：置顶项目下列出对话，最近对话单独显示。图片来源：[OpenAI Codex 官网](https://chatgpt.com/codex/)。_

- **一体化体验与最细的记忆控制**：采用「项目 → 对话」两层，既支持普通项目也支持绑定本地目录的 local project，并允许随时开无项目对话。Git 仓库新对话可选 Worktree 和起始分支，并用 **Handoff** 在普通目录和 worktree 之间双向转移对话及改动；内置子代理（单会话层级派生，桌面端可看子线程，CLI 用 `/subagents` 切换，自定义放在 `.codex/agents/`）；集成终端的输出也会留在对话里。侧栏 Scheduled 可按任务选模型和 reasoning effort，Git 仓库任务可跑在独立后台 worktree。`/memories` 是六款里控制最细的记忆层，能指定外部上下文不写入记忆。导入支持从 Claude Code、Claude Cowork、Cursor 迁移（CLI `/import` 覆盖 Claude Code 与 Cursor）。
- **实测边界与踩坑**：桌面端 `Settings → Connections` 可加 SSH host，在远端拉起 `codex app-server`，但要求远端登录 shell 的 PATH 里有 `codex`，否则会卡在 bootstrap 阶段（`openai/codex` issue #22757、#26757）；本地定时任务仍要求电脑醒着且应用开着。对多模型用户最痛的一条：%%在我实测的自定义模型配置下，手机 Codex 可以回复已有会话，但不能用自定义模型新开对话%%（issue #33054、#39188）。此外 MCP（`config.toml`）和 Skill 虽在 Codex 内统一，但不跨 provider。

---

## 五、AionUi：把 agent 塞进聊天软件

**站位**：++Apache-2.0 开源本地 Cowork 桌面++（自定位 24/7 Multi-AI Agent Desktop）。不围着写代码做，核心是把常驻 agent 塞进随时能打开的聊天窗口和 IM 里。

![AionUi 桌面首页，左侧是团队、项目和对话，中央是 agent 选择和输入框](images/coding-agent-clients-comparison/aionui-desktop.png)

_AionUi 把团队、项目和对话放在侧栏，首页可以选 agent 或 Assistant。图片来源：[AionUi 官方 GitHub](https://github.com/iOfficeAI/AionUi#readme)。_

- **零配置内置引擎 + 统一 MCP 与 Team 模式**：自带 `aionrs` 引擎，装完填 API key 就能跑，不装外部 CLI 也能用；本机装了 Claude Code、Codex、Qwen Code 等 CLI 会自动检测并通过 ACP 接入。桌面端有 Projects 关联工作目录，默认以对话为主。多 agent 走 **Leader / Teammate** 形态，共享同一工作目录并通过异步 mailbox 和共享任务板交接，每个 Teammate 可单独选 backend、模型、指令，并各自挂 MCP 与三层 Skill，权限确认也各自弹窗。++MCP 统一管理++是它的长项，能按每个 agent 的能力注入或同步对应 transport；定时任务支持 cron、固定间隔与一次性触发，可续原对话或每次新建。
- **实测边界与踩坑**：==界面上没有订阅额度读数==；未见 Git worktree 隔离，也不支持导入其他 agent 的历史会话；没有应用内终端视图（工作区需外部终端打开，ACP 输出以消息块显示）。远程靠 `--webui` / `--remote`（端口 25808，跨网配 Tailscale，可 systemd / LaunchAgent / Docker 常驻），公开渠道无商店原生 App（仓库里的 Expo 工程未列为正式渠道）。重点区分两点：%%WebUI 和 IM 都只连运行 AionUi 的单台机器，没有多机管理台%%；聊天软件方面我实测过微信可用，但%%微信只能继续已绑定的那条对话，不能新开会话%%（手机浏览器 WebUI 可新开）。测试版频道页列了 Telegram、Slack、Discord、飞书、钉钉、微信与标「即将上线」的企业微信，与[官方 README](https://github.com/iOfficeAI/AionUi#readme) 的上线标注不完全一致，其余渠道接入前以当前版本为准。

---

## 六、Ekko Studio：一体化多 Agent 工作区

**站位**：++本地优先的全能协作工作区++（原名 Hermes Studio / Hermes Web UI）。桌面、自托管 Web、CLI、Docker、自有 App 形态齐全，把单聊、群聊、可视化工作流、IM、语音和文件预览塞进同一个界面。

![Ekko Studio 的三节点可视化工作流，最后一个节点开启人工审批](images/coding-agent-clients-comparison/ekko-studio-workflow.png)

_Ekko Studio 的三步工作流示例：调研、更新文档、人工复核，最后一步开启审批。图片来源：[Ekko Studio 官方截图说明](https://github.com/EKKOLearnAI/ekko-studio/blob/main/docs/screenshots/overview/README.md)。_

- **群聊、可视化审批流与 10 个 IM 渠道**：内置 Ekko Agent、Hermes Agent 并集成 14 种 Coding Agent（合计 16 个）。它没有「项目 → 工作区」分层，而是用工作目录加 **Profile（配置与权限档案）** 组织：支持单聊、++多 Agent 群聊房间++（`@` 提及路由、上下文压缩）、++Vue Flow 可视化工作流++（条件、循环、人工审批门、预算、重跑、回放）以及按 Profile 隔离的 Kanban 与 Cron。内置 Web 终端（node-pty + xterm）和覆盖 HTML、PDF、Office、源码的文件浏览器（可连 local / Docker / SSH / Singularity）；自带持久记忆、用户笔记与托管 MCP Server 自动注入，并统一接入 Telegram、Discord、Slack、WhatsApp、Matrix、飞书、钉钉、QQBot、微信、企业微信共 10 个聊天平台。
- **边界与商用门槛**：没有 Git worktree（Profile 隔离的是配置权限，不是分支代码）；未见多机管理台和历史会话导入入口；移动 App 走局域网或云中继（需云端签名），官方说明未明确手机新建会话，暂按未核实处理。商用前务必看清许可：%%BSL-1.1 不是 OSI 意义上的开源，个人、教育、研究等非商业用途免费，商业使用需单独授权，2029-05-10 起转 Apache-2.0%%。

---

## 七、机制对照与十六项总表

上面的界面截图能看出长得像不像，但真正决定日常顺不顺手的两条分界线藏在架构里：

![六款工具的组织粒度三档与远程接管三条链路对照](images/coding-agent-clients-comparison/architecture-layers.png)

_读图看两条线：上半部分区分「三层工作区 / 两层对话 / 目录与 Profile」，决定每天切任务的粒度；下半部分把「多机管理」和「单机远程入口」拆开，多接几个 IM 不等于多管几台机器。_

下面保留完整十六项对照方便查表。「多机管理」指能添加并切换多个运行 agent 的主机，远程访问单台机器或 SSH 浏览文件不算同一件事；「未核实」也不等于不支持。

| 需求维度 | Orca | Paseo | T3 Code | ChatGPT 桌面版 | AionUi | Ekko Studio |
|---|---|---|---|---|---|---|
| 对话选 agent / 模型 | 支持 30+ 终端 CLI agent | 每会话选 provider / 模型 | 可中途切换；有订阅额度面板 | Codex；自定义模型有移动端限制 | 内置 `aionrs`；可接外部 CLI，无额度面板 | 对话选 agent；工作流逐节点选模型 |
| 项目组织容器 | 项目 → 工作区，可多开 | 项目 → 工作空间 → 会话 | 项目 → 对话 | 项目 → 对话 | Projects 可关联目录 | 工作目录与 Profile |
| Git worktree | 默认使用 | 可选 | 每对话可建 | 支持，含 Handoff | 未见 | 无；Profile 隔离配置 |
| 无项目会话 | 无 | 无 | 有 | 有 | 有 | 有 |
| 多 agent 协作 / 编排 | 工作区并行；实验编排；Bot 派活 | 子代理；父子可续聊 | 子对话；另有 side chat | 内置子代理 | Leader / Teammate | 群聊、可视化工作流 |
| 内置终端 | 有（WebGL 无限分屏） | 有（不自动切目录） | 有，含手机端 | 有 | 无，可外部打开 | 有，Web 终端 |
| 定时 / 后台任务 | Automations | Schedule / Heartbeat | 按项目和机器 | Scheduled | 续原对话或新开 | Cron / Kanban |
| 权限与审批 / 遥测 | 默认预填跳过审批；匿名遥测可关 | 有权限模式 | 四档按对话；默认遥测需环境变量关闭 | 审批与沙箱 | 按 agent 权限；Team 审批 | 管理员权限；工作流审批门 |
| 多机管理 | SSH / Remote Server / 云 VM | 多个 daemon | 多个 environment | 可加 SSH 主机 | 无多机管理台 | 未见多机管理台 |
| 远程查看与对话 | SSH / Remote / 云 VM；手机可接手 | Relay 或私网直连 | T3 Connect 或直连多路由 | 手机 Codex；桌面 SSH | WebUI / IM | 自托管 Web；App 可接手 |
| 移动端形态 | 伴生 App | 原生 App | 原生 App / 网页；能看文件 | ChatGPT App 的 Codex | 手机浏览器 / IM | 自有 App |
| 从远程 / 手机发起新会话 | 可建工作区、起 agent | 可起 agent | App / 网页都可新建 | 可新建；自定义模型受限 | WebUI 可；微信实测不可 | 未核实 |
| 聊天软件接入 | Slack Bot 派活；另接 GitHub / Linear | Hub 事件触发，非 IM 对话 | 无 | 无 | 实测微信可用；其他看版本 | 10 个渠道，含微信、飞书、钉钉 |
| 记忆管理 | Bot Markdown 记忆（`SOUL.md` / `MEMORY.md`） | 由 provider 管理 | 由 agent 管理 | `/memories` 与外部写入控制 | 由 agent 管理 | 持久记忆、笔记、Profile 管理 |
| Skill / MCP 统一管理 | Skill 批量装；MCP 有配置页 | MCP 按 agent 配 | 共享自带 MCP；自动发现 Skill | Codex 内统一，不跨 provider | MCP 统一管理；Skill 按 Assistant 配 | 按 Profile 管理，不跨 Profile |
| 导入历史会话 | 扫描历史，用原 CLI 续接 | Codex / Claude Code / OpenCode | Claude Code / Codex / Pi | 桌面导入；CLI `/import` 范围不同 | 不支持 | 未查到入口 |

> 许可口径：Orca 是 MIT；T3 Code 源码 MIT（不含 T3 Tools 商标）；Paseo 是 Apache-2.0（LICENSE 含第三方组件例外）；AionUi 是 Apache-2.0；ChatGPT 桌面版闭源；Ekko Studio 是 BSL-1.1（非商业用途免费，商业使用需授权，2029-05-10 转 Apache-2.0）。
>
> 事实边界：表格依据 2026 年 11 月官方文档、源码与仓库核对（含 [T3 Code 用量](https://github.com/pingdotgg/t3code/blob/main/docs/user/usage.md) 与 [遥测说明](https://github.com/pingdotgg/t3code/blob/main/docs/user/telemetry.md)、[Orca 仓库](https://github.com/stablyai/orca)、[Codex worktree](https://learn.chatgpt.com/codex/environments/git-worktrees)、[AionUi README](https://github.com/iOfficeAI/AionUi#readme) 和 [Ekko Studio LICENSE](https://github.com/EKKOLearnAI/ekko-studio/blob/main/LICENSE)）。部分移动端、终端和微信行为来自本机实测，六款工具的实测深度不一，迭代很快，选型前以当前安装版本为准。

---

## 八、如何选择

先按场景对号入座，再用后面的三步实操筛掉不顺手的选项。

| 你的情况 | 建议优先看 | 理由 |
|---|---|---|
| 同一仓库并行跑多方案、看 diff 批注、用 Bot 接研发流程 | **Orca** | 默认 worktree、5 路扇出、云 VM 与 Slack / GitHub / Linear Bot 最齐；注意终端优先和默认跳过审批 |
| 多台服务器常驻跑任务，需要跨机跨模型派生子代理 | **Paseo** | daemon 架构清晰，父子代理可续聊，手机原生 App 完整 |
| 按「项目 → 对话」切任务，想中途换模型并重视手机接手 | **T3 Code** | 两层结构轻、有 Side chat，手机能看文件开终端；部署前按需配环境变量关遥测 |
| 主力用 Codex 官方模型，看重精细记忆和一体化省心 | **ChatGPT 桌面版** | worktree、定时任务、`/memories` 与手机 Codex 打通；自定义模型手机端有新开限制 |
| 想在微信里随时找 agent，还要统一管多个 CLI 的 MCP | **AionUi** | 内置引擎零配置、MCP 统一同步、实测微信可用；无多机管理台和内置终端 |
| 需要多 Agent 群聊、带人工审批门的可视化流水线与多 IM 入口 | **Ekko Studio** | 群聊 + Vue Flow 审批流 + 10 个渠道齐全；商用前先确认 BSL-1.1 授权 |

### 先看任务需要哪一层

- **一个任务对应一份代码改动**：看能不能给任务单独建 Git worktree，最后怎么审 diff、合回主分支。Orca 默认用 worktree，Paseo、T3 Code 和 ChatGPT 桌面版按任务选用。
- **一个任务里要开多个会话和终端**：看工作区能不能把它们装在一起。Orca 和 Paseo 有专门的工作区层；T3 Code 直接按项目挂对话，少一层要维护的结构。
- **只是问问题、跑临时脚本或做非代码任务**：看能否直接开对话，不必给每件事建项目。T3 Code 的 No project、ChatGPT 桌面版、AionUi 和 Ekko Studio 都能这样用。

再用硬条件淘汰：终端要开在应用里还是外部也行？旧历史扫得到就够，还是要带进新客户端续聊？跨 agent 共享配置要把 Skill 和 MCP 分开验——Orca 能批量装 Skill，AionUi 能集中管 MCP，T3 Code 的 MCP 桥主要共享自带工具。对数据外发敏感的团队，把默认遥测和闭源后端也拉进清单；商用前再盯一眼许可，尤其是 Ekko Studio 的 BSL-1.1。

**Worktree 分开的是 Git 检出目录，不是运行环境。** 两个任务各跑一个 worktree，仍可能抢同一个端口、共用数据库，或读到同一份本机凭据。需要隔离系统依赖或运行不可信代码时，必须另配容器或虚拟机，按风险限制文件、网络和凭据访问。

### 再看要不要让 agent 互相交接

- **层级派生**：主 agent 拆任务、子 agent 回结果。Paseo、T3 Code、Codex 和 AionUi 都有类似形态；选之前先看子 agent 能否收后续指令，以及能否跨 provider 或跨机器运行。
- **对等 / 群聊**：适合多个角色围绕同一方案评审。Ekko Studio 的群聊接近这种形态，可用 `@` 指定谁来回答，但同在一间房不等于会自动达成一致。
- **并行会话**：想对照两个实现、自己审 diff，各开一份会话和 worktree 就够了，不必先搭编排流程。Orca 的 worktree 扇出适合这类任务。
- **角色化流水线**：调研、实现、复核有固定顺序，或必须经过人工审批时，再看 Ekko Studio 的可视化工作流，或 Orca 的 Bot 与实验编排。

子 agent 越多，上下文传递、模型用量和人工复核成本也会跟着涨。任务有大量先后依赖时先用单会话；能独立验收时再交给多个 agent 并行。

### 最后用手机和真实仓库试一次

1. **看任务在哪里跑。** Orca 可以只把工作区放到 SSH 主机，也可以让 Remote Orca Server 或云 VM 持有运行时；Paseo 要先在目标机器起 daemon，T3 Code 连运行 `t3` 服务的环境。AionUi 的 WebUI 和 IM 访问的都是同一实例，多几个消息渠道也不会多管几台主机。
2. **分别验证接手续跑和新开任务。** 用手机打开一个正在跑的任务，试看 diff、回消息或审批，再新开一条会话，确认能选到需要的工作目录和模型。ChatGPT 桌面版自定义模型的限制，往往到第二步才暴露；AionUi 的微信和手机 WebUI 也要分开测。
3. **换个网络再连一次。** 试一下设备掉线，或者从 Wi-Fi 切到移动网络后能否恢复。T3 Connect 和 Orca Relay 可以省掉手工端口转发，但执行任务的机器仍需在线。

准备长期用，就拿一条旧会话做恢复测试，确认历史、配置和改动都能导出或用原 CLI 找回。T3 Code 仍在早期，Paseo 由一人维护，Ekko Studio 另有商用许可限制，这些都会影响你愿意投入多少迁移成本。

我每天大多按「项目里的一个对话」切任务，偶尔用 worktree，手机主要看进度、回一句，不需要从 IM 开工单。Orca 的 CLI agent、worktree、Bot、远程和移动端都很齐，但它仍是 Terminal-first，我已经看腻终端界面，所以没有深度用下去。

我最后选了 T3 Code：项目 → 对话两层够轻，能中途换 agent，也能用 side chat 问个问题而不打断主线；手机上还能看文件、开终端，操作手感也是我实际用过的几款里最接近 ChatGPT 桌面版的。这个选择的代价很明确——少了 Orca / Paseo 的工作区多开、AionUi / Ekko Studio 的 IM 接入，跨 agent 的 Skill / MCP 配置也不是强项；如果同样选它，部署完最好先把上面的遥测与诊断环境变量配好再重启。

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
