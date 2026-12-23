---
title: "用 Issue 和 Workflows 串起开发、审查与验收"
description: "任务要在开发、审查和人工验收之间流动，除了改变看板列，还要明确下一步交给谁、读取什么证据、失败后退到哪里。"
date: 2026-11-09T11:00:00+08:00
categories: ["AI", "工程实践", "Multica 系列"]
tags: ["Multica", "Issue", "Workflow", "AI Agent"]
authors:
  - James Li
draft: false
---

# 用 Issue 和 Workflows 串起开发、审查与验收

> 任务要在开发、审查和人工验收之间流动，除了改变看板列，还要明确下一步交给谁、读取什么证据、失败后退到哪里。

本文的 Issue 是任务卡，Project 是组织相关任务的项目，Workflow 是安排处理阶段与接手者的工作流。Agent 指负责执行的 AI 智能体；一次启动到结束的执行记录，界面中叫 Run。

本文按 Multica v0.8.0 官方文档介绍原生流程。下面的接口修复是教学示例，可以替换成前端功能、文档更新或其他工作。

当一个功能要经过开发、审查和人工确认，Multica 的价值是让接手者与上一阶段结果保持关联。读者不必先研究自动化脚本，可以从一张任务卡开始，再给稳定流程配置 Workflows。

<!-- more -->

??? info "Multica v0.8.0 实践系列（共 8 篇 · 当前第 2 篇）"
    1. [Multica v0.8.0：把 Coding Agent 放进团队研发流程](multica-01-why-multica.md)
    2. **用 Issue 和 Workflows 串起开发、审查与验收**（当前）
    3. [任务在哪里运行：Daemon、Runtime、项目资源与并发](multica-03-runtime-daemon-workspace.md)
    4. [Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索](multica-04-skill-mcp-knowledge.md)
    5. [把自己的电脑接入 Multica：连接、运行记录与常见问题](multica-05-execution-environment-pitfalls.md)
    6. [从任务到代码合并请求：Multica 如何组织交付](multica-06-git-task-isolation.md)
    7. [多 Agent 怎么接力：Squad、阶段子任务与 Wakeup](multica-07-task-contract-pitfalls.md)
    8. [让 Multica 持续工作：Autopilot、事件触发与可靠交付](multica-08-practical-conclusions.md)

    [查看专栏目录](../../series/index.md#multica-v080)

![创建任务入口](images/multica-02-issues-workflows/quickstart-new-issue.png)

*工作可以从一个目标描述开始；创建时再确认项目与执行者。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 先写一个可执行的 Issue

假设要修复订单查询接口在参数为空时返回 500。描述至少包含预期行为、复现方式、范围和验收：空参数应返回约定错误，不改变合法请求；补对应测试，交付提交与运行结果。

这段说明决定 Agent 做什么。Project 适合保存这组工作的背景和资源，Issue 承载本次具体目标。关联项目以后，还要确认仓库资源已经配置，不能要求执行者从标题猜代码位置。

尚未准备执行时，把任务放在 Backlog（待规划、暂不启动）。直接分配 Agent 与评论里请求协助用途不同：前者改变工作负责人，后者需要结合评论内容理解。

![项目任务看板与详情](images/multica-02-issues-workflows/project-detail.png)

*项目将相关任务集中展示；图中是官方项目示例，不是 Workflow 配置面板。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 定义稳定阶段

在支持该功能的 Workspace 中，owner（工作区所有者）或 admin（管理员）可以在 Settings → Workflows（设置 → 工作流）创建工作流。若界面没有 Workflows，先核对部署和功能可用性，不能照着新版入口推断实例已经启用。

可以从 Delivery（交付流程）模板开始，再确定开发、审查、人工验收三个阶段。每阶段写清接手者与交付要求。

例如审查阶段读取当前 Commit（代码提交版本）和测试，发现问题退回开发；因仓库无权限无法继续则进入 Blocked（已阻塞）。返工代表成果不合格，阻塞代表缺少继续工作的条件，两者需要不同处理。

## 状态变化触发交接

工作流的交接可以选择 No handoff（不交接）、交给 Agent、交给人员。不交接会保持负责人；交给人员只分配工作，不启动 Agent；交给 Agent 则要求对应 Runtime（实际运行环境）可用。

阶段配置中的完成去向与退回去向是执行指令。Run 完成不替执行者更新状态；执行者将任务移入下一阶段以后，下一阶段的交接才触发。

创建 Issue 时，如果未指定负责人且初始状态已有交接，可以直接交给该阶段执行者。准备任务时要看确认提示，避免描述尚未写完就开始运行。

## 给阶段写可以核对的要求

开发阶段交付修改、测试与 Commit；审查阶段说明检查范围、当前版本和问题；人工验收检查业务行为和剩余风险。

“认真检查”“保证没问题”很难验收。更具体的写法是：检查空参数、合法参数与权限异常三个场景；确认没有修改无关接口；发现问题时引用文件和行号。

同一个工作流可以被多个项目共享。修改共享配置会影响使用它的项目，需要单独流程时复制后使用。切换工作流时，系统会要求处理不兼容状态，但切换动作不会直接交接或启动 Agent。

## Quick Actions（快捷动作）用于临时请求

有时只想再做一次审查，而不改变当前流程。Quick Actions 可以保存目标 Agent 和请求，用于重复的审查或进度整理。

侧边栏按钮会立即发送请求；评论框输入斜杠选动作则先插入草稿，发送前可以编辑。动作不会自动改变负责人或状态，也不支持变量模板。把 Commit 写进本次草稿，比误以为保存的文本会自动替换版本更可靠。

## 第一次配置怎样验证

先用一项低风险任务测试：进入开发时是否启动正确角色，进入审查时是否读取正确版本，退回后是否保留原讨论，人员接手时是否停止自动执行。

配置工作流负责组织交接，质量标准来自任务和阶段要求。验收时同时检查状态、当前交付与执行日志，不能只凭卡片已经到了最后一列。

## 参考资料

- 项目主页：`https://multica.ai`
- 固定版本文档与配图：`https://github.com/multica-ai/multica/tree/v0.8.0`

---

**系列导航**：[← 上一篇：Multica v0.8.0：把 Coding Agent 放进团队研发流程](multica-01-why-multica.md) · [专栏目录](../../series/index.md#multica-v080) · [下一篇：任务在哪里运行：Daemon、Runtime、项目资源与并发 →](multica-03-runtime-daemon-workspace.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！

