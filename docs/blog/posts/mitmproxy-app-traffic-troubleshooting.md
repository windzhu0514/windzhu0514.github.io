---
title: "mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败"
description: "手机代理填了，CA 也装了，mitmproxy 里还是一条目标请求都没有。此时继续重装证书，往往是在修一个尚未发生的问题。"
date: 2026-08-24T10:00:00+08:00
categories: ["网络工具", "工程实践", "mitmproxy 系列"]
tags: ["mitmproxy", "抓包", "App抓包", "TLS", "排障"]
authors:
  - James Li
draft: false
---

# mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败

> 手机代理填了，CA 也装了，mitmproxy 里还是一条目标请求都没有。此时继续重装证书，往往是在修一个尚未发生的问题。

“抓不到”至少有两种完全不同的含义：

- **请求没有进入 mitmproxy**，事件日志里连客户端连接都看不到；
- **请求已经进入，但 TLS 握手失败**，HTTP 能走通，HTTPS 解不开。

排查只看两个信号：**有没有 `client connect`，以及 HTTP 与 HTTPS 的结果是否不同。** 先把故障分到正确的一边，后面的动作才有意义。

<!-- more -->

??? info "mitmproxy 实战系列（共 6 篇 · 当前第 2 篇）"
    1. [mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界](mitmproxy-modes-guide.md)
    2. **mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败**（当前）
    3. [mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的](mitmproxy-flow-filter-guide.md)
    4. [mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求](mitmproxy-addon-guide.md)
    5. [mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选](mitmproxy-save-replay-guide.md)
    6. [mitmdump 自动化落地：Docker、CI、流量落盘与安全边界](mitmdump-automation-guide.md)

    [查看专栏目录](../../series/index.md#mitmproxy)

![图：两个信号把 App 抓包故障分成三条路径](images/mitmproxy-app-traffic-troubleshooting/01-two-signals.png)

---

## 先建立一条能看见日志的基线

为了避免界面过滤条件干扰判断，先用 `mitmdump` 启动一个最普通的显式代理：

```bash
mitmdump --mode regular --listen-host 0.0.0.0 --listen-port 8080 --set termlog_verbosity=info
```

在同一台手机上，先不要打开目标 App，用系统浏览器访问一个普通 HTTP 地址，例如：

```text
http://example.com
```

观察终端。按[官方 Proxy Modes 文档](https://docs.mitmproxy.org/stable/concepts/modes/)给出的检查方法，最关键的不是有没有完整 Flow，而是事件日志是否出现 `client connect`。

| 观察结果 | 说明 | 下一步 |
|---|---|---|
| 没有 `client connect` | 手机根本没到代理 | 查 IP、端口、监听地址、网络与 App 代理行为 |
| 有连接，HTTP 正常，HTTPS 失败 | 代理路径成立 | 查 CA、平台信任策略与证书固定 |
| 浏览器正常，只有目标 App 没流量 | App 可能绕过系统代理 | 查独立网络栈、QUIC，或换 Local / WireGuard |

这个测试很朴素，却能砍掉一半无效操作。++没看见 `client connect` 之前，证书不是当前问题。++

---

## 没有 `client connect`：请求没进代理

先确认手机填写的是电脑在当前局域网里的地址，而不是 `127.0.0.1`。对手机来说，`127.0.0.1` 指向手机自己。

接着按链路顺序检查：

1. mitmproxy 是否监听 `0.0.0.0:8080`，而不是只监听本机环回地址。
2. 手机和电脑是否能互相访问；访客 Wi-Fi、AP 隔离和不同 VLAN 都可能阻断连接。
3. Windows 防火墙或主机安全软件是否允许 8080 入站。
4. 手机系统浏览器能否通过同一代理打开 HTTP 页面。
5. 浏览器能进、App 不能进时，停止检查端口，转去判断 App 是否忽略系统代理。

![图：没有 client connect 时只检查客户端到代理的链路](images/mitmproxy-app-traffic-troubleshooting/02-no-client-connect.png)

这里最容易出现一个误判：系统 Wi-Fi 代理已经填写，不代表每个 App 都会使用它。Android App 可以自行创建连接、使用不读取系统代理的网络库，或者直接走 UDP。此时 `regular` 工作正常，只是目标流量没有选择这条路。

### 三种模式，只选和本题有关的

第一篇已经介绍过九种模式，这里不重列。App 排障常用的其实只有三个选择：

- **Regular**：客户端明确支持 HTTP(S) 代理，配置最少，优先从它开始。
- **Local Capture**：目标程序与 mitmproxy 在同一台 Windows、Linux 或 macOS 电脑上，可按进程捕获。
- **WireGuard**：手机等外部设备，或不愿意使用系统 HTTP 代理的 Android App，通过 VPN 隧道把流量送进 mitmproxy。

![图：Regular、Local 与 WireGuard 的最小选择规则](images/mitmproxy-app-traffic-troubleshooting/03-mode-choice.png)

换模式只能解决“流量怎么进来”。如果新模式下已经出现连接，却仍然是 TLS 错误，就不要继续轮换模式了。@@代理路径和证书信任是两层问题。@@

---

## HTTP 正常、HTTPS 失败：再处理 CA

确认流量已经进入代理后，在设备浏览器访问：

```text
http://mitm.it
```

按平台安装 mitmproxy CA，再用普通 HTTPS 网站验证。mitmproxy 会为每次安装生成一套独有 CA；如果换了电脑、删除配置目录，或通过 `--set confdir=...` 使用了另一套配置，设备上原来信任的证书不会自动匹配。

[官方证书文档](https://docs.mitmproxy.org/stable/concepts/certificates/)还区分了两个容易混淆的文件：

- `mitmproxy-ca-cert.pem` 只含 CA 证书，可以交给测试设备或放进自有 App 的调试资源；
- `mitmproxy-ca.pem` 同时含证书与私钥，%%不要分发，也不要提交到代码仓库。%%

如果系统浏览器仍提示证书错误，先修复设备信任，不必急着判断 Pinning。若浏览器已经能正常解密，而目标 App 仍失败，才进入平台策略与应用自身校验。

---

## Android：装进用户证书区，不等于 App 会信任

Android 上最常见的错觉是：设置里已经能看到 mitmproxy CA，所以所有 App 都该接受它。

并非如此。[Android 官方 Network Security Configuration 文档](https://developer.android.com/privacy-and-security/security-config)说明，App 默认信任系统 CA；`targetSdkVersion` 对应 API 23 及以下时，才默认同时信任用户添加的 CA。面向较新 API 的 App，即使系统浏览器可以抓，目标 App 也可能拒绝用户证书。

对**自己能修改源码的 App**，更稳妥的做法不是改正式包，而是给调试构建增加专用信任锚。先在 Manifest 的 `<application>` 上指定配置：

```xml
<application
    android:networkSecurityConfig="@xml/network_security_config"
    ... >
```

再创建 `res/xml/network_security_config.xml`：

```xml
<network-security-config>
    <debug-overrides>
        <trust-anchors>
            <certificates src="@raw/debug_cas" />
        </trust-anchors>
    </debug-overrides>
</network-security-config>
```

把只含公开证书的 `mitmproxy-ca-cert.pem` 放入 `res/raw/debug_cas.pem`。`debug-overrides` 只在 `android:debuggable=true` 时生效，正式包不会因此多信任一个调试 CA。Android 官方还明确说明：当证书链使用这里配置的调试信任锚时，不执行 Pinning，适合调试自己控制的 App。

![图：Android 调试包与正式包分开处理证书信任](images/mitmproxy-app-traffic-troubleshooting/04-android-trust.png)

如果目标是第三方 App，且你没有源码、构建权限或明确授权，这条路到此为止。文章不会把 Root、Hook、重签名或修改安装包包装成常规抓包步骤。

---

## iOS：证书已安装，还差“完全信任”

iOS 的典型问题不是没装，而是只完成了第一步。

使用 Safari 打开 `http://mitm.it` 并安装描述文件后，还要进入：

```text
设置 → 通用 → 关于本机 → 证书信任设置
```

找到对应根证书，开启完全信任。[Apple 官方说明](https://support.apple.com/en-ie/102390)明确指出，手工安装的证书描述文件不会自动获得 SSL 完全信任。由 Apple Configurator 或 MDM 管理的证书是另一套部署路径，不要和手工调试混为一谈。

![图：iOS 手工证书需要安装与完全信任两步](images/mitmproxy-app-traffic-troubleshooting/05-ios-full-trust.png)

完成后先用 Safari 验证一个普通 HTTPS 网站。Safari 成功、目标 App 失败，说明系统信任链已经成立，剩下的是 App 自身网络实现或证书校验。

---

## 只有一个 App 或域名失败：再怀疑 Pinning

证书固定不是“HTTPS 抓不到”的同义词。更可靠的判断前提是：

- 同一设备、同一代理下，多个普通 HTTPS 网站已经能解密；
- 目标 App 的请求确实进入 mitmproxy；
- 只有特定 App 或特定域名在 TLS 阶段失败。

这时，目标可能使用自带 CA 集合、证书固定，或其他自定义校验。对自有 App，应在调试构建中提供受控开关或专用调试信任；对没有授权的第三方 App，保留连接错误、服务端日志或应用内诊断即可，不应继续绕过安全机制。

如果某个 Pinning 域名并非本次调试目标，可以让它绕过解密，避免反复产生失败连接。代价也要说清：绕过后只保留连接路径，无法查看该域名的 HTTPS 明文。

---

## 浏览器有流量，App 完全沉默：检查 QUIC，但别先下结论

有些 App 会通过 QUIC / HTTP/3 使用 UDP/443。它不会自然落入普通的 HTTP 显式代理路径，因此 Regular 模式下可能只看见浏览器流量，看不见目标请求。

但“用了 QUIC”不等于“mitmproxy 一定抓不了”。按[官方协议文档](https://docs.mitmproxy.org/stable/concepts/protocols/)，当前 Reverse、Local 与 WireGuard 模式可以代理 HTTP/3；同时仅支持 QUIC v1，不支持 QUIC v2，而且除 curl 外的客户端仍可能遇到兼容问题。

在自有或获授权的隔离测试环境里，可以这样确认：

1. 用系统网络工具确认目标是否建立 UDP/443 连接。
2. 同机程序尝试 Local，外部设备尝试 WireGuard。
3. 临时关闭自有 App 的 HTTP/3，或短暂阻断测试设备到 UDP/443；若请求随后回落到 TCP/TLS 并出现在 mitmproxy，协议路径才算得到验证。

不要把“关掉 UDP”长期留在生产网络。这只是一次对照实验，不是部署方案。

![图：CA、Pinning 与 QUIC 分别阻断链路的不同位置](images/mitmproxy-app-traffic-troubleshooting/06-boundary-matrix.png)

---

## 一张表收尾

| 现象 | 优先判断 | 先做什么 |
|---|---|---|
| 终端没有 `client connect` | 客户端未到代理 | 查 IP、端口、监听、防火墙和网络隔离 |
| 浏览器能进，App 没连接 | App 绕过系统代理 | 换 Local / WireGuard，检查独立网络栈与 QUIC |
| HTTP 正常，所有 HTTPS 都失败 | CA 未正确安装或信任 | 访问 `mitm.it`，核对当前 `confdir` 对应的 CA |
| 浏览器 HTTPS 正常，Android App 失败 | App 不信任用户 CA | 自有调试包使用 Network Security Configuration |
| iOS 已安装证书，HTTPS 仍失败 | 未开启完全信任 | 在“证书信任设置”中启用根证书 |
| 仅一个 App 或域名 TLS 失败 | 自定义信任或 Pinning | 自有 App 用调试配置；第三方 App 接受边界 |
| Regular 只缺少部分请求 | 可能走 QUIC / HTTP3 | 做 UDP/443 对照实验，尝试 Local / WireGuard |

最后提醒一个看似省事的选项：`ssl_insecure` 关闭的是 mitmproxy 对**上游服务器证书**的校验。它不能让 App 信任 mitmproxy CA，还会扩大中间人风险，不应当作客户端 HTTPS 抓包的万能修复。

下一篇会进入 Flow Filter：流量终于进来了，怎样从几千条请求里只留下真正要看的那几条。

---

你现在卡在哪个信号：终端没有 `client connect`，还是 HTTP 正常但 HTTPS 失败？

---

**系列导航**：[← 上一篇：mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界](mitmproxy-modes-guide.md) · [专栏目录](../../series/index.md#mitmproxy) · [下一篇：mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的 →](mitmproxy-flow-filter-guide.md)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
