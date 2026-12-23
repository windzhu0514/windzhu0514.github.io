---
title: "任务在哪里运行：Daemon、Runtime、项目资源与并发"
description: "同一个项目可以关联仓库，也可以关联某台机器上的本地目录。两者的执行方式不同，隔离和并发行为也不同。"
date: 2026-11-09T12:00:00+08:00
categories: ["AI", "架构", "工程实践", "Multica 系列"]
tags: ["Multica", "Daemon", "Runtime", "AI Agent"]
authors:
  - James Li
draft: false
---

# 任务在哪里运行：Daemon、Runtime、项目资源与并发

> 同一个项目可以关联仓库，也可以关联某台机器上的本地目录。两者的执行方式不同，隔离和并发行为也不同。

先把三个名称对应起来：Daemon（后台守护进程）运行在你的电脑上，负责接任务和启动工具；Runtime（运行环境）是某台电脑上的一种编程工具或运行配置；Run（一次执行）记录智能体从启动到结束的这次工作。Issue 是这次工作关联的任务卡。

Multica v0.8.0 把任务记录与实际执行环境连接起来。Server（服务端）保存任务，机器上的 Daemon 认领 Run 并启动工具，Runtime 表示具体可用环境。

已有的开发工具、仓库和构建环境不必全部迁往另一套云端。Multica 可以把任务送到你连接的电脑上执行，适合希望保留现有 CLI 和代码现场、又需要统一管理任务的人。

<!-- more -->

??? info "Multica v0.8.0 实践系列（共 8 篇 · 当前第 3 篇）"
    1. [Multica v0.8.0：把 Coding Agent 放进团队研发流程](multica-01-why-multica.md)
    2. [用 Issue 和 Workflows 串起开发、审查与验收](multica-02-issues-workflows.md)
    3. **任务在哪里运行：Daemon、Runtime、项目资源与并发**（当前）
    4. [Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索](multica-04-skill-mcp-knowledge.md)
    5. [把自己的电脑接入 Multica：连接、运行记录与常见问题](multica-05-execution-environment-pitfalls.md)
    6. [从任务到代码合并请求：Multica 如何组织交付](multica-06-git-task-isolation.md)
    7. [多 Agent 怎么接力：Squad、阶段子任务与 Wakeup](multica-07-task-contract-pitfalls.md)
    8. [让 Multica 持续工作：Autopilot、事件触发与可靠交付](multica-08-practical-conclusions.md)

    [查看专栏目录](../../series/index.md#multica-v080)

![从 Issue 到本机执行的官方示意](images/multica-03-runtime-daemon-workspace/how-a-run-works.png)

*Multica 组织任务，连接的电脑启动 Coding Agent，结果再回到任务。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 一台机器可以有多个 Runtime

官方文档对 Runtime 的定义更具体：它对应一台机器上的某个 Coding Agent 工具，或该机器上的自定义运行配置。不要把 Runtime 简化成机器本身。

因此机器在线，不代表指定工具已经安装、登录或可以使用目标模型。排查时要看目标 Runtime，而不仅看 Daemon 进程是否存在。

Run 排队也可能只是容量已满。该版本默认 Daemon 最多同时执行 20 个 Run，每个 Agent 最多 6 个，有效并发受两者共同约束。调高 Agent 上限不会凭空增加 CPU、内存和账号额度。

![连接电脑的 Runtime 列表](images/multica-03-runtime-daemon-workspace/runtime-machine-detail.png)

*从机器详情查看可用工具与运行环境，帮助判断任务可以交给哪里执行。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 项目资源决定智能体读到哪份代码

项目资源支持仓库和本地目录。虽然仓库资源类型标识是 `github_repo`（仓库资源），官方文档说明可使用 Runtime 能访问的 Git URL；自部署的其他 Git 服务也有集成路径。

运行时会获得项目描述和资源列表，工作目录中还会生成 `.multica/project/resources.json`，记录项目资源。`ref` 是检出起点，可指向分支、tag（版本标签）或 Commit（代码提交）；`default_branch_hint` 只是默认分支提示，不会强制切换分支。

这个区别很容易影响复现。要固定起点，应明确 `ref`，不能只写一个默认分支提示。

## 直接使用原目录，还是另开工作目录

Direct（直接模式）表示在你指定的原目录中工作，修改会直接落在这里；其配置值为 `in_place`。需要利用该目录已有文件或未提交改动时，可以考虑这种方式。

Parallel（并行模式）表示为执行创建独立的 Git worktree（工作树：同一仓库的另一份工作目录），减少多个任务互相覆盖文件；其配置值为 `worktree`。它并不是让一个任务自动启动多个智能体。

选择 worktree 还需要执行机器声明支持该能力，不能只凭版本字符串猜测。官方文档明确，请求隔离模式时不会静默退回编辑原目录。

这意味着“每个任务总是有独立目录”不能再作为无条件描述。真正决定代码在哪里改的是资源类型、执行模式和 Runtime 能力。

## 不同编程工具的仓库隔离方式不同

通常仓库检出利用共享缓存和 Git 工作树，减少重复克隆。v0.8.0 文档又单列了 Linux、Windows 上 Codex 使用独立 clone（克隆副本） 的情况，让 Git 元数据位于工作目录里。

阅读执行路径时，看到不同的 .git 结构不必立刻认定异常。先确认工具、平台和资源配置，再判断是否违反了预期隔离。

Session（会话）恢复、MCP（外部工具接入协议）和 Skill（可复用方法）的加载方式也因编程工具而异。选工具时应查支持矩阵，不能把某一个 CLI 的行为套在所有 Runtime 上。

## 一次执行（Run）结束后，工作目录还会保留多久

一次 Run 结束，Issue 仍可能需要后续修改；后续运行可以复用已有目录。目录也有回收策略，不能把临时工作目录当永久交付仓库。

因此把可靠产物放在远端分支、Commit、Issue 评论或交付附件里，恢复记录说明当前版本和未完成步骤。缓存命中只是加速，不是备份。

Run 的队列、执行、失败或取消记录保留在任务系统里。重新运行前应看上次已经完成哪些副作用，尤其是提交、push（推送远端）和创建 PR（代码合并请求），避免把超时当作操作必然失败。

配置验证可以从一个只读任务开始，确认机器、目录、工具与项目资源，再允许修改代码。这样出错时，能先判断是任务策略错误还是执行现场与预期不符。

## 参考资料

- 项目主页：`https://multica.ai`
- 固定版本文档与配图：`https://github.com/multica-ai/multica/tree/v0.8.0`

---

**系列导航**：[← 上一篇：用 Issue 和 Workflows 串起开发、审查与验收](multica-02-issues-workflows.md) · [专栏目录](../../series/index.md#multica-v080) · [下一篇：Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索 →](multica-04-skill-mcp-knowledge.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
