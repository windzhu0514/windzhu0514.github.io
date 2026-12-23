---
title: "Multica v0.8.0：把 Coding Agent 放进团队研发流程"
description: "当多个 Coding Agent 分散在终端里，研发任务的上下文、执行结果和审核记录很难连起来。Multica 把任务作为共同入口，让人和 Agent 围绕同一项工作协作。"
date: 2026-11-09T10:00:00+08:00
categories: ["AI", "架构", "工程实践", "Multica 系列"]
tags: ["Multica", "AI Agent", "多智能体协作", "研发流程"]
authors:
  - James Li
draft: false
---

# Multica v0.8.0：把 Coding Agent 放进团队研发流程

> 当多个 Coding Agent 分散在终端里，研发任务的上下文、执行结果和审核记录很难连起来。Multica 把任务作为共同入口，让人和 Agent 围绕同一项工作协作。

这里的 Coding Agent 指能读写代码、运行命令的 AI 编程助手，例如 Codex、Claude Code；下文简称 Agent（智能体）。Issue 是一张持续跟踪工作的任务卡，Run 则是智能体针对它发起的一次执行。同一任务可以执行多次。

本文以 2026 年 11 月 5 日核对的最新正式版 v0.8.0 为基线。GitHub 的 main 可能继续变化，版本号看起来相近的私有部署，也可能有不同的功能和配置。

理解这个版本，可以先看一条通用任务：修复一个接口错误，交给开发 Agent，检查测试，让另一个 Agent 审查，再由人确认结果。Multica 管理任务、执行环境和交接记录；具体代码操作由绑定的 Coding Agent 完成。

如果你已经同时使用 Codex 和 Claude Code，Multica 最直接的作用是提供一个共同工作台：任务交给谁、在哪台电脑执行、结果在哪里看，都围绕同一个 Issue 展开。个人可以少盯几个终端，团队可以让开发、审查和验收有清楚的交接。

<!-- more -->

??? info "Multica v0.8.0 实践系列（共 8 篇 · 当前第 1 篇）"
    1. **Multica v0.8.0：把 Coding Agent 放进团队研发流程**（当前）
    2. [用 Issue 和 Workflows 串起开发、审查与验收](multica-02-issues-workflows.md)
    3. [任务在哪里运行：Daemon、Runtime、项目资源与并发](multica-03-runtime-daemon-workspace.md)
    4. [Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索](multica-04-skill-mcp-knowledge.md)
    5. [把自己的电脑接入 Multica：连接、运行记录与常见问题](multica-05-execution-environment-pitfalls.md)
    6. [从任务到代码合并请求：Multica 如何组织交付](multica-06-git-task-isolation.md)
    7. [多 Agent 怎么接力：Squad、阶段子任务与 Wakeup](multica-07-task-contract-pitfalls.md)
    8. [让 Multica 持续工作：Autopilot、事件触发与可靠交付](multica-08-practical-conclusions.md)

    [查看专栏目录](../../series/index.md#multica-v080)

![Multica 工作区看板](images/multica-01-why-multica/workspace-overview.png)

*把人和 Agent 的任务放到同一看板，进度、负责人和结果有共同入口。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 先分清任务卡（Issue）和一次执行（Run）

Issue 保存目标、讨论和交付；Run 是某个 Agent 的一次具体执行。同一 Issue 可以经历实现、返工和复查，对应多次 Run。

Run 显示 completed（本次执行正常结束），只说明该次执行结束。它可能只是回答了一个问题，也可能交出了完整代码，是否完成任务还要看交付证据和 Issue 状态。这是阅读看板时最值得先建立的习惯。

v0.8.0 还会把评论上传的文件集中到 Deliverables（交付物）区域。描述里的附件作为输入，评论里的交付文件作为输出，检查结果时不用再从长讨论中逐个寻找。

![官方核心对象关系图](images/multica-01-why-multica/concepts-core-objects.png)

*Workspace（团队工作区）、Project（项目）、Issue（任务卡）、Agent（智能体）、Runtime（运行环境）等对象各有职责，不需要一开始记住所有配置项。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 智能体负责做事，运行环境负责提供工具

Agent 配置负责把职责、指令、Skills 和运行选择组合起来。角色名称帮助人识别它，真正影响执行的是 Instructions（长期执行指令）；Description（展示简介）只是界面介绍，不进入发给模型的 Prompt（提示词）。

可以给一个 Agent 写“只检查变更和测试，不直接修改代码”，再绑定审查 Skill（可复用的审查方法）。模型、运行工具和机器则通过 Runtime 选择。增加一个名为“高级架构师”的角色，并不会自动得到对应职责或权限。

我的使用建议是先建立开发和审查两个明确角色，用一个小任务检验它们。名称、简介写得漂亮，不能代替一次实际运行。

## Workflows（工作流）让状态具有交接含义

v0.8.0 的 Workflows 可以定义项目里的阶段及接手者。进入某个阶段时，可以保留负责人、交给 Agent 或交给人员。Default（默认工作流）没有自动交接；配置后的工作流才执行对应动作。

这里有一个重要区别：阶段交接由状态变化触发，Run 结束不会自己改变 Issue 状态。执行者仍需根据阶段指令更新状态。切换项目工作流也不会因此直接启动一批 Agent。

因此“开发、审查、验收”可以成为一条可配置流程，但测试是否充分、什么结果可以批准，仍要写进阶段要求。

## Squad（小队）处理需要判断的派发

任务明确属于某个角色时，直接分配即可。需要多个能力共同完成，或者创建时还不能确定具体执行者，再考虑 Squad。

任务分配给 Squad 后，先唤醒 Leader（小队长），由它读上下文并协调成员。它不会一次启动所有成员，也不会增加机器并发容量。成员角色说明帮助路由，不额外授予访问权限。

Workflows 适合稳定阶段，Squad 适合判断由谁做。把同一步同时交给两套机制，可能让同一个任务出现重复派发。配置前先明确每一阶段由谁推进。

## 一项任务怎样算交付

通用的小任务可以要求四项证据：修改范围、工作分支与 Commit、测试结果、未解决问题。涉及上线时，再增加部署位置、版本及人工确认。

这些是交付建议，不是 Multica 替项目自动生成的保证。平台能保存讨论和产物，仍需要团队定义验收条件。

开始使用时，不必立刻接入所有工具。先完成一次“创建 Issue → Agent 执行 → 审查 → 人工确认”，再增加定时任务、知识检索和更复杂的阶段。一个可复查的小任务，比一张覆盖所有角色的组织图更能说明配置是否有效。

## 参考资料

- 项目主页：`https://multica.ai`
- 固定版本文档与配图：`https://github.com/multica-ai/multica/tree/v0.8.0`

---

**系列导航**：[专栏目录](../../series/index.md#multica-v080) · [下一篇：用 Issue 和 Workflows 串起开发、审查与验收 →](multica-02-issues-workflows.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
