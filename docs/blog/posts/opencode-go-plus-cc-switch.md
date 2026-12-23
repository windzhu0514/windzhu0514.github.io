---
title: "OpenCode Go Plus 接入实战：用 CC Switch 连接 Claude Code 与 Codex"
description: "一份模型订阅，接入两套熟悉的工作流。配置时先分清上游协议，再处理模型列表和工具兼容性。"
date: 2026-10-15
categories: ["AI", "效率技巧"]
tags: ["OpenCode", "CC Switch", "Claude Code", "Codex"]
authors:
  - James Li
draft: false
---

# OpenCode Go Plus 接入实战：用 CC Switch 连接 Claude Code 与 Codex

> 一份模型订阅，接入两套熟悉的工作流。配置时先分清上游协议，再处理模型列表和工具兼容性。

`API Error: 400 Model does not support this protocol.`

我把 `gemini-4-argon-contributor` 填进 CC Switch，协议改成 `messages`，依然报错。继续排查才发现，这个模型需要走 Gemini 原生接口。

OpenCode Go Plus 可以接入 Claude Code 和 Codex，但不同模型的接法有差异。只复制一个地址、再把所有模型塞进同一张供应商卡片，很容易卡在这里。

我更看重这件事带来的工作流选择：**写代码时，我更偏好 Claude Code 的 Agent；需要处理文件、调研和交付物时，ChatGPT 桌面端的功能入口更集中。** 同一份模型订阅，可以分别配给两边使用。

<!-- more -->

![CC Switch 聚合模式概览](images/opencode-go-plus-cc-switch/cover.png)

*图片来源：CC Switch 官方文档。本文界面图片均为官方配置示例，模型和供应商以实际配置为准。*

## 先分清订阅、模型和客户端

OpenCode Go Plus 提供模型调用额度。Claude Code、Codex 负责组织任务、调用工具、编辑文件。CC Switch 管理供应商配置，并在路由或聚合模式下转发请求、处理支持的协议转换。

换上游模型之后，客户端的工作流还在，但模型理解任务和使用工具的表现会变。用 Claude Code 调 DeepSeek，回答和决策来自 DeepSeek；客户端名称不会把它变成 Claude 模型。

