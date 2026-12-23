---
title: "把自己的电脑接入 Multica：连接、运行记录与常见问题"
description: "页面能打开，只说明浏览器访问成功。Daemon 连接、CLI 认证、模型额度和代码工作目录，是不同的检查对象。"
date: 2026-11-09T14:00:00+08:00
categories: ["AI", "工程实践", "Multica 系列"]
tags: ["Multica", "Daemon", "排障", "AI Agent"]
authors:
  - James Li
draft: false
---

# 把自己的电脑接入 Multica：连接、运行记录与常见问题

> 页面能打开，只说明浏览器访问成功。Daemon 连接、CLI 认证、模型额度和代码工作目录，是不同的检查对象。

Daemon 是运行在电脑上的后台守护进程，CLI（Command-Line Interface，命令行工具）是通过终端输入命令操作的软件。Multica 把任务卡称为 Issue，把具体运行环境称为 Runtime，把智能体的一次执行称为 Run。

本文按 v0.8.0 官方部署与运行文档整理定位方法。先查错误发生的位置，再决定修代理、改环境还是处理项目代码。

Multica 的任务需要真实电脑执行。对初次使用者，先把一台电脑接入，看到它提供的 Runtime，再读懂一次运行记录，就能判断任务是否已经开始工作。自部署的网络与权限检查可以放在这之后。

<!-- more -->

??? info "Multica v0.8.0 实践系列（共 8 篇 · 当前第 5 篇）"
    1. [Multica v0.8.0：把 Coding Agent 放进团队研发流程](multica-01-why-multica.md)
    2. [用 Issue 和 Workflows 串起开发、审查与验收](multica-02-issues-workflows.md)
    3. [任务在哪里运行：Daemon、Runtime、项目资源与并发](multica-03-runtime-daemon-workspace.md)
    4. [Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索](multica-04-skill-mcp-knowledge.md)
    5. **把自己的电脑接入 Multica：连接、运行记录与常见问题**（当前）
    6. [从任务到代码合并请求：Multica 如何组织交付](multica-06-git-task-isolation.md)
    7. [多 Agent 怎么接力：Squad、阶段子任务与 Wakeup](multica-07-task-contract-pitfalls.md)
    8. [让 Multica 持续工作：Autopilot、事件触发与可靠交付](multica-08-practical-conclusions.md)

    [查看专栏目录](../../series/index.md#multica-v080)

![添加执行电脑](images/multica-05-execution-environment-pitfalls/quickstart-add-computer.png)

*把安装了 Coding Agent 的电脑连接进来，平台才有实际执行环境。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 先看是否真的开始执行

Issue 还在排队时，先看目标 Runtime 是否在线、Agent 和机器并发是否已满。进入 Run 后再检查 CLI 启动、认证、仓库检出和构建日志。

可以先运行：

```text
multica daemon status
```

自己的终端能运行 CLI，也需要确认 Daemon 使用的系统用户、PATH（系统查找可执行程序的路径列表）、网络代理与账号认证是否相同。服务进程常常不具备交互式终端里的全部环境。

![Run 执行日志](images/multica-05-execution-environment-pitfalls/tutorial-execution-log.png)

*从任务进入执行记录，查看工具动作和运行过程，定位任务停在何处。 图片来源：Multica 官方 GitHub 仓库（v0.8.0）。*

## 自部署时，反向代理要连对几条路径

反向代理负责把外部请求转发给前端或后端。自部署使用单域名时，官方文档单列了 /health、浏览器实时通道 /ws，以及 Daemon 长连接 /api/daemon/ws。只让首页返回 200，不能证明这些路径可用。

Daemon 长连接未正确代理时可能退回轮询。发现更新延迟或连接行为异常，应查服务日志和路由，不要只换模型。

修改 `.env` 环境配置文件后，单纯运行 `docker compose restart`（重启容器）不会重新读取配置；需要按部署文档重建容器。核对生效值时看运行配置，不能只确认文件已经保存。

## 进程存活与服务就绪不同

/health 是存活检查，不能证明数据库和迁移已经准备好。升级后应检查 /readyz 返回的数据库与迁移结果。

容器镜像是打包好的运行程序，tag 是它的版本标签。如果标签固定在旧版，`pull`（拉取镜像）仍然只拉同一个版本。升级前看实际 tag、镜像和启动日志，不能用“重启过了”代表已升级。数据库迁移前也要保留可恢复备份。

这些检查比在页面里反复刷新更接近问题根因。

## 工作目录隔离不等于安全沙箱

v0.8.0 安全文档明确：Multica 不承诺提供文件系统沙箱，也就是限制程序能读写哪些文件的机制。默认 Run 继承 Daemon 所属系统用户的完整权限；独立克隆副本或 Git worktree（工作树） 只隔离代码现场，不阻止读取该用户可访问的其他文件。

因此需要安全边界时，应使用专用系统用户、容器或虚拟机，并只提供任务必要的挂载和凭据。工具自身的审批或沙箱选项需要按具体平台核验，不能凭界面上有“隔离目录”就假设机器安全。

这条限制也改变了排障方式：权限被拒绝时，先确认拒绝来自系统、容器、Coding Agent 还是 CLI 自身，不要自动放宽整台机器权限。

## 网络错误与代码失败分别处理

构建工具会启动子进程。父进程有代理，子进程仍可能因环境过滤而无法下载；连接超时、传输无进展和总耗时也不是同一种故障。

相反，如果测试已经运行并给出确定断言失败，就应检查项目行为。不能因为在 Windows 上出现错误，就一概归为 Sandbox（沙箱限制）。

临时网络故障可以有限重试；push（推送代码）或创建 PR（代码合并请求） 返回不明确时，先查远端结果，避免重复创建。

## 恢复现场要核对版本

官方运行文档描述了 Daemon 重启后的重新注册和未正常结束任务恢复。但这些机制不保证任意命令都能无副作用重放。

恢复时记录候选 Commit（待交付的提交版本）、工作树、目标分支、工具环境及已完成动作；确认仍是同一版本，再复用有效测试结果。新的代码或依赖会使相关证据失效。

可靠排障最后应能回答：失败发生在哪一层，改动修复了哪一项条件，以及重新执行有没有产生重复副作用。

## 参考资料

- 项目主页：`https://multica.ai`
- 固定版本文档与配图：`https://github.com/multica-ai/multica/tree/v0.8.0`

---

**系列导航**：[← 上一篇：Skills 与 MCP 怎么配：方法复用、工具绑定和知识检索](multica-04-skill-mcp-knowledge.md) · [专栏目录](../../series/index.md#multica-v080) · [下一篇：从任务到代码合并请求：Multica 如何组织交付 →](multica-06-git-task-isolation.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
