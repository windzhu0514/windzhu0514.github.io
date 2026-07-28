# Zensical 原生配置迁移设计

## 目标

将站点从 Material for MkDocs 构建链迁移到 Zensical 0.0.51，并使用原生
`zensical.toml` 作为唯一配置文件。迁移不要求保持原博客首页、文章 URL 或
`/home/` 重定向。

## 配置

- 删除 `mkdocs.yml`，新增 `zensical.toml`，避免双配置产生歧义。
- 保留站点名称、站点地址、中文界面、Logo、Favicon、明暗配色、社交链接、
  自定义 CSS 和现有主题功能。
- 使用 Zensical 默认的 `modern` 主题，不设置 Material 的 `theme.name`。
- 删除 `blog` 和 `redirects` 插件配置；保留 Zensical 内置搜索。
- 将现有 Markdown 扩展改写为 TOML 表，并将 Emoji 的实现引用切换为
  `zensical.extensions.emoji.twemoji` 与 `zensical.extensions.emoji.to_svg`。
- 使用显式导航列出主页、博客首页、现有文章和关于页面，确保移除 Blog 插件后
 文章仍可从站点导航访问。规划与实施文档必须移出 `docs/` 发布源目录，且不加入导航。

## 内容与路由

现有 Markdown、图片和 CSS 不做迁移性改写。文章继续位于
`docs/blog/posts/`，由 Zensical 生成 `/blog/posts/<slug>/` 路由。
`docs/blog/index.md` 继续作为普通栏目首页，不模拟 Material Blog 的聚合、摘要、
分页或归档功能。不生成 `/home/` 重定向。

## 持续部署

GitHub Actions 改用 GitHub Pages 官方 Artifact 流程：

1. 检出代码并配置 Pages。
2. 安装固定版本 `zensical==0.0.51`。
3. 执行 `zensical build --clean`。
4. 上传 `site/` 并通过 `actions/deploy-pages` 发布。

工作流只申请 `contents: read`、`pages: write` 和 `id-token: write` 权限，不再写入
`gh-pages` 分支，也不保留 MkDocs 缓存。

仓库 GitHub Pages 来源必须先设为 `build_type=workflow`，通过 GitHub Pages API
确认后，Artifact/Deploy 工作流才能接管发布。

## 验证

- `zensical build --clean` 退出码为 0，且报告 `No issues found`。
- 每个 Markdown 内容文件都有对应 HTML 页面。
- 生成站点包含搜索资源、Logo、Favicon 和自定义 CSS。
- 生成导航包含全部现有博客文章。
- 仓库配置和 CI 中不再引用 `mkdocs`、`material/blog`、`mkdocs-redirects` 或
  `mkdocs gh-deploy`。

## 非目标

- 不实现 Blog 插件兼容层。
- 不保留旧文章 URL 或 `/home/` 重定向。
- 不新增分页、归档、RSS、分类页或标签页。
- 不修改用户当前未提交的文章、图片或编辑器配置。
