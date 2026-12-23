---
title: "mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选"
description: "“把这次抓包保存下来，下次再放一遍。”这句话里可能藏着四种完全不同的需求："
date: 2026-08-24T13:00:00+08:00
categories: ["网络工具", "工程实践", "mitmproxy 系列"]
tags: ["mitmproxy", "HAR", "Replay", "接口回归"]
authors:
  - James Li
draft: false
---

# mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选

“把这次抓包保存下来，下次再放一遍。”这句话里可能藏着四种完全不同的需求：

- 下次还要在 mitmproxy 里查看、过滤或改写；
- 要交给浏览器 DevTools 或其他通用工具；
- 要把历史请求再次发给真实服务器；
- 要让客户端拿到历史响应，不访问真实服务器。

它们分别对应原生 Flow、HAR、Client Replay 和 Server Replay。名字都和“保存、重放”有关，数据方向却不同。选错之后，不是文件打不开，就是请求发到了不该访问的环境。

<!-- more -->

??? info "mitmproxy 实战系列（共 6 篇 · 当前第 5 篇）"
    1. [mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界](mitmproxy-modes-guide.md)
    2. [mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败](mitmproxy-app-traffic-troubleshooting.md)
    3. [mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的](mitmproxy-flow-filter-guide.md)
    4. [mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求](mitmproxy-addon-guide.md)
    5. **mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选**（当前）
    6. [mitmdump 自动化落地：Docker、CI、流量落盘与安全边界](mitmdump-automation-guide.md)

    [查看专栏目录](../../series/index.md#mitmproxy)

![图：原生 Flow、HAR、Client Replay、Server Replay 的四个方向](images/mitmproxy-save-replay-guide/01-four-directions.png)

---

## 问题一：文件以后主要给谁用

### 还要回到 mitmproxy：保存原生 Flow

最直接的命令：

```bash
mitmdump -w capture.mitm
```

`.mitm` 是本文采用的文件扩展名，方便人识别；mitmproxy 并不强制这个后缀。文件保存的是 mitmproxy 能重新构造的 Flow 状态，适合继续用 mitmweb 查看、用 Filter 筛选、用 Addon 离线处理或进行 Replay。

重新打开：

```bash
mitmweb -r capture.mitm
```

如果只想留下订单 POST 请求，不要覆盖原文件，另写一个副本：

```bash
mitmdump -nr capture.mitm -w orders.mitm \
  '~d ^api\.example\.com$ & ~m ^POST$ & ~u /v1/orders'
```

`-n` 不启动代理服务，`-r` 读文件，`-w` 写新文件。原始 `capture.mitm` 保持只读，`orders.mitm` 才是分析副本。

### 要交给通用 HTTP 工具：导出 HAR

```bash
mitmdump --set hardump=capture.har
```

HAR 是常见的 HTTP 交换格式，适合导入浏览器 DevTools 或其他支持 HAR 的工具。当前 mitmproxy 也能读取 HAR，但 HAR 不应被当作原生 Flow 的完整等价物：mitmproxy 的协议状态、标记、错误与特有元数据，不一定都能在通用格式里保真表达。

还有一个运行时差异。[官方 Options 文档](https://docs.mitmproxy.org/stable/concepts/options/)明确指出，`mitmdump` 开启 `hardump` 后会把 Flow 保存在内存中，并在退出时写出 HAR。长时间或高流量抓取时，这不是理想的主存档方式。

可以先限制集合：

```bash
mitmdump \
  --set hardump=orders.har \
  --set save_stream_filter='~d ^api\.example\.com$ & ~m ^POST$'
```

更稳妥的习惯仍是：原生 Flow 做主档，需要交换时再生成 HAR 副本。

![图：原生 Flow 面向 mitmproxy，HAR 面向通用 HTTP 工具](images/mitmproxy-save-replay-guide/02-native-vs-har.png)

---

## 问题二：重放时，谁去访问谁

### Client Replay：mitmproxy 重新请求真实服务器

```text
保存的请求 → mitmproxy → 真实服务器 → 新响应
```

命令：

```bash
mitmdump -nC capture.mitm -w replay-result.mitm
```

`-C` 读取保存文件并执行 Client Replay，`-n` 不额外启动代理监听，`-w` 把这次服务器返回的新结果写入另一文件。

它适合回归接口、比较新旧响应，或验证服务端修复。但要先回答三个问题：

1. 保存请求里是否还有有效 Cookie、Token、签名和时间戳？
2. POST、PATCH、DELETE 是否会重复下单、扣费、发消息或删除数据？
3. 目标域名现在是否仍指向正确的隔离环境？

%%不要把来源不明的生产抓包直接 Client Replay。%% 对 Replay 而言，“当时只是查看了一次”不代表“现在重发没有副作用”。

![图：Client Replay 把保存请求重新发送给真实服务器](images/mitmproxy-save-replay-guide/03-client-replay.png)

### 默认串行，不等于原始并发

[官方 Features 文档](https://docs.mitmproxy.org/stable/overview/features/)说明，Client Replay 默认逐条发送：上一条得到响应后，才开始下一条。原始客户端可能同时发出多条请求，因此重放后的顺序、竞争条件和总耗时都可能改变。

当前 `client_replay_concurrency` 只接受：

- `1`：默认，单个在途请求；
- `-1`：不限制在途数量。

```bash
mitmdump -nC capture.mitm \
  --set client_replay_concurrency=-1 \
  -w replay-parallel.mitm
```

`-1` 不是“恢复原始并发”。它只是取消 mitmproxy 的并发上限，并不会还原客户端当时精确的启动间隔、连接复用与调度顺序。需要并发可重复测试时，应让负载工具显式描述场景。

---

## Server Replay：客户端照常请求，mitmproxy 返回历史响应

```text
当前客户端 → mitmproxy → 保存的响应
                         × 真实服务器
```

一个更安全的离线起点：

```bash
mitmdump \
  --set server_replay=capture.mitm \
  --set server_replay_extra=404 \
  --set connection_strategy=lazy
```

`server_replay_extra=404` 很关键。默认值是 `forward`，未匹配请求会继续访问真实上游；如果目标是离线测试或隔离 Mock，这会悄悄打破边界。也可以设为 `kill`，让连接直接失败。

`connection_strategy=lazy` 会尽量推迟建立上游连接，使离线 Server Replay 成为可能。但“未连上游”仍要靠未命中策略验证，不能只凭网络看起来安静就认定完全离线。

![图：Server Replay 的命中、未命中与真实上游边界](images/mitmproxy-save-replay-guide/04-server-replay.png)

---

## 问题三：Server Replay 怎么判断“这是同一个请求”

当前官方实现会把请求的一组字段组成匹配键。默认包含：

- scheme、method、path；
- host 与 port；
- 查询参数；
- 请求内容。

请求 Header 默认不参与；如果业务通过某个 Header 区分版本或租户，可以明确加入：

```bash
mitmdump \
  --set server_replay=capture.mitm \
  --set server_replay_use_headers=x-api-version \
  --set server_replay_extra=404
```

反过来，时间戳、随机数或追踪参数每次都会变化时，可以只忽略明确无关的参数。不要一上来就打开 `server_replay_ignore_content` 或 `server_replay_ignore_host`；匹配变宽后，不同业务请求可能拿到同一份历史响应。

还有两个默认行为需要知道：

- 命中一次后，保存 Flow 默认从 Replay 队列中取走；需要重复返回同一响应时，设 `server_replay_reuse=true`。
- 返回前默认刷新 Date、Expires、Last-Modified 和 Cookie 过期时间；需要逐字检查历史时间字段时，设 `server_replay_refresh=false`。

![图：Server Replay 匹配键与可调松紧项](images/mitmproxy-save-replay-guide/05-server-match-key.png)

---

## 问题四：Replay 到底能复现多少

Replay 能复用数据，不会自动复原环境。以下差异都可能改变结果：

| 边界 | 可能变化 |
|---|---|
| 身份与时间 | Token 过期、Cookie 变化、签名时间窗失效 |
| 服务端状态 | 数据已被修改、幂等键已消费、依赖服务版本变化 |
| 并发与连接 | Client Replay 默认串行，连接复用与顺序不同 |
| 匹配规则 | Server Replay 可能因动态参数未命中，或因放宽条件误命中 |
| 响应时间字段 | Server Replay 默认刷新日期与 Cookie 过期时间 |
| 协议能力 | 并非所有已保存 Flow 都支持 Replay |

[官方 Protocols 文档](https://docs.mitmproxy.org/stable/concepts/protocols/)当前列出的限制包括：HTTP/3 Client Replay 已知不可用；WebSocket、DNS、通用 TCP 和 UDP 都不支持 Client 或 Server Replay。

因此，看到 Flow 能被保存、打开和过滤，不能推出它一定能重放。

![图：身份、状态、并发、匹配、时间与协议六类复现边界](images/mitmproxy-save-replay-guide/06-reproducibility-boundaries.png)

---

## 最后用四句话选择

- **还要在 mitmproxy 里继续处理**：保存原生 Flow。
- **要交给通用 HTTP 工具**：从原生主档导出 HAR 副本。
- **要重新访问真实服务器**：Client Replay，先确认写操作与凭据。
- **要用历史响应替代服务器**：Server Replay，显式设置未命中策略。

无论选哪一种，抓包文件都可能包含 Token、Cookie、个人信息和业务正文。原始文件按敏感数据保存；需要分享时，从副本脱敏，不要直接覆盖主档，也不要提交到代码仓库。

下一篇是本系列收束：如何把 `mitmdump` 放进 Docker 与 CI，处理端口、CA、落盘轮转、资源限制、日志和优雅停止。

---

你下一次保存抓包，主要是为了复盘、跨工具分享，还是做接口回归？

---

**系列导航**：[← 上一篇：mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求](mitmproxy-addon-guide.md) · [专栏目录](../../series/index.md#mitmproxy) · [下一篇：mitmdump 自动化落地：Docker、CI、流量落盘与安全边界 →](mitmdump-automation-guide.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
