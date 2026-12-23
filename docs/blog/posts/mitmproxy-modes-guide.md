---
title: "mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界"
description: "mitmproxy 不是“开一个 8080 端口就结束”的抓包软件。看懂它，只需拆开三个维度：用哪个入口、流量怎么进来、HTTPS 为什么仍会失败。"
date: 2026-08-21
categories: ["网络工具", "工程实践", "mitmproxy 系列"]
tags: ["mitmproxy", "抓包", "HTTPS", "代理模式"]
authors:
  - James Li
draft: false
---

# mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界

> mitmproxy 不是“开一个 8080 端口就结束”的抓包软件。看懂它，只需拆开三个维度：用哪个入口、流量怎么进来、HTTPS 为什么仍会失败。

```text
mitmproxy
mitmdump
mitmweb
```

安装完成后，系统里会同时出现这三个命令。很多人的第一个问题是：它们是不是 mitmproxy 的三个版本？

不是。

它们共用同一套代理内核、配置与 Addon，只是交互界面不同。真正决定客户端流量如何进入代理的，是 `--mode` 后面的 `regular`、`local`、`wireguard` 等模式。

我习惯把整套东西拆成三层：**入口决定怎么操作，模式决定流量怎么进，证书与扩展决定能看见什么、能做什么。** 三层混在一起，选型一定乱。

<!-- more -->

