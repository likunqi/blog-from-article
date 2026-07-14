---

## Children Block 类型速查

### heading_2（章节标题）

```json
{"object":"block","type":"heading_2","heading_2":{"rich_text":[{"type":"text","text":{"content":"章节标题"}}]}}
```

### paragraph（正文段落）

```json
{"object":"block","type":"paragraph","paragraph":{"rich_text":[{"type":"text","text":{"content":"正文内容"}}]}}
```

### bulleted_list_item（无序列表）

```json
{"object":"block","type":"bulleted_list_item","bulleted_list_item":{"rich_text":[{"type":"text","text":{"content":"列表项"}}]}}
```

### numbered_list_item（有序列表）

```json
{"object":"block","type":"numbered_list_item","numbered_list_item":{"rich_text":[{"type":"text","text":{"content":"步骤1"}}]}}
```

### code（代码块）

```json
{"object":"block","type":"code","code":{"rich_text":[{"type":"text","text":{"content":"print(\"hello\")"}}],"language":"python"}}
```

### image（图片，caption嵌入）

```json
{"object":"block","type":"image","image":{"type":"external","external":{"url":"https://..."},"caption":[{"type":"text","text":{"content":"图片说明"}}]}}
```

### callout（提示卡片）

```json
{"object":"block","type":"callout","callout":{"rich_text":[{"type":"text","text":{"content":"提示内容"}}],"icon":{"type":"emoji","emoji":"💡"}}}
```

### divider（分割线）

```json
{"object":"block","type":"divider","divider":{}}
```

---

## 段落中的链接写法

正文里放链接时，用 text.link 而不是直接写 URL：

```json
{"type":"text","text":{"content":"点击这里","link":{"url":"https://example.com"}}}
```

混合文字和链接的例子：

```json
{"rich_text":[
  {"type":"text","text":{"content":"了解更多请访问 "}},
  {"type":"text","text":{"content":"官方文档","link":{"url":"https://docs.example.com"}}},
  {"type":"text","text":{"content":"。"}}
]}
```

---

## JSON 编码（必读）

PowerShell 的 Invoke-RestMethod 发送含中文的 JSON 时**会乱码**。以下为正确写法：

```powershell
$utf8Body = [System.Text.Encoding]::UTF8.GetBytes($jsonString)
$web = New-Object System.Net.WebClient
$web.Headers.Add("Authorization", "Bearer $env:NOTION_API_TOKEN")
$web.Headers.Add("Notion-Version", "2025-09-03")
$web.Headers.Add("Content-Type", "application/json; charset=utf-8")
$responseBytes = $web.UploadData("https://api.notion.com/v1/pages", "POST", $utf8Body)
$result = [System.Text.Encoding]::UTF8.GetString($responseBytes) | ConvertFrom-Json
```

或者用 Node.js REPL 写文件 + PowerShell 读文件发送：

```javascript
const fs = await import("fs");
fs.writeFileSync("body.json", JSON.stringify(bodyObj), "utf8");
```

```powershell
$jsonContent = [System.IO.File]::ReadAllText("body.json", [System.Text.Encoding]::UTF8)
$utf8Bytes = [System.Text.Encoding]::UTF8.GetBytes($jsonContent)
$web.UploadData($url, "POST", $utf8Bytes)
```

---

## 一次最多能发多少 blocks

100 个。文章 block 超过 100 个时，分批追加：

```powershell
$web.UploadData("https://api.notion.com/v1/blocks/{page_id}/children", "PATCH", $utf8Body)
```
