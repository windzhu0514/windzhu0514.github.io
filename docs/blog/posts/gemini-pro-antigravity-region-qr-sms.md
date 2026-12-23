---
title: "黑五 99 美元入手 Google AI Pro 后，Antigravity 地区报错与扫码验证排障记录"
description: "黑五半价买完 Google AI Pro（Gemini Pro）年付，进 Antigravity 先撞上地区不可用，改区生效后又卡在扫码发短信验证发不出去。记录完整的改区方法、MO-SMS 发不出去的原因，以及用 google-qr-sms-helper 降级回普通短信验证码的实操步骤。"
date: 2026-11-24
categories: ["AI", "效率技巧", "网络工具"]
tags: ["Google AI Pro", "Gemini", "Antigravity", "排障"]
authors:
  - James Li
draft: false
---

# 黑五 99 美元入手 Google AI Pro 后，Antigravity 地区报错与扫码验证排障记录

最近美国黑五促销，Google AI Pro（大家平时常叫 Gemini Pro）年付半价，原价 199.99 美元/年的方案折后约 99 美元。买完后原本打算直接在终端里用 Antigravity CLI（`agy`），结果连续撞上两道门槛：

1. 账号归属国家不在支持范围内，直接报 `not currently available in your location`；
2. 改区生效一两个小时后，又弹出账号验证，要求手机扫码发送验证短信，而国内手机卡发不出去。

<!-- more -->

## 第一关：Antigravity 提示地区不支持

订阅完成后，在终端执行 `agy`，客户端直接拒绝登录：

```text
Eligibility check failed: Your current account is not eligible for Antigravity, because it is not currently available in your location.
```

![Antigravity 地区不支持报错](images/gemini-pro-antigravity-region-qr-sms/01-antigravity-location-error.png)

看到 `location` 第一反应往往是换代理节点，但换完依然报错。原因在于 Antigravity 校验的不只是当前出口 IP，还会检查 **Google 账号服务条款（Terms of Service）关联的国家/地区**。

这里容易混淆的一点是：Google 账号的服务条款归属地，和 Google Play 商店地区、Google Pay 付款资料并不完全等同。即便账号已经通过美区付款资料完成了订阅支付，只要账号本身的 ToS 归属地还停留在不受支持的地区（例如中国大陆或中国香港），Antigravity 的资格校验依然会拦下来。

### 确认和修改账号归属国家的方法

**第一步：查当前归属地**

浏览器登录对应 Google 账号，打开服务条款页面：

```text
https://policies.google.com/terms
```

页面上会显示当前账号适用的国家/地区版本。如果不是美国、日本等支持地区，就需要提交改区申请。

**第二步：通过官方表单申请更改关联国家**

先确保当前网络出口位于你打算迁移的目标支持地区（例如美国或日本），再打开 Google 官方的国家/地区关联表单：

```text
https://policies.google.com/country-association-form
```

填写时注意三点：

- **目标国家/地区**：选择要迁入的支持地区（如 United States 或 Japan）。Google 对账号改区有频次限制（通常一年内仅限成功修改一次），选定前先想清楚。
- **申请原因**：建议选「以上都不是 / Other reason」，用英文简短说明因当前工作和开发工具使用需要，申请将账号归属地更新为目标国家。**不要勾选或提及 VPN、代理相关表述**，容易触发自动驳回。
- **不要重复提交**：提交后等待审核结果即可，短时间内反复填表反而容易延迟或被拒；审核期间尽量保持代理出口与目标国家一致。

表单提交后的审核时长不定，快的在一两小时内就会生效，慢的可能需要几个工作日。我这次大概等了一两个小时，账号归属地就切过去了。改区完成后，可以重新打开 `policies.google.com/terms` 确认地区已经更新。

## 第二关：改好国家后，又卡在扫码发短信验证

归属地生效后重新运行 `agy`，地区报错消失，但紧接着换成了第二条拦截：

```text
Eligibility check failed: Your current account is not eligible for Antigravity. Verify your account to continue.
Alternatively, try signing in with another personal Google account.
Please verify your account in your browser to continue:
https://accounts.google.com/v3/signin/continue?plt=...&continue=https://developers.google.com/gemini-code-assist/auth/auth_success_gemini&...
```

![Antigravity 要求验证账号报错](images/gemini-pro-antigravity-region-qr-sms/02-antigravity-verify-error.jpg)

在浏览器打开这段验证链接，页面跳转到 Google 的「验证您的信息后才能继续」，右侧给出一个二维码（带 `g.co/verify/...` 短链），要求用手机扫码完成设备或手机号校验。

![Google 强制扫码验证页面](images/gemini-pro-antigravity-region-qr-sms/03-google-qr-verify-page.png)

手机扫完二维码后，会自动拉起系统短信应用并预填收件人和正文：

- 收件人：`//0005090498`
- 内容：`原样发送此消息。(一串随机校验码)`