??? info "mitmproxy 实战系列（共 6 篇 · 当前第 1 篇）"
    1. **mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界**（当前）
    2. [mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败](mitmproxy-app-traffic-troubleshooting.md)
    3. [mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的](mitmproxy-flow-filter-guide.md)
    4. [mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求](mitmproxy-addon-guide.md)
    5. [mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选](mitmproxy-save-replay-guide.md)
    6. [mitmdump 自动化落地：Docker、CI、流量落盘与安全边界](mitmdump-automation-guide.md)

    [查看专栏目录](../../series/index.md#mitmproxy)

![图：mitmproxy 的三个理解层次](images/mitmproxy-modes-guide/01-three-layers.png)

---

## 三个命令，不是三个版本

[官方入门文档](https://docs.mitmproxy.org/stable/overview/getting-started/)对三个入口的划分很直接：

| 命令 | 交互形式 | 更适合谁 | 典型场景 |
|---|---|---|---|
| `mitmproxy` | 终端 TUI | 开发者 | 实时看 Flow、筛选、拦截、修改、重放 |
| `mitmweb` | 浏览器 Web UI | 开发、运维 | 用可视化界面查看流量，临时远程排障 |
| `mitmdump` | 无头 CLI | 脚本、CI、后台任务 | 自动保存 Flow、加载 Addon、后台运行 |

![图：同一代理内核的三种运行入口](images/mitmproxy-modes-guide/02-three-tools.png)

### `mitmproxy`：人在终端前

```bash
mitmproxy --listen-port 8080
```

它适合边操作客户端，边在终端里检查请求与响应。过滤、暂停、编辑、重放都很顺手。代价也明显：需要交互，不适合让任务调度器长期托管。

### `mitmweb`：人在浏览器前

```bash
mitmweb \
  --listen-port 18081 \
  --web-host 127.0.0.1 \
  --web-port 18082
```

抓包端口与管理页面端口是两回事。我的建议是，Web UI 默认只绑定环回地址；确实需要远程看，再走受控隧道。把管理页直接暴露到公网，等于把请求、Cookie 和响应内容一起扩大了暴露面。

### `mitmdump`：机器在跑

```bash
mitmdump --mode regular --listen-port 18081
```

它没有交互界面，适合由 `systemd`、Docker、Kubernetes 或其他服务管理器启停。stdout、stderr、退出码、信号、工作目录都能纳入现有进程管理。++要做自动化抓包，默认从 `mitmdump` 开始。++

还有一组也常被误称为“版本”：Windows Installer、独立二进制、PyPI 包和 Docker 镜像。它们只是安装或打包载体。官方当前建议 Windows 使用 Installer，Linux 优先独立二进制；Addon 依赖额外 Python 包时再考虑 PyPI，容器环境可用官方镜像。具体以[安装文档](https://docs.mitmproxy.org/stable/overview/installation/)为准。

---

## 九种代理模式：流量怎样进入 mitmproxy

[官方模式文档](https://docs.mitmproxy.org/stable/concepts/modes/)把 `regular`、`local`、`wireguard`、`reverse` 列为推荐模式，把 `transparent`、`tun`、`upstream`、`socks5`、`dns` 列为高级模式。别急着背九个名字，先走这棵树。

![图：九种代理模式选择树](images/mitmproxy-modes-guide/03-mode-decision-tree.png)

### 能改客户端代理：Regular

```bash
mitmdump \
  --mode regular \
  --listen-host 0.0.0.0 \
  --listen-port 18081
```

`regular` 是默认模式，也是官方所说最简单、最稳健的起点。浏览器、`curl`、Postman、Java 或 Python HTTP 客户端只要能显式设置 HTTP(S) 代理，就优先用它。

![图：Regular Proxy 的网络拓扑](images/mitmproxy-modes-guide/04-official-regular.png)

_图片来源：mitmproxy 官方文档_

它的限制同样清楚：应用如果无视系统代理，连接根本不会进来。此时继续折腾监听端口没用，入口选错了。

### 程序与代理在同一台机器：Local Capture

```bash
mitmdump --mode local:curl
mitmdump --mode local:12345
```

`local` 会透明捕获本机应用，可按进程名或进程 ID (PID) 选择目标。现在它支持 Windows、Linux 与 macOS，这一点很容易被旧文章写错。

不过 Linux 有一串具体边界：只抓出站连接，需要特权子进程加载 eBPF，官方支持 Linux 6.8 及以上；WSL 不支持，容器通常还得用 host network。%%看到“本机免配置”就把它当万能模式，会在容器和旧内核上撞墙。%%

### 外部设备或 Android App：WireGuard

```bash
mitmweb --mode wireguard
```

这个模式会在用户态启动 WireGuard VPN Server。手机或其他设备导入配置后，把流量通过隧道送进 mitmproxy；官方说明不需要额外路由配置，也不要求管理员权限。

它适合外部真机、忽略系统 HTTP 代理的 Android App，以及不方便逐项改 Wi-Fi 代理的设备。IPv6 代理目前仍有限制。更关键的是，@@WireGuard 解决的是“流量进不来”，不是“证书不被信任”。@@ 后者要单独处理。

### 客户端访问固定服务入口：Reverse

```bash
mitmdump --mode reverse:https://api.example.com@18080
```

`reverse` 让 mitmproxy 站在一个固定上游服务前面。调试自有 API、Webhook、回调和测试环境时很好用；客户端只需访问代理入口，不必理解 HTTP Proxy。

![图：Reverse Proxy 的网络拓扑](images/mitmproxy-modes-guide/05-official-reverse.png)

_图片来源：mitmproxy 官方文档_

它不是通用网站克隆器。官方明确提醒，页面里的绝对 URL 与 HTTP 重定向不会自动改写，用户点一下链接就可能绕开代理。

### 路由层截流：Transparent 与 TUN

`transparent` 通常把 mitmproxy 放在受控网关上，让客户端在不设置代理的情况下被动经过它。当前支持 Linux 和 macOS。`tun` 则只在 Linux 上创建虚拟网卡，再靠路由表决定哪些流量进入代理。

![图：Transparent Proxy 的网关拓扑](images/mitmproxy-modes-guide/06-official-transparent.png)

_图片来源：mitmproxy 官方文档_

两者听起来都很彻底，权限与故障半径也更大。TUN 需要 root 或 `CAP_NET_ADMIN`；Transparent 依赖正确的网络路径和目标地址保留。官方现在甚至直接建议：能用 `local` 或 `wireguard` 时，优先用它们，因为配置更简单，也能覆盖 UDP 场景。

这两种模式不适合作为普通抓包任务的默认选项。路由表写错，坏掉的不是一个 Flow，可能是整台机器的网络。

### 三个专项模式：Upstream、SOCKS5、DNS

- `upstream`：自身就是一个显式 HTTP(S) 代理入口；进入该入口的请求会被无条件转给公司代理、地域代理或其他 HTTP(S) 上游。它解决的是“从哪里出去”。
- `socks5`：客户端只支持 SOCKS5 时使用。客户端若原生支持 HTTP Proxy，`regular` 更直接。
- `dns`：运行可编程 DNS Server，默认监听 53，可改成 `dns@5353`。它能记录或修改解析结果，但不等于 HTTP(S) 抓包。

这里有个细节：`--mode` 可以重复传入，在不同端口启动多个代理入口，但这些入口彼此独立，不会自动串成“WireGuard → Upstream”或“Local → Upstream”。[官方维护者对此给过明确说明](https://github.com/mitmproxy/mitmproxy/discussions/6786)。所以，“能开多个”不等于“已经组成代理链”。

---

## HTTPS 能不能解密，关键不在模式

流量经过 mitmproxy 后，HTTPS 仍有一道门：客户端是否信任它签发的证书？

mitmproxy 首次运行会在配置目录生成一套唯一的证书颁发机构 (CA)。客户端配置好代理后访问 `mitm.it`，即可按平台安装 CA 证书。官方证书机制是：先读取真实上游证书信息，再即时签发一张由 mitmproxy CA 签名的替代证书。

![图：mitmproxy 官方 CA 安装页面](images/mitmproxy-modes-guide/07-official-cert-install.png)

_图片来源：mitmproxy 官方文档_

这里要把两个文件分清：

- `mitmproxy-ca-cert.pem` 只包含 CA 证书，可交给需要信任代理的客户端；
- `mitmproxy-ca.pem` 同时包含证书与私钥，%%不能跟着抓包产物、容器镜像或调试包一起分发。%%

证书固定 (Certificate Pinning) 又是另一道门。某些 App 只接受内置证书或公钥，mitmproxy 动态签发的证书会被拒绝。[官方证书文档](https://docs.mitmproxy.org/stable/concepts/certificates/)给出的边界很明确：若一定要拦截，需要手工修改应用。

换成 WireGuard、Transparent 或 TUN 有用吗？没有。它们只改变流量路径，不能改变 App 的证书校验规则。对第三方生产 App，更诚实的结果是“明文捕获不完整”，而不是生成一份看起来完整的假 HAR。

---

## Flow Filter、Addon 与流量保存

只看界面，mitmproxy 像一款抓包工具；把 [Flow Filter](https://docs.mitmproxy.org/stable/concepts/filters/)、重放和 [Python Addon](https://docs.mitmproxy.org/stable/addons/overview/) 连起来，它更像一个可编程的流量处理器。

过滤表达式可以按域名、URL、方法、状态码、请求体、响应体、WebSocket、TCP、UDP 或 DNS 选择 Flow。例如只看某个 API 的失败请求：

```text
~d api.example.com & ~c 500
```

Addon 则能在 `request`、`response` 等事件中读取或修改流量：

```python
from mitmproxy import http

def response(flow: http.HTTPFlow):
    if flow.request.pretty_host == "api.example.com":
        flow.response.headers["x-capture-debug"] = "1"
```

生产任务常见的启动方式会长这样：

```bash
mitmdump \
  --mode regular \
  --listen-port 18081 \
  --set confdir=./capture-conf \
  -s ./capture_addon.py \
  -w ./capture.mitm \
  --set hardump=./capture.har
```

实际使用时可以同时保存：原生 `.mitm` Flow 保留完整上下文并支持后续重放，HAR 用于浏览器工具、审计程序与其他系统交换。

但 `hardump` 有个容易漏掉的成本：官方 Options 文档说明，`mitmdump` 为了退出时写 HAR，会把 Flow 留在内存中。长时间、大流量任务应限制域名与响应体规模，优先流式保存原生 Flow，再离线生成脱敏交付物。**原始流量是敏感证据，不是随手扔进对象存储的普通日志。**

---

## 哪些场景不必上 mitmproxy

- 只抓受控 Chromium 页面，而且 HAR 已满足证据要求：Playwright 原生 HAR 更短。
- 只想确认 DNS、连接时序或丢包，不需要 TLS 明文：`tcpdump` / PCAP / Wireshark 更合适。
- 全程人工调试 API，重视桌面交互体验：选择熟悉的桌面抓包工具即可，不必为了“可编程”多维护一个 Python 环境。
- 第三方 App 启用了证书固定，又没有修改应用的授权与条件：接受边界，保留连接旁证，不要把绕过安全机制包装成通用能力。

当然，所有拦截都应限定在自己拥有或明确获授权的系统与流量范围内。这不是一句装饰性的安全提醒——原始 Flow 里可能直接出现 Cookie、Token、表单内容和个人数据。

> 人在看，选 `mitmproxy` 或 `mitmweb`；机器跑，选 `mitmdump`。  
> 能显式配代理，先用 `regular`；不能，再根据“同机、外部设备、固定服务、网关或上游出口”选择其他模式。

下一篇会进入 App 抓包排障：系统代理和 CA 都配好了，mitmproxy 里为什么还是没有目标请求？

---

抓不到 App 流量时，先确认是哪一类：应用根本不走系统代理，或流量已经进入但证书校验失败。你遇到的是哪一种？

---

**系列导航**：[专栏目录](../../series/index.md#mitmproxy) · [下一篇：mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败 →](mitmproxy-app-traffic-troubleshooting.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
