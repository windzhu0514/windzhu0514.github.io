# Zensical 原生配置迁移 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 用原生 `zensical.toml` 和 GitHub Pages Artifact 工作流替换现有 Material for MkDocs 构建链。

**Architecture:** Zensical 0.0.51 直接读取 `docs/` 中的现有内容，`zensical.toml` 负责主题、导航和 Markdown 扩展，不引入 Blog 或 Redirects 兼容层。GitHub Actions 构建 `site/` 后，将静态产物上传并部署到 GitHub Pages。

**Tech Stack:** Zensical 0.0.51、TOML、Markdown、GitHub Actions、GitHub Pages

## Global Constraints

- `zensical.toml` 是唯一配置文件，迁移后删除 `mkdocs.yml`。
- 不修改用户当前未提交的文章、图片、Obsidian 或 VS Code 配置。
- 不保留 Material Blog 首页、旧文章 URL 或 `/home/` 重定向。
- 不实现分页、归档、RSS、分类页或标签页。
- 使用 Zensical 默认的 `modern` 主题。
- CI 固定安装 `zensical==0.0.51`。
- 仓库 GitHub Pages 来源必须为 `build_type=workflow`；在 Artifact/Deploy 工作流接管前，
  通过 GitHub Pages API 验证该设置。
- 规划和实施文档不放在 `docs/` 发布源目录下，以免被构建为公开页面。

## File Map

- Create: `zensical.toml` — Zensical 唯一站点配置。
- Delete: `mkdocs.yml` — 移除旧 MkDocs 配置，防止双配置歧义。
- Modify: `.github/workflows/ci.yml` — 使用 GitHub Pages Artifact 部署 Zensical 构建产物。
- Existing content under `docs/` — 只作为构建输入，不做迁移性修改。

---

### Task 1: 用原生 TOML 替换 MkDocs 配置

**Files:**
- Create: `zensical.toml`
- Delete: `mkdocs.yml`

**Interfaces:**
- Consumes: `docs/` 中的 Markdown、Logo、Favicon 和 `stylesheets/extra.css`。
- Produces: `zensical build --clean` 可读取的唯一配置，以及包含全部现有文章的显式导航。

- [ ] **Step 1: 验证迁移前配置契约不成立**

Run:

```bash
test -f zensical.toml && ! test -f mkdocs.yml
```

Expected: FAIL，因为当前只有 `mkdocs.yml`。

- [ ] **Step 2: 创建原生 Zensical 配置**

Create `zensical.toml` with:

```toml
[project]
site_name = "一蓑烟雨任平生"
site_url = "https://ljc.space"
extra_css = ["stylesheets/extra.css"]
nav = [
  { "主页" = "index.md" },
  { "博客" = [
    "blog/index.md",
    "blog/posts/go-doc-generate-and-syntax.md",
    "blog/posts/go-get-progress.md",
    "blog/posts/go-goroutine-concurrent-control.md",
    "blog/posts/go-time-rate.md",
    "blog/posts/go-type-convert.md",
    "blog/posts/go-vscode-remote-development.md",
    "blog/posts/introduction-to-the-temporal.md",
    "blog/posts/likaifu-10-gifts.md",
    "blog/posts/markdown.md",
    "blog/posts/multiple-git-account.md",
    "blog/posts/prometheus-guide.md",
    "blog/posts/use-windows-as-linux.md",
    "blog/posts/uuid.md",
    "blog/posts/website-caddy-hugo-filebrowser.md",
  ] },
  { "关于我" = "about.md" },
]

[project.theme]
language = "zh"
favicon = "assets/logo.png"
logo = "assets/logo.png"
features = [
  "navigation.tabs",
  "navigation.top",
  "content.code.copy",
  "navigation.indexes",
  "navigation.instant",
  "navigation.instant.progress",
  "search.suggest",
  "search.highlight",
  "content.code.select",
  "navigation.footer",
]

[[project.theme.palette]]
media = "(prefers-color-scheme: light)"
scheme = "default"
primary = "white"
toggle.icon = "material/brightness-7"
toggle.name = "Switch to dark mode"

[[project.theme.palette]]
media = "(prefers-color-scheme: dark)"
scheme = "slate"
primary = "black"
toggle.icon = "material/brightness-4"
toggle.name = "Switch to light mode"

[project.extra]
homepage = "https://ljc.space"

[[project.extra.social]]
icon = "fontawesome/brands/github"
link = "https://github.com/windzhu0514"

[project.markdown_extensions.attr_list]
[project.markdown_extensions.md_in_html]

[project.markdown_extensions.pymdownx.emoji]
emoji_index = "zensical.extensions.emoji.twemoji"
emoji_generator = "zensical.extensions.emoji.to_svg"

[project.markdown_extensions.pymdownx.highlight]
anchor_linenums = true
line_spans = "__span"
pygments_lang_class = true

[project.markdown_extensions.pymdownx.inlinehilite]
[project.markdown_extensions.pymdownx.snippets]
[project.markdown_extensions.pymdownx.superfences]
```

Delete `mkdocs.yml`.

- [ ] **Step 3: 验证配置契约成立**

Run:

```bash
test -f zensical.toml &&
  ! test -f mkdocs.yml &&
  rg -q 'site_name = "一蓑烟雨任平生"' zensical.toml &&
  rg -q 'zensical.extensions.emoji.twemoji' zensical.toml
```

