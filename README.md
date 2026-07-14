# blog-from-article

> Codex 技能：将任意文章 / README / 网页链接改写为面向中文开发者的技术博客，自动上传图片到图床，同步到 Notion 博客数据库。

## 工作流概览

```
获取源 → 改写文章 → 处理图片 → 发布到 Notion
```

### 1. 获取文章源

| 输入形式 | 方法 |
|----------|------|
| 直接文本 | 直接使用 |
| URL / GitHub 链接 | 用 agent-browser / web-search 拉取内容，失败则降级为 PowerShell WebClient |
| 本地文件 | 直接读取 |

**图片提取**：检查 `<img>` 标签的 `data-src`（懒加载优先），回退到 `src`。过滤掉 `thumbnail.svg`、`avatar`、`logo` 等非内容图片。GitHub README 的相对路径会被解析为 `raw.githubusercontent.com` 的完整 URL。

### 2. 改写文章

核心原则：
- **不是照抄**：重新组织结构、调整表达方式、补充背景说明
- **简单 · 专业 · 面向小白**：避免术语堆积，必须用术语时简短解释
- **Callout 前置**：每个章节 = Callout（定调）→ 正文 → 配图

Callout 用法：

| Emoji | 场景 |
|-------|------|
| 💡 | 先说洞察/核心观点 → 正文展开 |
| ⚠️ | 先说避坑提示 → 正文说明原因 |
| 📌 | 先说要点归纳 → 正文逐条展开 |
| 🔧 | 先说实操技巧 → 正文放代码 |
| 📖 | 先说延伸推荐 → 正文说明推荐理由 |

改写详情见 [references/writing-style.md](references/writing-style.md) 和 [references/blog-writing-prompt.md](references/blog-writing-prompt.md)。

### 3. 处理图片

1. 从原文提取图片 URL（优先 `data-src`，回退 `src`）
2. 下载到本地临时目录
3. 通过 multipart/form-data 上传到自建图床
4. 用 HEAD 请求验证图片可访问
5. 替换文章中的图片引用

> **坑点**：图床接口返回的 `src` 以 `/` 开头，拼接 URL 时必须去掉开头的 `/`，否则变成 `https://example.com//file/xxx.png` 导致图片无法加载。

### 4. 发布到 Notion

构建 Notion API JSON body（properties + children blocks），通过 `WebClient.UploadData` 以 UTF-8 字节流发送。

**重要：不要用 `Invoke-RestMethod`**——它会将含中文的 JSON 以 GB2312 编码发送，导致乱码。

**API 版本**：使用 `2022-06-28`（`2025-09-03` 实测返回 404/400）。

**blocks 上限**：单次最多 100 个。超出后用 `PATCH /v1/blocks/{page_id}/children` 分批追加。

---

## 前提条件

### 必须配置

| 配置 | 说明 |
|------|------|
| Notion API Token | 用于创建博客页面的 Bearer Token |
| Notion 数据库 ID | 博客文章存储的目标数据库 |
| 图床地址 | 图片上传和 CDN 分发地址 |

### 推荐环境

- Windows（PowerShell 5.1+）
- Codex（或兼容 Codex 技能系统的 AI 代理平台）
- NotionNext 博客（或兼容 Notion API 的博客前端）

---

## 安装

### 方式一：Codex skill-installer（推荐）

```bash
codex install skill likunqi/blog-from-article
```

### 方式二：手动安装

1. 将本仓库克隆到 Codex 的 skills 目录：

```bash
git clone https://github.com/likunqi/blog-from-article.git
# 将该目录复制到 Codex skills 路径
```

2. 重启 Codex 或重新加载技能列表。

---

## 使用

### 在 Codex 中触发

```
帮我把 https://example.com/article.html 改写为博客并发布到 Notion
```

或：

```
[$blog-from-article](...) https://example.com/article.html 写入博客
```

### 从 README 创建

```
[$blog-from-article](...) https://github.com/user/repo 发布到博客
```

### 从本地文件创建

```
[$blog-from-article](...) /path/to/article.txt 发布到博客
```

### 排除特定内容

可在请求中指定排除项，例如：

```
排除：相关教程、YouTube链接、B站链接
```

---

## 文件结构

```
blog-from-article/
├── SKILL.md                    # 技能主文档（工作流 + API 调用细节）
├── references/
│   ├── writing-style.md        # 写作风格和排版规范
│   ├── blog-writing-prompt.md  # NotionNext 博客书写提示词
│   ├── notion-schema.md        # Notion API 的 block JSON 模板
│   └── random-cover.js         # 封面图随机选择器（待完善）
├── agents/
│   └── openai.yaml             # OpenAI 代理配置（默认提示词 + 元信息）
└── README.md                   # 本文件
```

---

## 参考文档

| 文件 | 内容 |
|------|------|
| [references/writing-style.md](references/writing-style.md) | 风格基调、改写原则、文章模板、语言规范 |
| [references/blog-writing-prompt.md](references/blog-writing-prompt.md) | Notion 格式指引、Callout 用法、正文节奏、排版微调 |
| [references/notion-schema.md](references/notion-schema.md) | 所有 block 类型的 JSON 示例、链接写法、编码坑点、分批追加方法 |

---

## 已知问题 & 注意事项

### 已知问题

1. **数据库 ID 过期**：SKILL.md 中的 `data_source_id` 可能需要更新为实际的 Notion 数据库 ID。
2. **封面图脚本空文件**：`references/random-cover.js` 当前为 0 字节，功能尚未实现。
3. **Notion API 版本兼容性**：`2025-09-03` 版本不可用，请使用 `2022-06-28`。

### 注意事项

- 图片上传后的 URL 存在**双斜杠问题**（`//file/`），拼接时必须去掉 `src` 开头的 `/`
- 中文 JSON 发送**必须**用 `WebClient.UploadData` + UTF-8 字节，否则乱码
- 单篇文章 blocks 不要超过 100 个，超出需分批追加
- 工作流结束后建议清理临时目录和缓存文件

---

## License

MIT
