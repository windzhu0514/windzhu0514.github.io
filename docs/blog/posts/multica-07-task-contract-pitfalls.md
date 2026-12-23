---
title: "多 Agent 怎么接力：Squad、阶段子任务与 Wakeup"
description: "多 Agent 协作最容易留下一个空档：子任务做完了，父任务却没人继续判断。Multica v0.8.0 已有对应的系统唤醒能力，关键是理解触发条件。"
date: 2026-11-09T16:00:00+08:00
categories: ["AI", "架构", "工程实践", "Multica 系列"]
tags: ["Multica", "Squad", "多智能体协作", "AI Agent"]
authors:
  - James Li
draft: false
---

# 多 Agent 怎么接力：Squad、阶段子任务与 Wakeup

> 多 Agent 协作最容易留下一个空档：子任务做完了，父任务却没人继续判断。Multica v0.8.0 已有对应的系统唤醒能力，关键是理解触发条件。

Agent 是 AI 智能体；Squad（小队）将多个智能体或人员组织起来，由 Leader（小队长，必须是智能体）协调；Wakeup（唤醒规则）让智能体在指定时间或事件发生后回来继续。Issue 是任务卡，父任务负责整体目标，子任务负责拆分后的具体工作。

把复杂工作拆开之前，先确定哪些任务独立、哪些存在先后依赖，以及由谁承担整体验收。Agent 数量本身不能回答这几个问题。

一个功能同时涉及前端、后端和测试时，Squad 可以提供协调入口，阶段子任务表达先后顺序，Wakeup 负责在需要时回来继续。它们共同解决多 Agent 做完各自工作后，整体任务没人接手的问题。

<!-- more -->

??? info "Multica v0.8.0 实践系列（共 8 篇 · 当前第 7 篇）"
    1. [Multica v0.8.0：把 Coding Agent 放进团队研发流程](multica-01-why-multica.md)
    2. [用 Issue 和 Workflows 串起开发、审查与验收](multica-02-issues-workflows.md)
    3. [任务在哪里运行：Daemon、Runtime、项目资源与并发](multica-03-runtime-daemon-workspace.md)
    4. [Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索](multica-04-skill-mcp-knowledge.md)
    5. [把自己的电脑接入 Multica：连接、运行记录与常见问题](multica-05-execution-environment-pitfalls.md)
    6. [从任务到代码合并请求：Multica 如何组织交付](multica-06-git-task-isolation.md)
    7. **多 Agent 怎么接力：Squad、阶段子任务与 Wakeup**（当前）
    8. [让 Multica 持续工作：Autopilot、事件触发与可靠交付](multica-08-practical-conclusions.md)

    [查看专栏目录](../../series/index.md#multica-v080)

![Squad 的 Leader 与成员](images/multica-07-task-contract-pitfalls/tutorial-squad-detail.png)

*Leader 负责协调，成员承担不同职责，多角色工作不必都交给同一个 Agent。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## Squad 先唤醒 Leader

不处于 Backlog（待规划）状态的任务分配给 Squad 后，Leader 先接收工作，再判断派给谁。它通过明确提及成员来派发，而不是替所有成员完成实现。

Squad 指令只提供给 Leader。成员的角色描述帮助判断适合处理什么，但不会自动触发成员，也不会改变访问权限。

官方文档还说明，派发完成后父任务应继续处于处理中，整体目标满足后才交付审核。把子任务发出去，是编排开始，不是父任务交付。

![Leader 在任务内派发成员](images/multica-07-task-contract-pitfalls/tutorial-squad-dispatch.png)

*分工和回报留在同一任务讨论中；图示展示派发，不代表子任务阶段已经验收。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 阶段表达依赖，状态表达进度

可以把子任务分为阶段 1、2、3：例如先确认接口，再实现服务，最后集成验证。这个例子是编排建议，具体阶段由项目决定。

父子 Issue 的状态不会自动互相复制。子任务进入 Done（已完成），不会把父任务直接改成已完成；父任务需要综合结果。

没有阶段的子任务按一批处理；有阶段时，系统在相应批次关闭后通知父任务，便于执行者决定下一步。

## 系统已经提供父任务唤醒

带子任务的 Issue 会有标为 System（系统内置）的规则。一个阶段关闭、还有下一阶段等待时，系统唤醒父任务负责人；全部子任务关闭后再次汇总。没有阶段时，在最后一个子任务关闭时触发。

负责人是 Agent，就唤醒它；是 Squad，就唤醒 Leader；是人员，则发送通知。没有负责人就无人接手，父任务在 Backlog（待规划）时也不会立即触发。

尤其要注意，关闭包括 done（已完成）和 cancelled（已取消）。被取消的任务也会让批次达到结束条件，因此父任务不能把“批次结束”理解成“所有实现成功”。

默认规则已覆盖的情况，不要再创建相同条件的手工 Wakeup，否则可能重复启动判断。

## Wakeup 回到同一个 Issue

手工 Wakeup 适合等待回复、等字段变化、某次运行结束、关联 PR（代码合并请求）或另一个 Issue 的条件。它让 Agent 结束当前运行，条件满足后再回来。

配置时需要写醒来后要检查什么，以及期限和最大触发次数。只写“继续执行”，没有验收对象，容易让 Agent 重复查询却无法决定结束。

不同关联条件有范围限制，例如文档列出的 PR 的 CI（持续集成检查）与合并冲突条件只适用于 GitHub。不要因为界面能关联其他 Git 服务，就假设所有唤醒条件都可用。

## 工作流（Workflow）和唤醒（Wakeup）各管一件事

Workflow 描述状态阶段由谁接手；Wakeup 描述什么事件发生后回来处理。一个任务可以同时使用，但应避免让两个机制重复启动同一阶段。

运行结束同样不自动改变状态；需要执行者更新 Issue，才触发对应交接。

## 父任务需要收齐哪些证据

建议子任务交付当前 Commit（代码提交版本）、测试和剩余问题。父任务读取每个结果，核对依赖是否兼容，再组织跨仓或业务验证。

这一层决定能否整体完成。系统唤醒保证有人回来判断，不能代替判断本身。验收父任务时，不只检查所有子卡片是否关闭，还要看取消项、未覆盖测试，以及最终结果是否满足原始目标。

## 参考资料

- 项目主页：`https://multica.ai`
- 固定版本文档与配图：`https://github.com/multica-ai/multica/tree/v0.8.0`

---

**系列导航**：[← 上一篇：从任务到代码合并请求：Multica 如何组织交付](multica-06-git-task-isolation.md) · [专栏目录](../../series/index.md#multica-v080) · [下一篇：让 Multica 持续工作：Autopilot、事件触发与可靠交付 →](multica-08-practical-conclusions.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
