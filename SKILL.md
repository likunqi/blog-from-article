---
name: blog-from-article
description: "将文章或网页链接改写为技术博客，自动上传图片到图床并同步到 Notion 博客数据库。触发词：改写文章/发布博客/整理成博客/转成博客发到Notion。适用于 GitHub README、项目文档、教程、网页内容等。注意改写流程涉及写作风格、图片处理、Notion API 编码三大块，详细步骤见 SKILL.md 正文。"
---

# blog-from-article

将任意文章/README/网页内容改写为面向中文开发者的技术博客，自动上传图片到自建图床（likunqi.top），同步到 NotionNext 博客数据库。

---

## 工作流概览

`
获取源 → 改写 → 处理图片 → 发布到 Notion
`

---

## 一、获取文章源

| 输入形式 | 方法 |
|----------|------|
| 直接文本 | 直接使用 |
| URL / GitHub 链接 | 用 web-search 或 agent-browser skill 拉取内容 |
| 本地文件 | 直接读取 |

如果是 GitHub README，注意 README 中的图片链接通常是相对路径，需要解析为完整 URL（https://raw.githubusercontent.com/{owner}/{repo}/main/{path}）再下载上传。
### URL 获取失败降级
如果 agent-browser 和 web-search 都无法拉取 URL 内容，使用 PowerShell 直接 GET：

`powershell
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
 = New-Object System.Net.WebClient
.Headers.Add("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
---
name: blog-from-article
description: "将文章或网页链接改写为技术博客，自动上传图片到图床并同步到 Notion 博客数据库。触发词：改写文章/发布博客/整理成博客/转成博客发到Notion。适用于 GitHub README、项目文档、教程、网页内容等。注意改写流程涉及写作风格、图片处理、Notion API 编码三大块，详细步骤见 SKILL.md 正文。"
---

# blog-from-article

将任意文章/README/网页内容改写为面向中文开发者的技术博客，自动上传图片到自建图床（likunqi.top），同步到 NotionNext 博客数据库。

---

## 工作流概览

`
获取源 → 改写 → 处理图片 → 发布到 Notion
`

---

## 一、获取文章源

| 输入形式 | 方法 |
|----------|------|
| 直接文本 | 直接使用 |
| URL / GitHub 链接 | 用 web-search 或 agent-browser skill 拉取内容 |
| 本地文件 | 直接读取 |

如果是 GitHub README，注意 README 中的图片链接通常是相对路径，需要解析为完整 URL（https://raw.githubusercontent.com/{owner}/{repo}/main/{path}）再下载上传。

---

## 二、改写文章

写作风格和排版规范详见 
[references/writing-style.md](references/writing-style.md) 和 
[references/blog-writing-prompt.md](references/blog-writing-prompt.md)。

### 核心原则

- **改写不是照抄**：重新组织结构、调整表达方式、补充背景说明，用自己的话写
- **简单 · 专业 · 面向小白**：避免术语堆积，必须用术语时简短解释一句
- **结构清晰**：Callout → 正文 → 配图轮替，让文章有节奏感

### 涉及开源项目的特殊要求

如果文章介绍的是 GitHub 开源项目，**文末必须注明原作者和项目链接**，格式：

`
作者：[作者名] · [项目名](项目链接)
`

其他类型的文章不需要标注来源。
### 内容排除
如果用户指定了需要排除的内容（如 "不要包含相关教程"、"排除 YouTube 链接"），在改写时直接跳过对应的段落或列表项，不在最终文章中呈现。如需排除的是链接/引用，直接删除所在的段落。


---

## 三、处理图片

### 3.1 下载图片

从原文中提取所有图片 URL（注意相对路径转绝对路径），下载到本地临时目录：

`powershell
 = New-Object System.Net.WebClient
