---
title: "mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求"
description: "先看一份可以直接保存为 capturenotes.py 的脚本："
date: 2026-08-24T12:00:00+08:00
categories: ["网络工具", "工程实践", "mitmproxy 系列"]
tags: ["mitmproxy", "Python", "Addon", "抓包"]
authors:
  - James Li
draft: false
---

# mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求

先看一份可以直接保存为 `capture_notes.py` 的脚本：

<!-- more -->

??? info "mitmproxy 实战系列（共 6 篇 · 当前第 4 篇）"
    1. [mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界](mitmproxy-modes-guide.md)
    2. [mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败](mitmproxy-app-traffic-troubleshooting.md)
    3. [mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的](mitmproxy-flow-filter-guide.md)
    4. **mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求**（当前）
    5. [mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选](mitmproxy-save-replay-guide.md)
    6. [mitmdump 自动化落地：Docker、CI、流量落盘与安全边界](mitmdump-automation-guide.md)

    [查看专栏目录](../../series/index.md#mitmproxy)

```python
import logging

from mitmproxy import ctx, http

logger = logging.getLogger(__name__)


class CaptureNotes:
    def load(self, loader):
        loader.add_option(
            name="target_host",
            typespec=str,
            default="api.example.com",
            help="Only process flows for this exact host.",
        )

    def request(self, flow: http.HTTPFlow):
        if flow.request.pretty_host != ctx.options.target_host:
            return
        flow.request.headers["x-debug-capture"] = "1"

    def response(self, flow: http.HTTPFlow):
        if flow.request.pretty_host != ctx.options.target_host:
            return
        logger.info(
            "%s %s -> %s",
            flow.request.method,
            flow.request.path,
            flow.response.status_code,
        )

    def error(self, flow: http.HTTPFlow):
        if flow.request.pretty_host != ctx.options.target_host:
            return
        message = flow.error.msg if flow.error else "unknown"
        logger.warning("%s %s -> %s", flow.request.method, flow.request.path, message)


addons = [CaptureNotes()]
```

启动方式：

```bash
mitmdump -s capture_notes.py --set target_host=api.example.com
```

它做了三件事：只处理一个明确域名；给目标请求加调试 Header；记录方法、路径、状态或传输错误。没有框架封装，也没有业务依赖，正好用来拆 Addon 的核心机制。

![图：一个最小类式 Addon 的五段结构](images/mitmproxy-addon-guide/01-addon-anatomy.png)

---

## Addon 由事件 Hook 驱动

mitmproxy 处理流量时会触发一组名称固定的 Hook。Addon 实现其中需要的几个方法即可，不用主动等待请求。

[官方 Event Hooks 文档](https://docs.mitmproxy.org/stable/api/events.html)把 HTTP 生命周期分得很细。入门阶段先掌握四个：

| Hook | 发生时机 | 适合做什么 |
|---|---|---|
| `load(loader)` | Addon 首次加载 | 注册 Option 和 Command |
| `request(flow)` | 完整请求已读完 | 检查或修改请求 |
| `response(flow)` | 完整响应已读完 | 读取状态、修改响应、记录结果 |
| `error(flow)` | HTTP 传输发生错误 | 记录连接中断、无效上游响应等 |

一个 HTTP Flow 最终进入 `response` 或 `error`，不会两个都进。HTTP 404、500 仍是合法响应，应在 `response` 里看 `status_code`；`error` 不是“所有失败请求”的兜底别名。

![图：HTTP Flow 在 response 与 error 之间二选一](images/mitmproxy-addon-guide/02-event-timeline.png)

如果只想临时加一个 Header，模块级函数也能工作：

```python
def request(flow):
    flow.request.headers["x-debug-capture"] = "1"
```

但一旦需要配置、状态或多个 Hook，类式写法更容易控制边界。文件末尾的：

```python
addons = [CaptureNotes()]
```

就是把实例交给 mitmproxy 注册。

---

## 第一条守卫，决定脚本会改多少流量

修改请求前，先看这两行守卫：

```python
if flow.request.pretty_host != ctx.options.target_host:
    return
```

任何修改动作都应先经过明确守卫。否则一个看似无害的调试 Header 会被加到登录、支付、更新检查和第三方 SDK 请求上，甚至改变服务端缓存或签名结果。

守卫可以继续增加，但要保持可读：

```python
if flow.request.pretty_host != ctx.options.target_host:
    return

if flow.request.method != "POST":
    return

if not flow.request.path.startswith("/v1/orders"):
    return
```

如果条件已经复杂到需要多组 AND、OR 与正则，可以在 Addon 内调用 mitmproxy 的 Flow Filter API；但对三个精确条件，普通 Python 判断更容易测试，也更容易审查。

![图：Host、Method、Path 三道守卫缩小修改范围](images/mitmproxy-addon-guide/03-mutation-guard.png)

%%只有自己控制或明确获授权的环境，才应该让 Addon 修改在线流量。%% 对未知第三方服务，先把动作降为只读日志。

---

## 把环境差异放进 Option，不要散落在代码里

`load` 中的 `loader.add_option` 定义了一个字符串 Option：

```python
def load(self, loader):
    loader.add_option(
        name="target_host",
        typespec=str,
        default="api.example.com",
        help="Only process flows for this exact host.",
    )
```

运行时通过 `ctx.options.target_host` 读取。这样脚本不必为了测试环境、预发环境各复制一份：

```bash
mitmdump -s capture_notes.py --set target_host=staging-api.example.com
```

Option 会进入 mitmproxy 的统一配置系统，也能出现在交互工具的 Option 编辑器中。类型不匹配时，配置阶段就会暴露问题，比从环境变量里读取任意字符串更容易诊断。

![图：loader.add_option 注册、CLI 赋值、ctx.options 读取](images/mitmproxy-addon-guide/04-option-pipeline.png)

敏感值仍要区别对待。密码、Token 和私钥不适合直接写在命令行里，因为它们可能出现在进程列表、CI 日志和历史记录中。Addon 最好接收凭据文件路径，具体秘密由受限文件或专用 Secret 机制提供。

---

## 日志只记录定位所需的最少信息

官方示例使用 Python 标准库 `logging`，不需要自己拼终端输出。示例只记录：

- 请求方法；
- 路径；
- 响应状态或传输错误。

没有记录完整 URL，是因为查询参数常含搜索词、用户 ID、签名或临时 Token；没有打印 Header 与 Body，是因为其中可能有 Authorization、Cookie、手机号或业务数据。

如果确实需要关联请求，可以让自有测试客户端提供一个无敏感信息的 `X-Request-ID`，Addon 只记录这一字段。不要事后再指望靠正则把所有秘密完整脱敏。

`flow.error.msg` 也只适合诊断，不应被当作稳定的业务错误码。自动化判断应以你自己定义的结构化结果为准。

---

## 热加载很方便，但失败行为要知道

用 `-s` 加载的脚本会被监视。按[官方 Addon Overview](https://docs.mitmproxy.org/stable/addons/overview/)说明，文件修改后通常约一秒内重新导入和注册，不必重启代理，也不会丢失其他 Addon 或正在进行的 Flow。

失败分两类：

- 导入、`configure` 或 `running` 阶段出错：错误写入事件日志，失败版本保持未注册；修好再保存即可重试。
- `request`、`response` 等处理器内部抛异常：错误会记录，但 Addon 不会因此自动卸载。

第二种更危险。脚本还在运行，后续 Flow 会继续触发同一个错误。开发时应盯住事件日志；进入自动化后，应让异常日志能被采集和告警。

![图：脚本保存后的热加载成功与两类失败](images/mitmproxy-addon-guide/05-hot-reload.png)

热加载也不等于状态迁移。当前实例里的计数、缓存和打开的资源可能随旧实例注销而结束。需要持久状态时，应显式设计关闭、恢复与版本兼容，不要依赖编辑器保存行为。

---

## 最小测试：直接调用处理器

Addon 本质上是普通 Python 类。官方给出的最简单测试思路是：导入模块、实例化 Addon、直接调用事件方法。

实践中可以把判断拆成纯函数：

```python
def should_process(host: str, target_host: str) -> bool:
    return host == target_host
```

先用普通单元测试覆盖域名、方法和路径边界，再用少量构造 Flow 验证 Header 修改。mitmproxy 仓库内部的测试 helper 没有稳定 API 保证，不宜成为业务项目的长期依赖。

如果担心在线修改，可以先对已保存的 Flow 做离线转换：

```bash
mitmdump -ns capture_notes.py -r input.mitm -w output.mitm \
  --set target_host=api.example.com
```

`-n` 关闭代理服务器，`-r` 读取输入，`-w` 写出结果。这样不会把脚本直接放到实时客户端与服务器之间，但输出文件仍会包含脚本造成的修改，应保留原始 `input.mitm`，不要覆盖证据源。

![图：代码、单元测试、离线 Flow、受控在线流量四级验证](images/mitmproxy-addon-guide/06-test-path.png)

下一篇会处理保存与 Replay：`.mitm` 原生流文件、HAR、Client Replay 和 Server Replay 各自解决什么问题，又有哪些复现边界。

---

如果只写一个 Addon，你更想自动做哪件事：标记异常请求、修改测试响应，还是输出结构化日志？

---

**系列导航**：[← 上一篇：mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的](mitmproxy-flow-filter-guide.md) · [专栏目录](../../series/index.md#mitmproxy) · [下一篇：mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选 →](mitmproxy-save-replay-guide.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