![手机扫码拉起的短信发送界面](images/gemini-pro-antigravity-region-qr-sms/04-mobile-mo-sms-screen.jpg)

点击发送，根本发不出去。当时怀疑是网络环境问题，把电脑和手机的 VPN 都切到香港、日本各试了一遍，结果完全一样，短信照样发送失败。

### 为什么怎么换 VPN 都没用

因为这步走的是 **MO-SMS（Mobile Originated SMS，上行短信验证）**。和常见的「Google 下发 6 位验证码（MT-SMS）」相反，MO-SMS 要求你的手机卡主动向 Google 指定的海外短号码或网关发送一条带校验串的短信，再由 Google 服务端把收到的短信与当前网页会话匹配。

短信走的是运营商的蜂窝信令网关，不经过 VPN 隧道。无论电脑和手机怎么切换代理节点，都绕不开运营商对境外短代码、未开通国际短信权限或含特殊字符短信的拦截；加上这次扫码跳进短信界面后，收件人前面还带着 `//`（显示为 `//0005090498`），直接发送完全走不通。

另外顺带提一句，中国香港本身也不在 Gemini 和 Antigravity 的支持地区列表中。哪怕后续验证通过了，日常使用还是建议把代理节点保持在美国、日本等支持地区。

## 最终解法：用 `google-qr-sms-helper` 降级回 6 位短信验证码

既然「手机主动发短信」这条路在国内手机卡上走不通，思路就要反过来：**把 Google 的强制扫码验证降级回传统的「输入手机号接收 6 位短信或语音验证码」流程。**

最后解决这个问题的是 GitHub 上的开源 Chrome 扩展：

```text
https://github.com/havenicec/google-qr-sms-helper
```

### 工作原理

这个扩展基于 Manifest V3，结构很轻量，核心只有 `manifest.json`、`background.js`、`content.js`、`ua_spoof.js` 几个文件。它做的事很直接：

1. 在 Google 的二维码验证页（`/v3/signin/challenge/iap/qrcode`）调用浏览器原生的 `BarcodeDetector` API 识别页面二维码；
2. 后台向 Google 发送 RPC 回退请求（告知服务端走非 Android 设备的短信回退路径 `[3, null, 4]`）；
3. 通过 `background.js` 和 `ua_spoof.js` 把当前标签页的请求头与 `navigator` 环境伪装成 iPad Mini 配置，促使页面重定向到传统的手机号接收验证码界面。

### 安装步骤

适用于 Chrome、Edge、Brave 等 Chromium 内核桌面浏览器：

1. 去仓库的 Releases 页面下载最新压缩包并解压，或者直接克隆仓库：
   ```bash
   git clone https://github.com/havenicec/google-qr-sms-helper.git
   ```
2. 在浏览器地址栏打开 `chrome://extensions/`（Edge 为 `edge://extensions/`）。
3. 打开右上角的 **开发者模式（Developer mode）**。
4. 点击左上角的 **加载已解压的扩展程序（Load unpacked）**，选中刚才解压或克隆出来的目录。

### 关键避坑：从 Cloud Shell 触发，别在嵌套跳转页硬点

按项目 README 的说明，如果直接在 Antigravity 或 Gemini Code Assist 抛出的授权验证链接里点降级，链接里的 `continue` 参数带着多层嵌套重定向，Google 服务端很容易把请求再次踢回二维码页面。

项目推荐的做法是先借 **Google Cloud Console 的 Cloud Shell** 唤起原生的账号验证，只要账号在原生入口完成一次校验，权限就会全局解锁：

1. 在已安装扩展的浏览器里登录同一个 Google 账号，打开 [Google Cloud Console](https://console.cloud.google.com/)。
2. 点击页面右上角的 **激活 Cloud Shell** 图标（`>_`），也可以直接点扩展悬浮窗里的快捷按钮。
3. 底部弹出 *Verify your account* 提示时，点击蓝色的 **Verify**，跳转到 Google 二维码验证页。
4. 等二维码加载出来后，点击页面右下角悬浮面板上的 **「一键降级到短信选择框」**。
5. 页面切回手机号验证界面后，输入手机号接收 6 位短信或语音验证码并完成校验。
6. 验证通过后，回到终端重新启动 `agy` 登录，Eligibility Check 即可通过。

### 使用后的清理建议

这个扩展虽然开源，但运行期间需要读取 Google 登录验证页并修改请求头。加载前建议先花两分钟看一下仓库里的几个 JS 源文件确认逻辑清晰；**账号验证通过后，直接在扩展管理页把它禁用或卸载掉即可**，不需要常驻浏览器。

---

> **「用 Go 榨干并发性能，用爬虫解构数据世界」**  
> 这里是【二进制加减法】，专注于 Go 高并发架构、实战逆向爬虫与工程师 AI 效率工具。欢迎在评论区或后台常来交流、探讨各种有趣的工程问题！
