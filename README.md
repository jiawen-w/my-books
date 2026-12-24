# My Books · 私人书房

[打开远行客的书房](https://jiawen-w.github.io/my-books/) · 在线阅读或下载《在轮下之外》《大脑这台老机器》《不写公式读懂机器学习》《代码之外的工程账》（速通本与长篇连载）。运行 `npm run pages` 生成 docs/。

[阅读文章集](https://jiawen-w.github.io/my-books/?articles=1) · 共 797 篇豆瓣及知乎文章索引，其中 788 篇收录本地文本，9 篇转载或摘录保留来源链接。

文章、电子书正文、EPUB 和封面仅供阅读下载，不属于本仓库 MIT 代码许可范围。版权归作者及相应权利人所有。

## 自行部署写作系统

从自己的书评和文章里找素材，围绕一个话题写一本中文短书。可以先输入「读书」试试知识库检索，打开《读完之后》体验阅读和 Markdown 下载。

- 用关键词匹配文章标题和正文，最多选取 18 篇素材。相关资料不足 3 篇时提示调整话题。
- 结合个人写作档案生成六章目录，再逐章写作。每章完成后保存到 R2，中断后可从书架继续。写作期间请保持页面打开。
- 新书含标题和来源在内最多 20,000 个非空白字符。可下载 Markdown、打印为 PDF，也可下载随已有图书导入的 EPUB。

## 本地运行

使用 Node.js 22.13+ 和 npm。

```sh
git clone https://github.com/jiawen-w/my-books.git
cd my-books
npm ci
npm run dev
```

打开终端显示的本地地址。默认使用模拟文章和示例链接，书架与搜索无需密钥。运行 `npm run check` 检查类型，运行 `npm run build` 构建 Vinext 和 Cloudflare Worker。

## 导入自己的内容

在仓库根目录创建下列结构，至少提供一个非空的文章数组。其他文件可选。重新启动开发服务或重新构建即可导入。

```text
private/
  knowledge-base/
    douban_reviews.json
    zhihu_creations.json
  my_knowledge_profile.md
  books/
    reading/
      book.json
      reading_full.md
      cover.png
      reading.epub
```

文章文件使用 UTF-8 JSON 数组。每个对象包含标题、正文和原文链接，日期可选。

```json
[{"title":"读书时怎样提问","text":"合上书，写下一个还没弄懂的问题。","url":"https://example.org/notes/1","date":"2026-01-01"}]
```

写作档案可描述熟悉的领域、偏好的语气和常用类比。已有图书目录名仅使用英文字母、数字、下划线和短横线。正文文件名使用目录名加 `_full.md`。图书元数据示例为 `{"title":"读完之后","subtitle":"三个练习","topic":"读书"}`。

## 启用写作

在本机项目根目录的 `.dev.vars` 中设置 `OPENAI_API_KEY`，可选设置 `OPENAI_MODEL`，默认使用 `gpt-4.1`。重启服务后，在「写一本书」输入话题。模型调用会将话题、写作档案、相关资料节选和前文片段发送到 OpenAI API，可能产生费用。请核对生成内容和引用。

## 部署与数据边界

项目使用 React、Vinext、Cloudflare Workers 和 R2。本地开发使用模拟 R2。部署时为 Worker 绑定名为 `BUCKET` 的独立 R2 存储桶，在服务端配置密钥。

此版本依赖部署平台控制访问，没有内置登录。接入真实数据或付费接口前，请对整个站点、静态文件及 API 启用私人访问控制。知识库会编入服务端构建产物，封面和 EPUB 会复制到静态资源目录。切换资料库前请清理旧的 `public/books/` 和构建产物。请勿公开这些文件或本地存储状态。

## 许可

代码和示例按 [MIT](LICENSE) 许可发布。个人文章、书稿和原站部署配置均未包含在仓库中。
