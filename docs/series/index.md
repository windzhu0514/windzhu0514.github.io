---
title: "专栏"
description: "技术专题与系列文章"
hide:
  - navigation
---

# 专栏

<div class="grid cards" markdown>

-   :material-lan: __mitmproxy 实战系列（6 篇）__

    ---

    从工具入口、代理模式、App 抓包排障、Flow 过滤、Python Addon、保存重放到 Docker/CI 自动化落地。

    [:octicons-arrow-right-24: 查看目录](#mitmproxy)

-   :material-robot-outline: __Multica v0.8.0 实践系列（8 篇）__

    ---

    把 Coding Agent 接入团队研发流程：Issue、Workflow、Daemon/Runtime、Skills/MCP、Git 交付、Squad 与 Autopilot。

    [:octicons-arrow-right-24: 查看目录](#multica-v080)

</div>

---

## mitmproxy 实战系列 {#mitmproxy}

> 认识工具 → 抓到流量 → 筛选 → 修改 → 重放 → 自动化。

1. [mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界](../blog/posts/mitmproxy-modes-guide.md) — 建立全局心智模型：入口、模式与 HTTPS 边界分别解决什么问题。
2. [mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败](../blog/posts/mitmproxy-app-traffic-troubleshooting.md) — 用两个可观察信号定位 App 抓包失败，理清 CA、系统代理、证书固定与 QUIC。
3. [mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的](../blog/posts/mitmproxy-flow-filter-guide.md) — 掌握过滤表达式骨架与组合规则，精准筛选目标请求。
4. [mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求](../blog/posts/mitmproxy-addon-guide.md) — 从最小可运行脚本出发，安全读取和修改请求响应。
5. [mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选](../blog/posts/mitmproxy-save-replay-guide.md) — 分清四种数据方向、复现边界与敏感数据脱敏。
6. [mitmdump 自动化落地：Docker、CI、流量落盘与安全边界](../blog/posts/mitmdump-automation-guide.md) — 把抓包任务放进容器与 CI，控制端口、CA、资源限制与退出行为。

---

## Multica v0.8.0 实践系列 {#multica-v080}

> 基于 Multica `v0.8.0`，把多个 Coding Agent 接入可追踪、可交接、可持续运行的团队研发流程。

1. [Multica v0.8.0：把 Coding Agent 放进团队研发流程](../blog/posts/multica-01-why-multica.md) — 分清任务卡（Issue）、执行（Run）与交付物，建立看板协作基线。
2. [用 Issue 和 Workflows 串起开发、审查与验收](../blog/posts/multica-02-issues-workflows.md) — 写出可执行任务描述，用 Workflows 固化多阶段流转。
3. [任务在哪里运行：Daemon、Runtime、项目资源与并发](../blog/posts/multica-03-runtime-daemon-workspace.md) — 理解本机 Daemon、Runtime 与并发容量边界。
4. [Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索](../blog/posts/multica-04-skill-mcp-knowledge.md) — 区分长期指令、可复用 Skill 与外部 MCP 工具的职责边界。
5. [把自己的电脑接入 Multica：连接、运行记录与常见问题](../blog/posts/multica-05-execution-environment-pitfalls.md) — 从 `daemon status` 到 Run 日志的逐层排障方法。
6. [从任务到代码合并请求：Multica 如何组织交付](../blog/posts/multica-06-git-task-isolation.md) — 仓库资源、Git worktree 隔离、提交身份与 PR 交付证据。
7. [多 Agent 怎么接力：Squad、阶段子任务与 Wakeup](../blog/posts/multica-07-task-contract-pitfalls.md) — 用 Squad Leader、阶段依赖与系统唤醒补齐多 Agent 交接空档。
8. [让 Multica 持续工作：Autopilot、事件触发与可靠交付](../blog/posts/multica-08-practical-conclusions.md) — 用定时与 Webhook 触发持续检查、汇总与人工兜底交付。

*延伸阅读：[别再给 Agent 当全职保姆了：聊聊开源 Managed Agents 平台 Multica](../blog/posts/multica-managed-agents-platform.md)*
