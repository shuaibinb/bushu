# 多语言翻译器

一个纯静态的多语言翻译网页，支持多语言互译、复制译文和朗读译文。

## Cloudflare Pages 导入 Git 仓库设置

在 Cloudflare Dashboard 中选择 `Workers & Pages` -> `Create application` -> `Pages` -> `Connect to Git`，连接这个仓库后使用以下设置：

- Framework preset: `None`
- Build command: 留空
- Build output directory: `/` 或 `.`
- Root directory: 留空
- Production branch: `main`

保存后 Cloudflare Pages 会把仓库根目录中的 `index.html`、`styles.css` 和 `app.js` 发布为网站。

## 本地预览

直接打开 `index.html`，或在当前目录运行：

```powershell
python -m http.server 8765
```

然后访问 `http://localhost:8765/`。
