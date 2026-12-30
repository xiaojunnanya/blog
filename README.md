# 鲸落的个人博客

> 记录所学知识，领略编程之美。

你好，我是鲸落，热爱前端，喜欢探索和分享。这里记录我在学习与开发中遇到的问题、尝试过的解决方案，以及对技术和生活的一些思考。希望这些笔记和实践，也能给你带来一点启发。

**[进入博客](https://www.xiaojunnan.cn) · [关于我](https://www.xiaojunnan.cn/about) · [文章归档](https://www.xiaojunnan.cn/archive)**

## 我在这里记录什么

从 HTML、CSS、JavaScript 和 TypeScript 出发，整理 React、Vue、Next.js 等前端技术的学习笔记，也记录 Node.js、NestJS、数据库、计算机网络和前端工程化中的实践。随着学习深入，这里还收录了 Three.js、数据结构与算法、LLM 与 AI Agent 等方向的学习记录。

内容按不同的学习方式分成了几个栏目，可以从感兴趣的地方开始读：

| 栏目 | 内容 |
| --- | --- |
| [笔记](https://www.xiaojunnan.cn/docs/notes) | 按技术栈整理的知识与示例，方便学习时查阅和回顾。 |
| [探究](https://www.xiaojunnan.cn/docs/explore) | 围绕具体问题理解原理，例如页面布局、JavaScript 机制、浏览器与网络。 |
| [使用](https://www.xiaojunnan.cn/docs/use) | 开发工具的用法、环境配置，以及文件上传、微前端等技术的实践记录。 |
| [系列](https://www.xiaojunnan.cn/docs/series) | 前端调试、NestJS、Next.js、Three.js、代码随想录、AI Agent 等专题的学习记录。 |
| [总结](https://www.xiaojunnan.cn/docs/summarize) | 学习过程中的阶段回顾与思考。 |

## 随处逛逛

- [首页](https://www.xiaojunnan.cn)：从自我介绍、推荐阅读和最新文章开始。
- [项目](https://www.xiaojunnan.cn/project)：看看我的实战项目，了解相关介绍、演示与源码。
- [归档](https://www.xiaojunnan.cn/archive)：按年份翻阅文章，回看一路积累的内容。
- [统计](https://www.xiaojunnan.cn/statistics)：看看博客文章与知识文档的数量、字数、代码和图片，以及内容分布。
- [友链](https://www.xiaojunnan.cn/friends)：去朋友们的博客坐坐。

想找某个知识点时，可以使用站内中英文全文搜索，也可以通过文章标签继续阅读相关内容。阅读时支持切换明暗主题；有疑问、补充或不同的想法，欢迎在文章下方留言交流。

## 本地开发

使用 `npm run dev` 启动开发服务，修改文章和组件后会自动更新。

使用 `npm run build` 验证生产构建。构建临时文件写入 `.docusaurus-build`，开发服务继续使用 `.docusaurus`，可以同时运行，避免构建覆盖开发模块而导致热更新报错。生产静态文件仍输出到 `build/`。

## 文章头部字段（Front Matter）

`docs/` 下的文章可以在文件开头用两行 `---` 包住 YAML 元数据。例如：

```yaml
---
slug: /aiagent01
title: 01-AI Agent 开发要学什么？
date: 2002-09-26
summary: summary123
authors: 鲸落
keywords: [AI]
---
```

| 字段 | 用途 |
| --- | --- |
| `slug` | 自定义文章的访问路径。这里的 `/aiagent01` 对应站内地址 `/docs/aiagent01`。 |
| `title` | 文档标题，用于页面标题，也是侧边栏条目的默认名称。 |
| `date` | 记录文章的发布日期，使用 `YYYY-MM-DD` 格式。 |
| `summary` | 文章总结，用几句话概括正文要点。 |
| `authors` | 记录文章署名，例如 `鲸落`。 |
| `keywords` | 写入网页 `<meta name="keywords">` 的关键词列表。 |

文章不再填写 `id` 和 `tags`。文档 ID 根据目录和文件名自动生成（去掉扩展名及数字排序前缀），`sidebars.js` 使用该 ID 引用文章。例如，`docs/series/前端转AI_Agent全栈/01-AIAgent 开发要学什么？.md` 的文档 ID 是 `series/前端转AI_Agent全栈/AIAgent 开发要学什么？`。`slug` 单独控制访问路径。

## 找到我

- [GitHub · xiaojunnanya](https://github.com/xiaojunnanya)
- [掘金](https://juejin.cn/user/3633256370537165)
- [bilibili](https://space.bilibili.com/629793289)
- 邮箱：[2376974436@qq.com](mailto:2376974436@qq.com)
