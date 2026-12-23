---
title: "从任务到代码合并请求：Multica 如何组织交付"
description: "一个任务可能有多次提交，也可能被多个 Agent 接力。交付证据需要说明当前版本、测试范围和 PR 关联，而不只是“已经 push（推送到远端）”。"
date: 2026-11-09T15:00:00+08:00
categories: ["AI", "工程实践", "Multica 系列"]
tags: ["Multica", "Git", "Worktree", "PR", "AI Agent"]
authors:
  - James Li
draft: false
---

# 从任务到代码合并请求：Multica 如何组织交付

> 一个任务可能有多次提交，也可能被多个 Agent 接力。交付证据需要说明当前版本、测试范围和 PR 关联，而不只是“已经 push（推送到远端）”。

Pull Request（简称 PR，代码合并请求）是把一个分支的修改交给别人审查并申请合入的记录；GitLab 将相近功能称为 Merge Request（MR）。Issue 是任务卡，Agent 是执行代码工作的智能体，Commit（提交）是 Git 保存的一份代码变更记录。

Multica v0.8.0 提供项目仓库资源与 Git 服务集成。团队仍要为每个项目定义分支、提交身份、评审和发布策略。

使用 Agent 开发，结果最终还是要回到仓库。Multica 将任务与代码交付关联，方便读者从需求查看分支和 PR，再检查测试与审查。个人维护项目和团队协作都能用到这条路径。

<!-- more -->

??? info "Multica v0.8.0 实践系列（共 8 篇 · 当前第 6 篇）"
    1. [Multica v0.8.0：把 Coding Agent 放进团队研发流程](multica-01-why-multica.md)
    2. [用 Issue 和 Workflows 串起开发、审查与验收](multica-02-issues-workflows.md)
    3. [任务在哪里运行：Daemon、Runtime、项目资源与并发](multica-03-runtime-daemon-workspace.md)
    4. [Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索](multica-04-skill-mcp-knowledge.md)
    5. [把自己的电脑接入 Multica：连接、运行记录与常见问题](multica-05-execution-environment-pitfalls.md)
    6. **从任务到代码合并请求：Multica 如何组织交付**（当前）
    7. [多 Agent 怎么接力：Squad、阶段子任务与 Wakeup](multica-07-task-contract-pitfalls.md)
    8. [让 Multica 持续工作：Autopilot、事件触发与可靠交付](multica-08-practical-conclusions.md)

    [查看专栏目录](../../series/index.md#multica-v080)

![官方示例的仓库设置](images/multica-06-git-task-isolation/tutorial-repo-settings.png)

*关联代码来源后，任务与代码仓库之间有稳定上下文。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 先确定在哪个现场修改

项目仓库资源可以固定 `ref`（检出的分支、标签或提交）；本地目录则可选 Direct（直接修改原目录）或 Parallel（在独立 Git 工作树中执行）。后者需要 Runtime（运行环境）支持，工作树就是同一仓库的另一份工作目录。

并发任务最好从彼此独立的代码现场开始。若明确要利用尚未提交的本地改动，则需把范围写进任务，并控制对同一目录的并行访问。这是资源选择，不应由 Agent 临时猜测。

还要区分“基于某分支”和“基于某 Commit”。前者会移动，后者固定。需要复现和审查时，至少记录实际起点与待审 SHA（提交标识，用来精确定位某个版本）。

## Git 访问身份与作者分别记录

SSH Key（SSH 密钥）或 Token（访问令牌）用于仓库认证；clone、fetch、push 分别表示克隆仓库、获取更新和推送代码。Author（作者）与 Committer（提交者）则是代码提交里记录的身份。修改署名不会改变仓库权限，也不能代替 GitLab 或 GitHub 的实际推送身份。

多人共享运行环境时，可以约定按经过验证的任务责任身份设置单次提交作者。不要让 Agent 自行猜员工信息，也不要在并行任务间修改共享全局 Git 配置。

这属于团队身份策略，Multica 不会根据角色名称自动证明代码归属。提交后用 Git 元数据回读验证，比仅检查命令是否执行更可靠。

![任务与代码合并请求（PR）关联](images/multica-06-git-task-isolation/tutorial-issue-pr-linked.png)

*PR 与任务在同一处查看，方便从需求追到代码结果；CI（持续集成，自动构建与测试）和合并仍按具体集成核对。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## PR 关联有明确规则

自部署可在工作区连接 GitLab、Forgejo 或 Gitea。对应集成能根据分支名或标题中的 Issue 标识，以及正文中关闭关键字后的标识关联 PR/MR；正文里单纯提及编号不等于建立关联。

集成还能显示提交的 CI 状态。所有关联 PR 合并后，可按工作区设置移动 Issue，默认目标是 Done（已完成）。若还需要部署验收，应检查这项配置是否会让任务过早收口。

GitHub 有自己的接入与关联说明，不能把一个服务的全部行为直接推广到其他服务。

## 审查结论要覆盖当前版本

建议把审查对象写成仓库、基线 SHA、待审 SHA。修复后得到新提交，就需要判断哪些检查已经失效，并对当前版本重新审查。

审查角色可以检查差异和测试，问题由实现者修复；人工验收再确认业务要求。这是可采用的流程设计，不代表每个 Multica 小队都默认启用了独立审查。

临时审查可以通过 Quick Action（快捷动作）请求。它发送保存的文字，但不会自动更改负责人或状态；需要阶段化交接时，则使用项目 Workflow（工作流）。

## 多仓库依赖传 Commit

接口定义、生成代码和服务实现存在依赖时，每个仓库仍从自己的基线创建分支，再固定消费上游产物 Commit。

“服务基于 API 分支开发”不表示从另一个仓库的分支创建 Git 分支，而是明确依赖版本。合并时如果 squash（压缩多个提交）或 rebase（变基、重排提交基础）改变了提交标识，应重新核对依赖和测试。

这样的编排需要写入任务或 Skill（可复用的执行方法）。原生父子任务负责组织工作，不会自动理解所有构建关系。

## 合并与上线可以分开验收

有的项目以 PR 合并结束，有的项目需要 tag（版本标签）、镜像、环境发布和运行确认。不要让通用 Skill 为所有仓库规定同一个发布终点。

一份可审核交付至少列出分支、Commit、PR 链接、测试结果和未覆盖范围。涉及发布时，再提供实际部署版本与环境证据。镜像已经生成，仍然可能尚未有人安装或部署。

## 参考资料

- 项目主页：`https://multica.ai`
- 固定版本文档与配图：`https://github.com/multica-ai/multica/tree/v0.8.0`

---

**系列导航**：[← 上一篇：把自己的电脑接入 Multica：连接、运行记录与常见问题](multica-05-execution-environment-pitfalls.md) · [专栏目录](../../series/index.md#multica-v080) · [下一篇：多 Agent 怎么接力：Squad、阶段子任务与 Wakeup →](multica-07-task-contract-pitfalls.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
