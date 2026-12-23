---
title: "mitmdump 自动化落地：Docker、CI、流量落盘与安全边界"
description: "把 mitmdump 放进自动化，至少要明确七件事：谁连代理、信任哪张 CA、保存哪些 Flow、资源最多用多少、日志写到哪里、何时算就绪、怎样结束。"
date: 2026-08-24T14:00:00+08:00
categories: ["网络工具", "devops", "工程实践", "mitmproxy 系列"]
tags: ["mitmproxy", "mitmdump", "Docker", "CI", "自动化"]
authors:
  - James Li
draft: false
---

# mitmdump 自动化落地：Docker、CI、流量落盘与安全边界

把 mitmdump 放进自动化，至少要明确七件事：**谁连代理、信任哪张 CA、保存哪些 Flow、资源最多用多少、日志写到哪里、何时算就绪、怎样结束。**

少一个，命令仍可能启动；但任务会变成端口暴露、证书漂移、内存增长、产物丢失或测试偷偷直连上游。

<!-- more -->

??? info "mitmproxy 实战系列（共 6 篇 · 当前第 6 篇）"
    1. [mitmproxy 使用地图：三个入口、九种模式与 HTTPS 边界](mitmproxy-modes-guide.md)
    2. [mitmproxy 抓不到 App 流量：先分清没进代理，还是证书失败](mitmproxy-app-traffic-troubleshooting.md)
    3. [mitmproxy Flow Filter 实战：从满屏请求里，只留下真正要看的](mitmproxy-flow-filter-guide.md)
    4. [mitmproxy Python Addon 入门：从读一条 Flow，到安全修改请求](mitmproxy-addon-guide.md)
    5. [mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选](mitmproxy-save-replay-guide.md)
    6. **mitmdump 自动化落地：Docker、CI、流量落盘与安全边界**（当前）

    [查看专栏目录](../../series/index.md#mitmproxy)

![图：mitmdump 自动化必须明确的七个边界](images/mitmdump-automation-guide/01-seven-boundaries.png)

---

## 一条 Docker 基线，先看完整形态

下面的命令面向“CI Runner 上的测试进程通过本机代理访问受控接口”。先在宿主机创建两个目录：

```bash
mkdir -p .mitmproxy artifacts
```

再启动容器：

```bash
docker run -d \
  --name mitm-ci \
  --init \
  --stop-timeout 20 \
  --memory=512m \
  --cpus=1 \
  --pids-limit=256 \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,size=64m \
  --log-driver local \
  --log-opt max-size=10m \
  --log-opt max-file=3 \
  -p 127.0.0.1:18081:8080 \
  --mount type=bind,src="$PWD/.mitmproxy",dst=/home/mitmproxy/.mitmproxy \
  --mount type=bind,src="$PWD/artifacts",dst=/out \
  mitmproxy/mitmproxy:12.2.3 \
  mitmdump \
    --listen-host 0.0.0.0 \
    --listen-port 8080 \
    --set flow_detail=0 \
    --set save_stream_file=/out/flows-%Y%m%d-%H.mitm \
    --set save_stream_filter='~d ^api\.example\.com$' \
    --set stream_large_bodies=10m
```

这不是一份可无脑复制到所有环境的“生产配置”。它只是把自动化需要回答的问题放到一条命令里，方便逐项删改。

![图：Docker 命令按网络、文件、资源、日志与生命周期分区](images/mitmdump-automation-guide/02-docker-baseline.png)

---

## 版本先固定，再谈可重复

[mitmproxy 官方 Docker Hub](https://hub.docker.com/r/mitmproxy/mitmproxy/)提供 `latest`、大版本、次版本和 `X.Y.Z` 标签。核对本文时，最新稳定版是 2026 年 5 月发布的 12.2.3，示例因此固定：

```text
mitmproxy/mitmproxy:12.2.3
```

不要在 CI 里使用 `dev`；它跟随开发分支。`latest` 虽然指向最新稳定版，也会在未来变化，可能让同一提交在不同日期运行不同版本。

更严格的项目应在验证镜像后锁定 digest，并把 mitmproxy 版本、Addon 版本和测试用 Flow 文件一起变更。版本升级单独跑兼容性检查，不要混进一次普通业务提交。

---

## 端口只开放到需要的范围

容器里的 mitmdump 必须监听 `0.0.0.0:8080`，宿主机端口映射才能进入；但宿主机只绑定：

```text
127.0.0.1:18081:8080
```

这表示只有 Runner 本机能访问代理。若测试客户端也在容器内，更适合把两者放入一个受控 Docker 网络，通过容器名访问 8080，而不是把端口发布到整个局域网。

确实需要跨主机或外部设备连接时，才考虑绑定非回环地址，并同时增加防火墙、网段限制与代理认证。`block_global` 的默认保护不能替代你的网络访问控制。

别忘了一个容易被忽略的接口：如果改用 mitmweb，还会多出 Web UI 端口。它不属于测试数据通路，不需要就不要暴露；需要时也应单独绑定回环地址并启用认证。

---

## CA 目录和抓包产物，不能混成一个制品

官方镜像把默认配置放在：

```text
/home/mitmproxy/.mitmproxy
```

首次运行会在这里生成唯一 CA。挂载 `.mitmproxy` 后，同一任务或后续任务可以复用它；不挂载时，容器重建会得到另一张 CA，客户端原有信任立即失效。

其中两个文件的权限完全不同：

- `mitmproxy-ca-cert.pem`：只有公开 CA 证书，可提供给受控测试客户端建立信任；
- `mitmproxy-ca.pem`：同时含证书与私钥，能签发拦截证书，%%不能作为普通 CI Artifact 上传。%%

![图：公开 CA 证书可以分发，CA 私钥只能留在受限配置目录](images/mitmdump-automation-guide/03-ca-boundary.png)

测试程序需要显式信任公开证书。例如支持这些环境变量的客户端，可以在运行测试前设置：

```bash
export HTTPS_PROXY=http://127.0.0.1:18081
export SSL_CERT_FILE="$PWD/.mitmproxy/mitmproxy-ca-cert.pem"
```

但不同语言、HTTP 库和 App 对代理、CA 环境变量的支持并不一致。自动化验收不能只检查变量已设置，要发送一个受控 HTTPS 请求并确认它确实出现在 Flow 文件里。不要用 `-k` 或关闭证书校验来掩盖信任配置错误。

---

## 容器 running，不代表代理 ready

Docker 报告容器正在运行，只能说明主进程尚未退出。真正的就绪条件至少包括：

1. 代理端口可以连接；
2. mitmdump 没有配置或 Addon 加载错误；
3. 受控 HTTP 请求能穿过代理；
4. 受控 HTTPS 请求能用当前 CA 验证；
5. 目标 Flow 能写入挂载目录。

可以让 CI 在正式测试前，对测试环境自己的 `/healthz` 发一次代理请求，再检查 `artifacts` 中是否出现非空 Flow 文件。若代理没有就绪，就让任务失败；不要回退为直连，否则“测试成功”可能只是绕开了观测点。

相同原则也适用于测试过程：代理意外退出时，客户端应该连接失败，CI 应报告基础设施故障，而不是静默改用系统网络。

---

## 长时间抓取，用流式文件，不用 HAR 收底

命令里的：

```text
save_stream_file=/out/flows-%Y%m%d-%H.mitm
```

会在 Flow 到达时写入原生文件，并用 Python `strftime` 格式按小时改变文件名。格式化结果变化后，mitmproxy 打开新文件；缺失目录也会自动创建。

再配合：

```text
save_stream_filter='~d ^api\.example\.com$'
```

只保存目标域名，减少敏感数据与磁盘占用。过滤器应先在界面里验证；若排障证据需要登录、重定向或第三方依赖 Flow，就不要把条件收得过窄。

![图：原生 Flow 边到达边写并按小时切片，HAR 退出时集中写出](images/mitmdump-automation-guide/04-stream-vs-har.png)

`hardump` 适合一次有边界的 HAR 导出，不适合无期限运行。[官方 Options 文档](https://docs.mitmproxy.org/stable/concepts/options/)明确说明，mitmdump 启用它后会把 Flow 保存在内存，退出时才写 HAR。持续抓取的主档应使用 `save_stream_file`，需要分享时再从选定时间段转换。

文件切片不是完整保留策略。自动化外层还要定义：保留几天、由谁删除、失败任务是否保留、谁有下载权限，以及脱敏副本与原始文件是否分开。

---

## 资源护栏要同时看内存、Body 和日志

[Docker 官方资源文档](https://docs.docker.com/engine/containers/resource_constraints/)说明，容器默认没有资源限制。示例给出：

```text
--memory=512m --cpus=1 --pids-limit=256
```

这些值只是测试起点，不是容量结论。请求体大小、并发连接、Addon 状态和内容视图都会改变实际占用。上线前应用代表性流量压测，并观察峰值与 OOM 退出。

mitmproxy 侧还设置了：

```text
stream_large_bodies=10m
```

超过阈值的 Body 会流式转发，不保存在 Flow 中，也不能被 Addon 修改。若开启 `store_streamed_bodies=true`，可以重新保留它们，但内存收益也随之消失。这里必须按目标选择：**保留完整证据、在线修改大 Body、限制内存，三者不能同时无代价获得。**

容器日志也会吃磁盘。示例使用 Docker `local` logging driver，并限制三份、每份 10MB：

```text
--log-driver local --log-opt max-size=10m --log-opt max-file=3
```

`flow_detail=0` 则停止把每条 Flow 输出到终端。真正需要的诊断字段应由 Addon 结构化、脱敏后记录；完整 URL、查询参数、Header 和 Body 不应默认进入日志系统。

![图：资源限制、大 Body streaming 与日志轮转共同组成护栏](images/mitmdump-automation-guide/05-resource-guards.png)

---

## 停止顺序决定最后一批数据是否完整

测试结束后，不要直接 `docker kill`。先给 mitmdump 正常停止的机会：

```bash
docker stop --time 20 mitm-ci
docker logs mitm-ci > artifacts/mitmdump.log 2>&1
```

[Docker 官方说明](https://docs.docker.com/reference/cli/docker/container/stop/)中，`docker stop` 会先发送 SIGTERM；超过宽限时间才发送 SIGKILL。`--init` 帮助转发信号和回收子进程，`--stop-timeout 20` 把默认宽限时间写进容器配置。

SIGKILL 可能截断正在处理的 Flow，也不给 Addon 清理资源的机会。停止后至少检查：

- 容器退出状态；
- 是否出现 OOM 或 Addon 异常；
- 最后一个 Flow 文件能否重新读取；
- 期望的目标请求数量是否为零；
- Artifact 是否只包含允许上传的公开 CA、脱敏日志和 Flow 副本。

![图：CI 启动、就绪、测试、SIGTERM、校验与收集产物的顺序](images/mitmdump-automation-guide/06-ci-lifecycle.png)

---

## 一份可以落进 CI 的顺序

1. 创建受限的 CA 目录和 Artifact 目录。
2. 拉取固定版本或 digest 的官方镜像。
3. 用最小网络暴露、资源限制和日志轮转启动 mitmdump。
4. 等待公开 CA 文件生成，让测试客户端显式信任。
5. 对自有健康检查接口发代理请求，验证 HTTP、HTTPS 与落盘。
6. 执行测试；代理失败时禁止回退直连。
7. 发送 SIGTERM 并等待退出，不以 SIGKILL 作为正常路径。
8. 重新读取 Flow 文件，检查日志与退出状态。
9. 脱敏并上传需要的 Artifact；CA 私钥留在受限存储并按策略销毁。

到这里，mitmproxy 系列完成了从理解、接入、过滤、修改、保存重放到自动化的完整路径。真正稳定的方案，不是参数最多，而是每一条流量从哪里来、被怎样处理、留下什么、何时结束，都能被验证。

如果中途遇到问题，可以按这条路径倒查：流量进不来回看模式与 App 排障；目标太多回看 Flow Filter；需要规则处理回看 Addon；需要复现回看保存与 Replay。

---

你更想把 mitmdump 用在一次性的 CI 抓包，还是可重复的接口回归环境？

---

**系列导航**：[← 上一篇：mitmproxy 保存与 Replay：.mitm、HAR、客户端重放、服务端重放怎么选](mitmproxy-save-replay-guide.md) · [专栏目录](../../series/index.md#mitmproxy)

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