.DownloadFile(, )
`

### 3.2 上传到图床

使用 upload-image skill 的方法 B（Direct PowerShell upload）：

`powershell
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
 = [System.IO.File]::ReadAllBytes()
 = "----" + [Guid]::NewGuid().ToString("N")
 = [System.Text.Encoding]::ASCII.GetBytes("--
Content-Disposition: form-data; name="file"; filename=""
Content-Type: image/png

")
 = [System.Text.Encoding]::ASCII.GetBytes("
----
")
 = New-Object System.Collections.Generic.List[byte]
.AddRange(); .AddRange(); .AddRange()
 = New-Object System.Net.WebClient
.Headers.Add("Content-Type", "multipart/form-data; boundary=")
 = .UploadData("https://likunqi.top/upload", "POST", .ToArray())
 = [System.Text.Encoding]::UTF8.GetString() | ConvertFrom-Json
 = [0].src
if (.StartsWith('/')) {  = .Substring(1) }
 = "https://likunqi.top/"
`

### 3.3 校验图片
上传后进行 HEAD 请求验证图片可访问：

`powershell
 = [System.Net.WebRequest]::Create()
.Method = "HEAD"
 = .GetResponse()
if (.StatusCode -ne 200) { throw "图片不可访问: " }
.Close()
`
### ⚠️ 关键坑点

1. **双斜杠问题**：$result[0].src 返回的路径以 / 开头（如 /file/xxx.png），拼接 URL 时必须去掉开头的 /，否则变成 https://likunqi.top//file/xxx.png，图片无法加载
2. **上传后替换**：文章中的所有图片引用替换为上传后的最终 URL
3. **封面图**：第一张图片的上传 URL 要单独保存为 $coverImageUrl，后续用作 Notion 页面封面（cover）

### 3.4 无图片时的封面图

如果文章中没有可提取的内容图片，使用 `random-cover.js` 生成一张封面图并上传到图床：

`powershell
# 1. 生成 SVG 封面图，脚本输出文件路径
$coverSvgFile = node .\references\random-cover.js

# 2. 上传到图床（与上传普通图片方法一致）
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$imageBytes = [System.IO.File]::ReadAllBytes($coverSvgFile)
$boundary = "----" + [Guid]::NewGuid().ToString("N")
$headerBytes = [System.Text.Encoding]::ASCII.GetBytes("--$boundary`r`nContent-Disposition: form-data; name=`"file`"; filename=`"cover.svg`"`r`nContent-Type: image/svg+xml`r`n`r`n")
$footerBytes = [System.Text.Encoding]::ASCII.GetBytes("`r`n--$boundary--`r`n")
$body = New-Object System.Collections.Generic.List[byte]
$body.AddRange($headerBytes); $body.AddRange($imageBytes); $body.AddRange($footerBytes)
$wc = New-Object System.Net.WebClient
$wc.Headers.Add("Content-Type", "multipart/form-data; boundary=$boundary")
$responseBytes = $wc.UploadData("https://likunqi.top/upload", "POST", $body.ToArray())
$result = [System.Text.Encoding]::UTF8.GetString($responseBytes) | ConvertFrom-Json
$src = $result[0].src; if ($src.StartsWith('/')) { $src = $src.Substring(1) }
$coverImageUrl = "https://likunqi.top/$src"

# 3. 验证封面图可访问
$req = [System.Net.WebRequest]::Create($coverImageUrl); $req.Method = "HEAD"
$resp = $req.GetResponse(); if ($resp.StatusCode -ne 200) { throw "封面图不可访问" }; $resp.Close()
`

---

## 四、发布到 Notion

### 4.1 数据库信息

- data_source_id: 34c6a5fa-4984-825b-a942-0140e9cba886
- 数据库名称：Notion 博客

### 4.2 Properties

`json
{
  "title": {"title": [{"type":"text","text":{"content":"文章标题"}}]},
  "type": {"select": {"name":"Post"}},
  "slug": {"rich_text": [{"type":"text","text":{"content":"english-slug"}}]},
  "date": {"date": {"start":"2026-06-28","end":null}},
  "category": {"select": {"name":"技术"}},
  "tags": {"multi_select": [{"name":"标签1"},{"name":"标签2"}]},
  "status": {"select": {"name":"Published"}},
  "summary": {"rich_text": [{"type":"text","text":{"content":"文章摘要，一段话（80-150字）概述文章内容"}}]}
}
`

parent 使用 data_source_id（API v2022-06-28）。

### 4.3 Children blocks

每一篇文章由一组 block 组成。关键 block 类型：

| 类型 | 说明 |
|------|------|
| heading_1 / heading_2 | 标题 |
| paragraph | 正文段落 |
| bulleted_list_item | 无序列表 |
| numbered_list_item | 有序列表 |
| code | 代码块，带 language |
| image | 图片，说明文字放在 caption |
| divider | 分割线 |
| callout | 重要提示卡片（Notion callout）|

### Callout block 的结构

`json
{
  "object": "block",
  "type": "callout",
  "callout": {
    "rich_text": [{"type":"text","text":{"content":"这里写callout内容"}}],
    "icon": {"type":"emoji","emoji":"💡"}
  }
}
`

- Callout 放在每个章节正文的前面，用来定调或突出核心观点
- 常用 emoji: 💡 ⚠️ 📌 🔧 📖

### 链接写法

段落中包含链接时，用 	ext.link 而不是在 	ext.content 里写纯文本 URL：

`json
{"type":"text","text":{"content":"显示文字","link":{"url":"https://..."}}}
`

### ⚠️ JSON 编码关键坑点

PowerShell 默认的 Invoke-RestMethod 发送含中文的 JSON body 时**会乱码**。必须用以下方式：

`powershell
# ✅ 正确方法
 = [System.Text.Encoding]::UTF8.GetBytes()
 = New-Object System.Net.WebClient
.Headers.Add("Authorization", "Bearer YOUR_NOTION_API_TOKEN")
.Headers.Add("Notion-Version", "2022-06-28")
.Headers.Add("Content-Type", "application/json; charset=utf-8")
 = .UploadData("https://api.notion.com/v1/pages", "POST", )
 = [System.Text.Encoding]::UTF8.GetString() | ConvertFrom-Json
`

或者用 Node.js REPL 构造 JSON，用 fs.writeFileSync 写到文件，再用 PowerShell 读取发送。

### Block 数量校验
Notion API 单次最多创建 100 个 children blocks。发布前检查 blocks 数组长度：

如果 children 数量超过 100，分批发送：先创建 Page（带前 100 个 block），再用 PATCH /v1/blocks/{page_id}/children 追加剩余 blocks：

`powershell
.UploadData("https://api.notion.com/v1/blocks//children", "PATCH", )

### 4.4 设置封面图

Notion 页面支持设置封面图（cover），在创建页面时直接将第一张内容图片设为封面：

在 page 创建请求的顶层添加 cover 字段：

`json
{
  "parent": {"database_id": "34c6a5fa-4984-825b-a942-0140e9cba886"},
  "cover": {
    "type": "external",
    "external": {
      "url": "$coverImageUrl"
    }
  },
  "properties": {...},
  "children": [...]
}
`
`

---

## 六、工作流结束清理

发布完成后清理临时文件：

`powershell
Remove-Item  -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item  -Force -ErrorAction SilentlyContinue
Remove-Item  -Force -ErrorAction SilentlyContinue
`

---

## 七、常见错误速查


`json
# ✅ 正确：caption 嵌在 image block 内
{"object":"block","type":"image","image":{"type":"external","external":{"url":"图片URL"},"caption":[{"type":"text","text":{"content":"说明文字"}}]}}

# ❌ 错误：不要用独立的 paragraph block 做说明
{"object":"block","type":"paragraph","paragraph":{"rich_text":[{"type":"text","text":{"content":"说明文字"}}]}}
`

---

## 五、完整流程脚本模板

参见 
[references/notion-schema.md](references/notion-schema.md) 中的完整 JSON 示例。

---



| 错误 | 原因 | 修复 |
|------|------|------|
| 中文乱码 | 用了 Invoke-RestMethod | 改用 WebClient.UploadData + UTF8 字节 |
| 图片不显示 | URL 有双斜杠 | Substring(1) 去掉开头 / |
| 图文分离 | 说明文字是独立 paragraph | 移到 image.caption 字段 |
| Notion 400 错误 | API 版本不对 / JSON 格式错误 | 检查 Notion-Version: 2022-06-28 |
| Callout 不渲染 | callout 块格式不对 | 检查 rich_text 和 icon 字段 | = .DownloadString("https://example.com/article.html")
`

### 图片提取规则
- 优先提取 <img> 标签的 data-src 属性（懒加载场景）
- data-src 不存在时回退到 src
- 过滤掉 	humbnail.svg、vatar、logo、user-level 等非内容图片


---

## 二、改写文章

写作风格和排版规范详见 
[references/writing-style.md](references/writing-style.md) 和 
[references/blog-writing-prompt.md](references/blog-writing-prompt.md)。

### 核心原则

- **改写不是照抄**：重新组织结构、调整表达方式、补充背景说明，用自己的话写
- **简单 · 专业 · 面向小白**：避免术语堆积，必须用术语时简短解释一句
- **结构清晰**：Callout → 正文 → 配图轮替，让文章有节奏感

### 涉及开源项目的特殊要求

如果文章介绍的是 GitHub 开源项目，**文末必须注明原作者和项目链接**，格式：

`
作者：[作者名] · [项目名](项目链接)
`

其他类型的文章不需要标注来源。
### 内容排除
如果用户指定了需要排除的内容（如 "不要包含相关教程"、"排除 YouTube 链接"），在改写时直接跳过对应的段落或列表项，不在最终文章中呈现。如需排除的是链接/引用，直接删除所在的段落。


---

## 三、处理图片

### 3.1 下载图片

从原文中提取所有图片 URL（注意相对路径转绝对路径），下载到本地临时目录：

`powershell
 = New-Object System.Net.WebClient
.DownloadFile(, )
`

### 3.2 上传到图床

使用 upload-image skill 的方法 B（Direct PowerShell upload）：

`powershell
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
 = [System.IO.File]::ReadAllBytes()
 = "----" + [Guid]::NewGuid().ToString("N")
 = [System.Text.Encoding]::ASCII.GetBytes("--
Content-Disposition: form-data; name="file"; filename=""
Content-Type: image/png

")
 = [System.Text.Encoding]::ASCII.GetBytes("
----
")
 = New-Object System.Collections.Generic.List[byte]
.AddRange(); .AddRange(); .AddRange()
 = New-Object System.Net.WebClient
.Headers.Add("Content-Type", "multipart/form-data; boundary=")
 = .UploadData("https://likunqi.top/upload", "POST", .ToArray())
 = [System.Text.Encoding]::UTF8.GetString() | ConvertFrom-Json
 = [0].src
if (.StartsWith('/')) {  = .Substring(1) }
 = "https://likunqi.top/"
`

### 3.3 校验图片
上传后进行 HEAD 请求验证图片可访问：

`powershell
 = [System.Net.WebRequest]::Create()
.Method = "HEAD"
 = .GetResponse()
if (.StatusCode -ne 200) { throw "图片不可访问: " }
.Close()
`
### ⚠️ 关键坑点

1. **双斜杠问题**：$result[0].src 返回的路径以 / 开头（如 /file/xxx.png），拼接 URL 时必须去掉开头的 /，否则变成 https://likunqi.top//file/xxx.png，图片无法加载
2. **上传后替换**：文章中的所有图片引用替换为上传后的最终 URL
3. **封面图**：第一张图片的上传 URL 要单独保存为 $coverImageUrl，后续用作 Notion 页面封面（cover）

### 3.4 无图片时的封面图

如果文章中没有可提取的内容图片，使用 random-cover.js 生成一张封面图并上传到图床：

`powershell
# 1. 生成 SVG 封面图，脚本输出文件路径
$coverSvgFile = node .\references\random-cover.js

# 2. 上传到图床（与上传普通图片方法一致）
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$imageBytes = [System.IO.File]::ReadAllBytes($coverSvgFile)
$boundary = "----" + [Guid]::NewGuid().ToString("N")
$headerBytes = [System.Text.Encoding]::ASCII.GetBytes("--$boundary`r`nContent-Disposition: form-data; name=`"file`"; filename=`"cover.svg`"`r`nContent-Type: image/svg+xml`r`n`r`n")
$footerBytes = [System.Text.Encoding]::ASCII.GetBytes("`r`n--$boundary--`r`n")
$body = New-Object System.Collections.Generic.List[byte]
$body.AddRange($headerBytes); $body.AddRange($imageBytes); $body.AddRange($footerBytes)
$wc = New-Object System.Net.WebClient
$wc.Headers.Add("Content-Type", "multipart/form-data; boundary=$boundary")
$responseBytes = $wc.UploadData("https://likunqi.top/upload", "POST", $body.ToArray())
$result = [System.Text.Encoding]::UTF8.GetString($responseBytes) | ConvertFrom-Json
$src = $result[0].src; if ($src.StartsWith("/")) { $src = $src.Substring(1) }
$coverImageUrl = "https://likunqi.top/$src"

# 3. 验证封面图可访问
$req = [System.Net.WebRequest]::Create($coverImageUrl); $req.Method = "HEAD"
$resp = $req.GetResponse(); if ($resp.StatusCode -ne 200) { throw "封面图不可访问" }; $resp.Close()
`


---

## 四、发布到 Notion

### 4.1 数据库信息

- data_source_id: 34c6a5fa-4984-825b-a942-0140e9cba886
- 数据库名称：Notion 博客

### 4.2 Properties

`json
{
  "title": {"title": [{"type":"text","text":{"content":"文章标题"}}]},
  "type": {"select": {"name":"Post"}},
  "slug": {"rich_text": [{"type":"text","text":{"content":"english-slug"}}]},
  "date": {"date": {"start":"2026-06-28","end":null}},
  "category": {"select": {"name":"技术"}},
  "tags": {"multi_select": [{"name":"标签1"},{"name":"标签2"}]},
  "status": {"select": {"name":"Published"}},
  "summary": {"rich_text": [{"type":"text","text":{"content":"文章摘要，一段话（80-150字）概述文章内容"}}]}
}
`

parent 使用 data_source_id（API v2022-06-28）。

### 4.3 Children blocks

每一篇文章由一组 block 组成。关键 block 类型：

| 类型 | 说明 |
|------|------|
| heading_1 / heading_2 | 标题 |
| paragraph | 正文段落 |
| bulleted_list_item | 无序列表 |
| numbered_list_item | 有序列表 |
| code | 代码块，带 language |
| image | 图片，说明文字放在 caption |
| divider | 分割线 |
| callout | 重要提示卡片（Notion callout）|

### Callout block 的结构

`json
{
  "object": "block",
  "type": "callout",
  "callout": {
    "rich_text": [{"type":"text","text":{"content":"这里写callout内容"}}],
    "icon": {"type":"emoji","emoji":"💡"}
  }
}
`

- Callout 放在每个章节正文的前面，用来定调或突出核心观点
- 常用 emoji: 💡 ⚠️ 📌 🔧 📖

### 链接写法

段落中包含链接时，用 	ext.link 而不是在 	ext.content 里写纯文本 URL：

`json
{"type":"text","text":{"content":"显示文字","link":{"url":"https://..."}}}
`

### ⚠️ JSON 编码关键坑点

PowerShell 默认的 Invoke-RestMethod 发送含中文的 JSON body 时**会乱码**。必须用以下方式：

`powershell
# ✅ 正确方法
 = [System.Text.Encoding]::UTF8.GetBytes()
 = New-Object System.Net.WebClient
.Headers.Add("Authorization", "Bearer YOUR_NOTION_API_TOKEN")
.Headers.Add("Notion-Version", "2022-06-28")
.Headers.Add("Content-Type", "application/json; charset=utf-8")
 = .UploadData("https://api.notion.com/v1/pages", "POST", )
 = [System.Text.Encoding]::UTF8.GetString() | ConvertFrom-Json
`

或者用 Node.js REPL 构造 JSON，用 fs.writeFileSync 写到文件，再用 PowerShell 读取发送。

### Block 数量校验
Notion API 单次最多创建 100 个 children blocks。发布前检查 blocks 数组长度：

如果 children 数量超过 100，分批发送：先创建 Page（带前 100 个 block），再用 PATCH /v1/blocks/{page_id}/children 追加剩余 blocks：

`powershell
.UploadData("https://api.notion.com/v1/blocks//children", "PATCH", )

### 4.4 设置封面图

Notion 页面支持设置封面图（cover），在创建页面时直接将第一张内容图片设为封面：

在 page 创建请求的顶层添加 cover 字段：

`json
{
  "parent": {"database_id": "34c6a5fa-4984-825b-a942-0140e9cba886"},
  "cover": {
    "type": "external",
    "external": {
      "url": "$coverImageUrl"
    }
  },
  "properties": {...},
  "children": [...]
}
`
`

---

## 六、工作流结束清理

发布完成后清理临时文件：

`powershell
Remove-Item  -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item  -Force -ErrorAction SilentlyContinue
Remove-Item  -Force -ErrorAction SilentlyContinue
`

---

## 七、常见错误速查


`json
# ✅ 正确：caption 嵌在 image block 内
{"object":"block","type":"image","image":{"type":"external","external":{"url":"图片URL"},"caption":[{"type":"text","text":{"content":"说明文字"}}]}}

# ❌ 错误：不要用独立的 paragraph block 做说明
{"object":"block","type":"paragraph","paragraph":{"rich_text":[{"type":"text","text":{"content":"说明文字"}}]}}
`

---

## 五、完整流程脚本模板

参见 
[references/notion-schema.md](references/notion-schema.md) 中的完整 JSON 示例。

---



| 错误 | 原因 | 修复 |
|------|------|------|
| 中文乱码 | 用了 Invoke-RestMethod | 改用 WebClient.UploadData + UTF8 字节 |
| 图片不显示 | URL 有双斜杠 | Substring(1) 去掉开头 / |
| 图文分离 | 说明文字是独立 paragraph | 移到 image.caption 字段 |
| Notion 400 错误 | API 版本不对 / JSON 格式错误 | 检查 Notion-Version: 2022-06-28 |
| Callout 不渲染 | callout 块格式不对 | 检查 rich_text 和 icon 字段 |
| 封面图不显示 | 创建 page 时未添加 cover 字段或 URL 不对 | 在请求顶层添加 cover 字段，使用第一张图片的图床 URL |
