---
title: "mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的"
description: "流量已经进来了，Flow 列表却滚得看不清。此时真正的问题不是“还能抓什么”，而是“这次只想看哪一类请求”。"
date: 2026-08-24T11:00:00+08:00
categories: ["网络工具", "工程实践", "mitmproxy 系列"]
tags: ["mitmproxy", "Flow Filter", "抓包"]
authors:
  - James Li
draft: false
---

# mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的

> 流量已经进来了，Flow 列表却滚得看不清。此时真正的问题不是“还能抓什么”，而是“这次只想看哪一类请求”。

Flow Filter 是 mitmproxy 的查询语言。它不负责把流量送进代理，也不自动修改请求；它只回答一个问题：**当前这条 Flow 是否匹配。**

这个答案可以拿去控制界面显示、交互拦截、终端输出和文件保存。先把表达式写准，再决定用在哪里。

<!-- more -->

??? info "mitmproxy 实战系列（共 6 篇 · 当前第 3 篇）"
    1. [mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界](mitmproxy-modes-guide.md)
    2. [mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败](mitmproxy-app-traffic-troubleshooting.md)
    3. **mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的**（当前）
    4. [mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求](mitmproxy-addon-guide.md)
    5. [mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选](mitmproxy-save-replay-guide.md)
    6. [mitmdump 自动化落地：Docker、CI、流量落盘与安全边界](mitmdump-automation-guide.md)

    [查看专栏目录](../../series/index.md#mitmproxy)

![图：Flow Filter 由条件、逻辑运算符与分组组成](images/mitmproxy-flow-filter-guide/01-filter-anatomy.png)

---

## 先记住一个骨架

假设目标是 `api.example.com` 上创建订单的 POST 请求，最稳妥的写法不是一步到位，而是逐层加条件：

```text
~d ^api\.example\.com$
```

```text
~d ^api\.example\.com$ & ~m ^POST$
```

```text
~d ^api\.example\.com$ & ~m ^POST$ & ~u /v1/orders
```

这里有四个逻辑符号：

| 符号 | 含义 | 示例 |
|---|---|---|
| `!` | 不匹配 | `!~a` 排除静态资源 |
| `&` | 同时满足 | `~d example.com & ~m POST` |
| `\|` | 满足任一 | `~c 500 \| ~c 502` |
| `(...)` | 先计算一组 | `~s & (~c 500 \| ~c 502)` |

[官方 Filter expressions 文档](https://docs.mitmproxy.org/stable/concepts/filters/)还有两个容易忽略的规则：相邻条件默认按 AND 处理；不带 `~` 操作符的普通字符串会按 URL 正则匹配。

所以这两条意思相同：

```text
~d example.com ~m POST
~d example.com & ~m POST
```

我更建议显式写 `&`。表达式变长后，省掉的一个字符会换来更高的误读成本。

---

## 四层收窄：域名、方法、路径、内容

### 第一层：先锁定域名

```text
~d ^api\.example\.com$
```

`~d` 只看域名。首尾锚点可以避免 `api.example.com.evil.test` 之类的相似字符串混进来；点号写成 `\.`，表示字面量的点。

### 第二层：叠加请求方法

```text
~d ^api\.example\.com$ & ~m ^POST$
```

`~m` 是方法正则。默认匹配不区分大小写，但把目标写完整仍更清楚。

### 第三层：限定完整 URL

```text
~d ^api\.example\.com$ & ~m ^POST$ & ~u /v1/orders(?:\?|$)
```

`~u` 匹配完整 URL。路径后接 `(?:\?|$)`，可以同时容纳无查询参数和带查询参数的请求，又不会误收 `/v1/orders-preview`。

### 第四层：最后才查 Header 或 Body

只看 JSON 请求：

```text
~d ^api\.example\.com$ & ~tq application/json
```

只看带 Authorization 字段的请求，但不读取凭据内容：

```text
~d ^api\.example\.com$ & ~hq ^authorization:
```

再按业务字段收窄：

```text
~d ^api\.example\.com$ & ~bq '"order_id"\s*:\s*"A123"'
```

Header 和 Body 搜索更接近业务语义，也更耗处理成本。先用域名、方法和 URL 缩小集合，通常更快，也更容易发现是哪一步写错。

![图：从域名到 Body 的四层收窄阶梯](images/mitmproxy-flow-filter-guide/02-narrowing-ladder.png)

---

## 请求条件与响应条件不要混写

Flow 刚出现时可能只有请求，还没有响应。此时 `~c`、`~hs`、`~bs` 都不会命中。

常用条件可以按方向记：

| 请求侧 | 响应侧 | 两侧或 Flow 状态 |
|---|---|---|
| `~m` 方法 | `~c 500` 状态码 | `~h` 任一侧 Header |
| `~u` URL | `~hs` 响应 Header | `~b` 任一侧 Body |
| `~hq` 请求 Header | `~bs` 响应 Body | `~e` 传输错误 |
| `~bq` 请求 Body | `~ts` 响应 Content-Type | `~replay` 重放 Flow |
| `~tq` 请求 Content-Type | `~s` 已有响应 | `~marked` 已标记 |

要找 500 和 502 响应，可以写：

```text
~s & (~c 500 | ~c 502)
```

这里不能写 `~c 5\d\d`。当前实现中，`~c` 参数是一个十进制整数，只做状态码精确比较。若要覆盖多种状态码，就用 `|` 明确列出。

另一个常见误解是 `~e`。它匹配的是连接中断、无效上游响应等 **Flow error**，不是 HTTP 404 或 500；HTTP 错误状态仍然是正常响应，要用 `~c`。

![图：请求侧、响应侧与 Flow 状态条件的边界](images/mitmproxy-flow-filter-guide/03-request-response-sides.png)

---

## 同一条过滤器，放在三个位置会产生三种后果

### 只想让界面安静：`view_filter`

```bash
mitmweb --set view_filter='~d ^api\.example\.com$ & !~a'
```

这只是隐藏不匹配的 Flow。流量仍然经过代理，Addon 仍可能处理它，未显示的 Flow 也没有被删除。

### 想停下来手工检查：`intercept`

```bash
mitmproxy --set intercept='~d ^api\.example\.com$ & ~m ^POST$'
```

匹配的 Flow 会被交互式暂停，等待放行或修改。它适合少量、明确的目标请求。表达式太宽会让客户端大面积等待，因此 `intercept` 不是另一种显示过滤。

`mitmdump` 是非交互入口，没有这种暂停式拦截能力。

### 只保存证据子集：`save_stream_filter`

```bash
mitmdump \
  --set save_stream_file=orders.mitm \
  --set save_stream_filter='~d ^api\.example\.com$ & ~m ^POST$'
```

这次过滤会改变落盘内容：不匹配的 Flow 不会进入 `orders.mitm`。如果文件是事故证据，先确认过滤器不会漏掉重定向、鉴权和错误分支。

![图：View、Intercept 与 Save 使用同一表达式但后果不同](images/mitmproxy-flow-filter-guide/04-three-uses.png)

---

## 别把 Flow Filter 只理解成 HTTP 搜索框

mitmproxy 还能区分多种 Flow 类型：

```text
~http
~websocket
~tcp
~udp
~dns
```

例如只看 WebSocket：

```text
~websocket
```

只看 DNS 中包含目标域名的 Flow：

```text
~dns & example.com
```

`~bq` 与 `~bs` 对 WebSocket、TCP、UDP 也会按消息方向匹配，但“能过滤”不代表每种协议都具备同样的编辑与 Replay 能力。后续使用前仍要看对应协议限制。

![图：HTTP、WebSocket、TCP、UDP 与 DNS 的过滤入口](images/mitmproxy-flow-filter-guide/05-protocol-filters.png)

### `@focus` 不是另一种过滤语法

在交互命令里，还会见到：

```text
@focus
@shown
@marked
```

它们是 Flow Selector，用来指向当前焦点、当前显示或已标记的 Flow。例如 `:replay.client @focus`。Selector 依赖界面状态，不能直接拿去填写 `view_filter` 或 `save_stream_filter`。

---

## 结果为空，按这个顺序拆

1. 先只保留 `~d`，确认域名确实匹配。
2. 再逐个加 `~m`、`~u`，不要同时加入五个条件。
3. 检查该 Flow 是否已经有响应；没有响应时先去掉 `~c`、`~hs`、`~bs`。
4. Header 按 `name: value` 整行匹配，字段名可从 `^authorization:` 这类边界开始。
5. 带空格或 JSON 标点的正则用引号包住。
6. OR 条件加括号，避免把 `A & B | C` 的意图交给读者猜。
7. 确认使用位置：隐藏、暂停和不落盘不是同一种现象。

![图：过滤结果为空或过宽时的七步检查](images/mitmproxy-flow-filter-guide/06-filter-debug-checklist.png)

最后留一条可直接改的模板：

```text
~d ^api\.example\.com$ & ~m ^POST$ & ~u /v1/orders(?:\?|$) & ~tq application/json
```

先替换域名、方法和路径，确认有结果，再考虑 Header 与 Body。++好的过滤器不是最长的那条，而是每增加一个条件都知道排除了什么。++

下一篇进入 Python Addon：过滤器负责选中 Flow，Addon 则负责在事件发生时读取、记录或修改它。

---

你最常用哪一种过滤维度：域名、接口路径，还是响应状态？

---

**系列导航**：[← 上一篇：mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败](mitmproxy-app-traffic-troubleshooting.md) · [专栏目录](../../series/index.md#mitmproxy) · [下一篇：mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求 →](mitmproxy-addon-guide.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
