---
title: "让 Multica 持续工作：Autopilot、事件触发与可靠交付"
description: "定时检查仓库、处理构建事件、等待审查结果，都可以让 Agent 持续参与。选对触发方式，才能避免重复任务和无效轮询。"
date: 2026-11-09T17:00:00+08:00
categories: ["AI", "工程实践", "Multica 系列"]
tags: ["Multica", "Autopilot", "自动化", "AI Agent"]
authors:
  - James Li
draft: false
---

# 让 Multica 持续工作：Autopilot、事件触发与可靠交付

> 定时检查仓库、处理构建事件、等待审查结果，都可以让 Agent 持续参与。选对触发方式，才能避免重复任务和无效轮询。

Autopilot（自动化任务）按时间或外部事件发起工作；Wakeup（唤醒规则）让已有任务稍后继续；Quick Actions（快捷动作）把常用请求保存成按钮。下文中的 Agent 是智能体，Issue 是任务卡，Run 是一次具体执行。

Multica v0.8.0 提供多种自动化入口。配置之前先判断：这是一次新工作，还是同一任务需要稍后继续。

依赖检查、周期审查和进度汇总都有重复性。Multica 的自动化能力可以让这些工作按时间或事件发起，把执行记录留下来；需要人工判断时，再由人接手。

<!-- more -->

??? info "Multica v0.8.0 实践系列（共 8 篇 · 当前第 8 篇）"
    1. [Multica v0.8.0：把 Coding Agent 放进团队研发流程](multica-01-why-multica.md)
    2. [用 Issue 和 Workflows 串起开发、审查与验收](multica-02-issues-workflows.md)
    3. [任务在哪里运行：Daemon、Runtime、项目资源与并发](multica-03-runtime-daemon-workspace.md)
    4. [Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索](multica-04-skill-mcp-knowledge.md)
    5. [把自己的电脑接入 Multica：连接、运行记录与常见问题](multica-05-execution-environment-pitfalls.md)
    6. [从任务到代码合并请求：Multica 如何组织交付](multica-06-git-task-isolation.md)
    7. [多 Agent 怎么接力：Squad、阶段子任务与 Wakeup](multica-07-task-contract-pitfalls.md)
    8. **让 Multica 持续工作：Autopilot、事件触发与可靠交付**（当前）

    [查看专栏目录](../../series/index.md#multica-v080)

![通过任务讨论配置自动化的官方示例](images/multica-08-practical-conclusions/tutorial-autopilot-create.png)

*重复工作可以整理成自动化要求，再确认目标、执行者与运行频率。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## Autopilot 启动周期性或事件工作

Autopilot 保存 Runbook（执行手册：目标、背景、步骤与约束）、执行者和触发器。执行者可以是 Agent 或 Squad（由小队长协调的小队），触发来源可以是计划或 webhook（外部系统发生事件后主动发送的通知）。

需要保留讨论、审核和后续协作时选 Create issue（先创建任务卡）；只需要后台执行结果时可选 Run only（仅执行、不创建任务卡），结果保存在自动化运行历史。仅执行模式触发时 Runtime（运行环境）不可用会被跳过，不会留下等待处理的 Issue。

教学示例可以是工作日依赖检查。Runbook 应说明检查范围、哪些结果要报告、什么变化才需要创建修复工作，避免每天复制同一份报告。

![Autopilot 时间计划设置](images/multica-08-practical-conclusions/autopilot-schedule.png)

*定时任务显示时区、频率和后续运行时间，用于持续的检查与汇总。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 外部事件通知被接收，不等于业务完成

事件重试需要稳定的幂等标识，也就是让同一事件重试时不重复执行的唯一标记；官方支持通过 `Idempotency-Key` 请求头传入。没有稳定键，重复请求就不能保证只运行一次。

查看响应时还要区分 accepted（已接受）、skipped（已跳过）、ignored（已忽略）、duplicate（重复事件）。HTTP 200（请求处理成功的状态码） 并不意味着这次一定创建并执行了新任务；查看运行历史和忽略原因才知道真实结果。

webhook URL（通知地址）中的 Token（调用令牌） 是调用凭据，不能放在文章示例或公共仓库中。通用示例只引用环境变量，不填实际 URL。

## 同一个任务等待条件，用 Wakeup

已有 Issue 等待回复或子任务结果，应优先使用它的 Wakeup，而不是每隔几分钟新建一张卡片。

一项好的唤醒指令会固定继续条件：检查哪份交付、比较哪个版本、满足什么条件才能推进。等待超时之后也要有明确动作，不能永远轮询。

快捷动作则用于人主动发起常用请求，不负责定时。它是保存请求的便利入口，不是另一套调度器。

## Runbook 要有可交付的终点

例如检查某个上游仓库更新，可以把本次范围固定为开始时解析到的 Commit（代码提交版本）。验证期间上游继续提交，就记录给后续任务，而不无限追赶。

固定快照是工程建议，不是 Autopilot 自动替任务设定的行为。Runbook 仍需明确输入、允许修改的范围、测试要求和交付物。

恢复时也一样。先确认候选版本与已有远端操作，再从未完成步骤继续；根因明确的小修复可以处理，权限拒绝或需要产品决定时报告具体阻塞。

## 一次执行要分别交付哪些结果

代码任务至少区分实现、自测、审查、合并与部署。资料任务则区分文件存在、解析完成、检索命中与答案有依据。

这些阶段可以有不同状态或附件，不能用“自动化成功”替代全部验收。完成声明要与可打开的 代码提交、合并请求、测试记录或文档对应。

首次自动化建议只选低风险、可回滚、验收明确的任务。跑通一次后，再确认重试是否重复创建、失败有没有通知、停用以后还有没有已启动的工作。

## 升级平台也需要验证

自部署不应长期追随不固定的镜像而没有备份。按官方指南确认镜像版本、数据库迁移和就绪探针，升级后再验证关键运行环境、工具和项目资源。

配置文件更新、容器重建、功能入口出现、真实任务执行成功，是一组需要依次确认的结果。只重启进程不证明配置和版本都已变化。

Multica 的持续自动化可以从一个明确目标开始：让一项任务被正确触发，在合适环境执行，保留证据，并在需要时有人接手。先验证这条路径，再扩充下一种触发来源。

## 参考资料

- 项目主页：`https://multica.ai`
- 固定版本文档与配图：`https://github.com/multica-ai/multica/tree/v0.8.0`

---

**系列导航**：[← 上一篇：多 Agent 怎么接力：Squad、阶段子任务与 Wakeup](multica-07-task-contract-pitfalls.md) · [专栏目录](../../series/index.md#multica-v080)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
