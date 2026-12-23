---
title: "Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索"
description: "Skill 约束怎样做事，MCP 提供可调用的工具。导入方法、保存服务和实际运行成功，需要分别核验。"
date: 2026-11-09T13:00:00+08:00
categories: ["AI", "工程实践", "Multica 系列"]
tags: ["Multica", "Skills", "MCP", "AI Agent"]
authors:
  - James Li
draft: false
---

# Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索

> Skill 约束怎样做事，MCP 提供可调用的工具。导入方法、保存服务和实际运行成功，需要分别核验。

Skill（技能）是一套可复用的步骤、规则和参考资料；MCP（Model Context Protocol，模型上下文协议）让 AI 以统一方式调用外部工具；Agent 是使用这些方法和工具的智能体。本文中的 Runtime 是实际运行它的电脑与工具环境。

Multica v0.8.0 已经提供工作区 Skill 管理、共享 MCP 库和 Agent 绑定。接入知识库时，可以利用这些能力，不必把所有资料复制进长期指令。

团队经常重复解释编码规范、审查步骤和资料入口。Skills 让方法复用，MCP 让 Agent 调用外部工具。理解这两种能力以后，再决定需要共享哪些规则、接入哪些资料。

<!-- more -->

??? info "Multica v0.8.0 实践系列（共 8 篇 · 当前第 4 篇）"
    1. [Multica v0.8.0：把 Coding Agent 放进团队研发流程](multica-01-why-multica.md)
    2. [用 Issue 和 Workflows 串起开发、审查与验收](multica-02-issues-workflows.md)
    3. [任务在哪里运行：Daemon、Runtime、项目资源与并发](multica-03-runtime-daemon-workspace.md)
    4. **Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索**（当前）
    5. [把自己的电脑接入 Multica：连接、运行记录与常见问题](multica-05-execution-environment-pitfalls.md)
    6. [从任务到代码合并请求：Multica 如何组织交付](multica-06-git-task-isolation.md)
    7. [多 Agent 怎么接力：Squad、阶段子任务与 Wakeup](multica-07-task-contract-pitfalls.md)
    8. [让 Multica 持续工作：Autopilot、事件触发与可靠交付](multica-08-practical-conclusions.md)

    [查看专栏目录](../../series/index.md#multica-v080)

## 长期职责写进 Instructions（执行指令）

Agent 的 Instructions 负责身份、范围与交付边界。稳定的方法步骤放进 Skill，项目代码和约定仍从仓库读取。

例如审查 Agent 的职责是检查变更并报告问题；审查 Skill 则规定怎样核对差异、测试和兼容性。要求 Skill 保存所有项目历史，会让执行规则与业务材料混在一起。

Skill 的 description（技能描述） 还影响 Agent 何时加载它。写“帮助工作”很难准确触发，写清适用任务和输入更实用。

![Skill 内容详情](images/multica-04-skill-mcp-knowledge/tutorial-skill-detail.png)

*可复用方法有独立内容页，供不同 Agent 绑定使用。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 导入是快照，更新会替换内容

Skills 可手工创建、从本地目录或归档导入、从 URL（网页或仓库地址）导入，也可以从在线 Runtime 复制。复制 Runtime 文件得到的是当时快照，本地继续编辑不会自动同步。

从受支持托管来源导入的 Skill 可以刷新，保留绑定等身份信息，但会覆盖工作区内的本地修改。无托管来源的 Skill 需要编辑或重新导入。

编辑只对后续运行生效。排查“规则已改但行为没变”时，先确认改的是工作区版本还是仓库副本，再检查运行开始时间和绑定状态。

![创建 Agent 时设置职责](images/multica-04-skill-mcp-knowledge/tutorial-create-agent-form.png)

*Agent 的角色和长期指令在这里确定；这张图展示 Agent 创建，不展示 MCP 管理页。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## MCP 有三个来源

Agent 的 MCP 页面区分单独管理的服务、工作区共享库分配的服务和 Runtime 本地继承的服务。

owner（所有者）或 admin（管理员）在 Settings → MCP servers（设置 → MCP 服务）创建共享定义，再给需要的 Agent 分配。新服务默认不属于任何 Agent。同名冲突时，Agent 自有定义优先于工作区分配，再优先于 Runtime 本地定义。

共享配置保存后不可再次查看原值，修改需要整体替换；删除共享服务会影响所有绑定。复制 Agent 也不会复制环境变量值、MCP 配置和共享库分配，需要重新设置。

## 工具支持和实际连接要单独验证

并非所有 AI 编程工具都能读取 Multica 管理的 MCP。Claude Code、Codex 等在支持矩阵中有相应能力，其他工具需要按各自一行核对。

Runtime 上已经配置的服务还可能参与合并。服务名称重名、本地文件解析错误或不同工具的加载方式，都会改变最终工具列表。

一次有效检查应包括：服务已分配、工具出现在本次运行中、认证通过、返回结果属于预期数据范围。服务存在于设置列表，只证明配置已经保存。

## 接知识库时先固定原文与来源

Docmost（团队文档协作平台）、RAGFlow（文档解析与检索平台）可以作为外部组件的示例，不是 Multica 内置知识体系。是否具备原生连接器、如何同步与撤权，需要按对应组件核验。

通用做法是：正式正文保留在文档源，检索返回内容附带文档定位与版本，Agent 将检索结果与当前代码核对。MCP 能调用工具，不会自动解决资料过期、来源冲突或账号授权。

知识内容少时，先让 Agent 读取少量明确资料即可。确定有检索需求后再引入向量索引，也就是把文本转换成数字表示后建立检索库；更换 Embedding（文本向量化）模型时，要重新验证文档与问题是否仍使用兼容的数字表示，不能只看接口地址是否相同。

这些是接入建议。验收知识工具时，要测能搜索、能读原文、无权限时会拒绝，以及正文更新后能否获得新版。方法和工具都经过一次真实任务验证，才值得推广给更多 Agent。

## 参考资料

- 项目主页：`https://multica.ai`
- 固定版本文档与配图：`https://github.com/multica-ai/multica/tree/v0.8.0`

---

**系列导航**：[← 上一篇：任务在哪里运行：Daemon、Runtime、项目资源与并发](multica-03-runtime-daemon-workspace.md) · [专栏目录](../../series/index.md#multica-v080) · [下一篇：把自己的电脑接入 Multica：连接、运行记录与常见问题 →](multica-05-execution-environment-pitfalls.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