Go Plus 当前标价为 **40 美元/月**，Go 为 10 美元/月；Plus 提供更高额度，仍有使用限制。它主要面向编码 Agent 流量。本文介绍编码接入，不把桌面端的全部办公、聊天和批量处理用途都算作套餐承诺。[OpenCode Go 官方说明](https://opencode.ai/v2/docs/console/go/)

这里的“ChatGPT / Codex 接入”，具体操作对象是**桌面应用中的 Codex 本地工作环境及其模型供应商配置**。这套配置不能据此推导为普通 ChatGPT 网页聊天也能换成 Go 模型。ChatGPT Work 和 Codex 在桌面端有重叠能力，Codex 提供更直接的 Git、命令和差异审查视图。[OpenAI 桌面端使用说明](https://learn.chatgpt.com/docs/use-chatgpt)

![选择模型后，请求经 CC Switch 发给对应供应商](images/opencode-go-plus-cc-switch/04-flowchart-model-routing.png)

*图片来源：CC Switch 官方文档。图中供应商仅作路由示意。*

## 按协议拆供应商，后面会省事很多

在 OpenCode Console 开通套餐、获取 API Key 后，先准备好下面这组连接信息。公开分享配置时，把密钥统一替换成 `YOUR_OPENCODE_GO_API_KEY`。

Go 的基础地址是：

```text
https://opencode.ai/inference/go
```

我建议按上游协议命名供应商，排查时可以直接看出请求应该去哪：

| 建议供应商名 | 模型示例 | 上游协议 | 最终请求路径 |
| --- | --- | --- | --- |
| OpenCode Go Messages | `minimax-m3` | Anthropic Messages | `/v1/messages` |
| OpenCode Go Chat | `deepseek-v4-pro`、`glm-5.3`、`kimi-k3` | OpenAI Chat Completions | `/v1/chat/completions` |
| OpenCode Go Responses | `grok-4.7`、`gpt-6-luna` | OpenAI Responses | `/v1/responses` |
| OpenCode Go Gemini | `gemini-4-argon-contributor` | Gemini 原生 | `/v1/models/模型ID:generateContent` |

上表按 Go 官方端点表整理，Gemini 的 `generateContent` 路径我也直接请求验证过。模型目录和协议支持可能调整，添加新模型前重新看端点表。[Go 模型端点表](https://opencode.ai/v2/docs/console/go/#endpoints)

排查时，我也试过让 DeepSeek V4 Pro 走 Messages，当时能正常返回。已经跑通的配置可以保留，但官方推荐端点与额外兼容接口要分开看，不能把一个模型的成功推广到整个套餐。

**“获取模型列表”成功，只能证明拿到了目录。** 模型是否能按所选协议响应、能否使用工具，还要继续验证。

## Claude Code：选对上游协议，再开启聚合

在 CC Switch 左侧选择 **Claude Code**，添加供应商。第一次建议只配一个模型，跑通后再扩充。

以 MiniMax M3 为例，选择 Anthropic Messages 上游协议，配置思路如下：

| 配置项 | 填写内容 |
| --- | --- |
| 供应商名称 | `OpenCode Go Messages` |
| 基础地址 | `https://opencode.ai/inference/go` |
| 密钥 | 自己的 Go API Key |
| 默认模型及模型列表 | `minimax-m3` |

Messages 客户端通常会追加 `/v1/messages`。保存后，以日志中的完整 URL 为准，确认最终落到 `https://opencode.ai/inference/go/v1/messages`，避免漏路径或重复拼接 `/v1`。

如果想用 DeepSeek、GLM、Kimi，另建 `OpenCode Go Chat`，将上游协议选为 **OpenAI Chat Completions**，基础地址填 `https://opencode.ai/inference/go/v1`。Claude Code 发出的 Messages 请求，由 CC Switch 转换成上游接受的格式；因此要启用经过本地服务的路由或聚合模式。[CC Switch 路由说明](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/4-proxy/4.2-routing.md)

Grok 4.7 则单独放进 `OpenCode Go Responses`：

```text
基础地址：https://opencode.ai/inference/go/v1
上游协议：OpenAI Responses
apiFormat：openai_responses
模型 ID：grok-4.7
```

我直接请求 Grok 的 Responses 接口时能正常返回，但接进 Claude Code 后，还要继续验证真实工具调用。不要为了加入 Grok，把已有 Messages 供应商整张卡片的协议改掉。

接着在「聚合」页加入需要的供应商，选择默认项并开启聚合。回到 Claude Code，输入 `/model` 选择对应条目。Claude Code 与 Codex 的聚合名单要分别配置。[CC Switch 聚合手册](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/4-proxy/4.6-aggregation.md)

![Claude Code 中的聚合模型列表](images/opencode-go-plus-cc-switch/03-claude-code-model-picker.png)

*图片来源：CC Switch 官方文档。截图展示多供应商效果，不代表所有条目都属于 Go Plus。*

模型换好后，给它一个小而完整的任务：读取临时目录中的文本，修改指定一句话，再运行一条检查命令。确认文件真的变化、命令结果能返回，才继续让它处理项目。

## Codex：上游分组照用，客户端配置另做

在 CC Switch 左侧切到 **Codex**，重新添加所需供应商。先用 Responses 组里的单个模型建立最小配置，再逐个增加其他协议组。

这里有两套协议需要区分：**Codex 对外使用的协议，与 CC Switch 连接上游的协议。** 经过本地转换时，Codex 配置中的 `wire_api` 仍为 `responses`；DeepSeek 等模型的上游协议可以是 Chat Completions。

下面是用于理解配置关系的 TOML 片段。地址必须采用 CC Switch 实际生成的本地地址；密钥、模型目录等由它管理，不能只复制这几行就当作完整配置：

```toml
model_provider = "custom"
model = "<CC Switch 生成的模型 ID>"

[model_providers.custom]
name = "CC Switch"
base_url = "http://127.0.0.1:<本地端口>/v1"
wire_api = "responses"
```

Codex 支持自定义供应商和请求头。直接连接上游时填上游地址，经过 CC Switch 时填本地路由地址，二者不能混写。[Codex 配置说明](https://developers.openai.com/codex/config-advanced/)

供应商加入聚合、模型列表更新后，**彻底退出桌面端 Codex，再重新打开**，然后选择目标模型。模型目录由客户端单独加载，接口返回了 `/models` 列表，不代表界面已刷新。[CC Switch 客户端刷新说明](https://github.com/farion1231/cc-switch/blob/main/docs/guides/aggregation-mode-guide-zh.md)

![Codex 聚合模型选择器](images/opencode-go-plus-cc-switch/02-codex-model-picker.png)

*图片来源：CC Switch 官方文档。选择时同时核对模型名和供应商来源。*

如果官方额度耗尽后，第三方模型也出现发送键被禁用、列表只剩 Luna Reserve 的情况，CC Switch 项目建议临时将第三方供应商设为默认，彻底重启后新建会话；额度恢复后再切回。这个现象发生在请求发出前，重试 API Key 通常解决不了。[项目排障说明](https://github.com/farion1231/cc-switch/blob/main/docs/guides/aggregation-mode-guide-zh.md#官方额度用完后第三方模型也发不出去怎么办)

![CC Switch 的 Codex 聚合页](images/opencode-go-plus-cc-switch/01-cc-switch-aggregation.png)

*图片来源：CC Switch 官方文档。默认供应商按自己的账号状态选择。*

## 能回复之后，还要过几道兼容性检查

遇到 `MissingSessionID`，检查客户端版本及代理是否保留会话标识。Go 要求每段对话有稳定的 session ID；官方说明目前能识别 Claude Code、Codex 的原生会话头，但部分版本或代理会漏传。自行补 `x-opencode-session` 时，同一对话保持稳定，不同对话分别生成。[Go 客户端要求](https://opencode.ai/v2/docs/console/go/#where-can-i-use-it)

遇到 `ModelProtocolUnsupported`，对照模型端点表检查上游协议。尤其不要把 Grok 的 Responses 接口改成 Messages，或把 Gemini 原生接口当成普通聊天接口。

Gemini 还让我卡在了路径拼接上。我当时用的是 CC Switch **4.0.12**，请求被拼到了 `/v1beta/models/...`，返回 404；改为直接请求 Go 的 `/v1/models/...:generateContent`，就能正常返回。问题定位到了当时版本的路径拼接逻辑，后续版本是否修复，要看更新说明和实际日志。遇到这种情况，可以先用 OpenCode 原生入口，不必继续在三个不匹配的协议间反复切换。

另外，Gemini Argon Contributor 和 Muse Spark Contributor 的训练、保留政策与其他模型有差异。接入工作材料前，先核对对应条款。[Go 隐私说明](https://opencode.ai/v2/docs/console/go/#privacy)

还有一种容易误判的情况：最小文本请求返回 200，真实任务却失败。客户端会额外发送工具定义、推理参数、图片或其他字段；“能回答 hi”没有覆盖这些内容。应检查真实失败请求，不要据此直接判断模型服务宕机。

验收可以停在一个明确结果上：**目标客户端里选中目标供应商，完成一次读文件、改文件、执行检查的任务，并在 CC Switch 日志中确认请求走向。** 普通回复、目录可见、真实任务成功，是不同的检查结果。

## 两个客户端，我会按任务分工

就编码任务而言，我更偏好 Claude Code 的 Agent 工作流：在项目目录里梳理调用关系、修改代码、执行命令、继续修正，操作比较集中。它也允许为子 Agent 配置独立上下文、工具和模型。这能解释我的偏好，但不足以证明它在所有项目和模型上都更强。[Claude Code 子 Agent 文档](https://code.claude.com/docs/en/sub-agents)

ChatGPT 桌面端吸引我的地方是功能覆盖更广、更集中：开发工作之外，还能承接调研、文件分析和文档、演示文稿等交付物。具体入口受账号、系统和插件影响，换成第三方模型后，也要重新确认工具能否协同工作。[ChatGPT Work 使用说明](https://learn.chatgpt.com/docs/use-chatgpt)

Claude Code 也能通过工具扩展处理这些工作，Codex 也具备编码 Agent 能力。这里比较的是我的工作流偏好与客户端集成方式，不做模型能力排名。

因此，我会把 Claude Code 留作主要编码入口，把 ChatGPT 桌面端留给需要多种工具和交付形式的任务。Go Plus 则作为编码模型来源，按协议分别接入。第一次只放一个模型，完成真实小任务，再逐步扩充列表。

*文中价格、接口与界面说明核验于 2026 年 10 月 15 日；踩坑过程中的版本已在对应段落标明。*

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