Expected: PASS with exit code 0.

- [ ] **Step 4: 运行第一次 Zensical 构建**

Run:

```bash
zensical build --clean
```

Expected: exit code 0，输出包含 `Build finished` 和 `No issues found`。

- [ ] **Step 5: 验证关键主题和内容产物**

Run:

```bash
test -f site/index.html &&
  test -f site/blog/index.html &&
  test -f site/blog/posts/uuid/index.html &&
  test -f site/assets/logo.png &&
  test -f site/stylesheets/extra.css &&
  rg -q 'blog/posts/uuid/' site/index.html
```

Expected: PASS with exit code 0。

- [ ] **Step 6: 提交配置迁移**

```bash
git add zensical.toml mkdocs.yml
git commit -m "build: migrate site configuration to Zensical"
```

Expected: 只提交 `zensical.toml` 的新增与 `mkdocs.yml` 的删除。

---

### Task 2: 将 CI 切换到 GitHub Pages Artifact 部署

**Files:**
- Modify: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: Task 1 生成的 `zensical.toml` 和 Zensical 默认输出目录 `site/`。
- Produces: push 到 `master` 或 `main` 时构建并部署 `site/` 的 GitHub Pages 工作流。

- [ ] **Step 1: 验证旧工作流尚未满足迁移契约**

Run:

```bash
rg -q 'mkdocs gh-deploy' .github/workflows/ci.yml &&
  ! rg -q 'zensical build --clean' .github/workflows/ci.yml
```

Expected: PASS，证明当前仍是旧 MkDocs 工作流。

- [ ] **Step 2: 替换 GitHub Actions 工作流**

Replace `.github/workflows/ci.yml` with:

```yaml
name: ci

on:
  push:
    branches:
      - master
      - main

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/configure-pages@v6
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v6
        with:
          python-version: 3.x
      - run: pip install zensical==0.0.51
      - run: zensical build --clean
      - uses: actions/upload-pages-artifact@v5
        with:
          path: site
      - uses: actions/deploy-pages@v5
        id: deployment
```

- [ ] **Step 3: 校验 YAML 与迁移关键字**

Run:

```bash
python -c 'import pathlib, yaml; yaml.safe_load(pathlib.Path(".github/workflows/ci.yml").read_text(encoding="utf-8"))' &&
  rg -q 'pip install zensical==0.0.51' .github/workflows/ci.yml &&
  rg -q 'zensical build --clean' .github/workflows/ci.yml &&
  rg -q 'actions/upload-pages-artifact@v5' .github/workflows/ci.yml &&
  rg -q 'actions/deploy-pages@v5' .github/workflows/ci.yml &&
  ! rg -q 'mkdocs|gh-deploy|mkdocs-material' .github/workflows/ci.yml
```

Expected: PASS with exit code 0。

- [ ] **Step 4: 提交 CI 迁移**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: deploy Zensical site with GitHub Pages"
```

Expected: 只提交 `.github/workflows/ci.yml`。

---

### Task 3: 完整迁移回归验证

**Files:**
- Verify: `zensical.toml`
- Verify: `.github/workflows/ci.yml`
- Verify: `docs/**/*.md`
- Verify: `site/`

**Interfaces:**
- Consumes: Task 1 和 Task 2 的完整迁移结果。
- Produces: 配置、内容、导航、静态资源和部署工作流均符合设计的验证证据。

- [ ] **Step 1: 从干净构建缓存重新生成站点**

Run:

```bash
zensical build --clean
```

Expected: exit code 0，输出包含 `Build finished` 和 `No issues found`。

- [ ] **Step 2: 验证每个 Markdown 文件都有 HTML 产物**

Run:

```bash
failed=0
while IFS= read -r source; do
  relative="${source#docs/}"
  if [[ "$relative" == "index.md" || "$relative" == */index.md ]]; then
    output="site/${relative%.md}.html"
  else
    output="site/${relative%.md}/index.html"
  fi
  if [[ ! -f "$output" ]]; then
    printf 'missing: %s -> %s\n' "$source" "$output"
    failed=1
  fi
done < <(find docs -type f -name '*.md' -print)
exit "$failed"
```

Expected: exit code 0，且没有 `missing:` 输出。

- [ ] **Step 3: 验证导航覆盖全部博客文章**

Run:

```bash
failed=0
while IFS= read -r source; do
  slug="$(basename "$source" .md)"
  if ! rg -q "blog/posts/$slug/" site/index.html; then
    printf 'missing navigation entry: %s\n' "$slug"
    failed=1
  fi
done < <(find docs/blog/posts -type f -name '*.md' -print)
exit "$failed"
```

Expected: exit code 0，且没有 `missing navigation entry:` 输出。

- [ ] **Step 4: 验证构建链不再依赖 MkDocs**

Run:

```bash
test -f zensical.toml &&
  ! test -f mkdocs.yml &&
  ! rg -n 'mkdocs|material/blog|mkdocs-redirects|gh-deploy' \
    zensical.toml .github/workflows
```

Expected: exit code 0，且无匹配输出。

- [ ] **Step 5: 检查补丁完整性与工作区边界**

Run:

```bash
git diff --check &&
  git status --short
```

Expected: `git diff --check` 无输出；`git status --short` 仍可显示用户原有的文章、
资源和编辑器配置修改，但不应出现未提交的迁移文件。
