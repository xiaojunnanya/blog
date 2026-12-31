---
slug: /tool/markdown
title: markdown语法纪录
date: 2002-09-26
summary: 一页很短的备忘：标题、加粗、列表、引用、代码、链接和图片在 Markdown 里怎么写。
authors: 鲸落
keywords: [tool, markdown]
---

[Markdown 官方教程](https://markdown.com.cn/) 
## 基本语法

### 标题

标题就不展示了

```markdown
# H1
## H2
### H3
```



### 粗体

**text**     `**text**`



### 有序列表

1. First item
2. Second item
3. Third item

```markdown
1. First item
2. Second item
3. Third item
```



### 无序列表

- First item
- Second item
- Third item

```markdown
- First item
- Second item
- Third item
```



### 引用块

> blockquote
>
> blockquote

```markdown
> blockquote
> blockquote
```



### 代码

`c`  ' `` '



### 代码块

````js
```js

```
````



### 分割线

---

`---`



### 链接

[Markdown 官方教程](https://markdown.com.cn/)    `[Markdown 官方教程](https://markdown.com.cn/)`



### 图片

![这里就不展示图片了](http://www.xiaojunnan.cn)

`![logo](http://www.xiaojunnan.cn/img/logo.webp)`



### 删除线

~~The world is flat.~~   `~~The world is flat.~~ `



## 拓展语法

### 表格

|  Syntax   | Description |
| :-------: | :---------: |
|  Header   |    Title    |
| Paragraph |    Text     |

```markdown
| Syntax      | Description |
| ----------- | ----------- |
| Header      | Title       |
| Paragraph   | Text        |
```



### 任务列表

- [x] Write the press release
- [ ] Update the website
- [ ] Contact the media

```markdown
- [x] Write the press release
- [ ] Update the website
- [ ] Contact the media
```



### 表情

:blush:     其他表情参照这个地址：[github markdown emoji](https://gist.github.com/rxaviers/7360908)



## 其他

### GitHub 仓库卡片

在 `.md` 或 `.mdx` 文章中，将下面的组件独占一行即可，前后无需额外空行，也无需 import：

```mdx
<GitHub repo="xiaojunnanya/blog" />
```

<GitHub repo="xiaojunnanya/blog" />

将 `repo` 替换为 `用户名/仓库名` 即可。卡片会显示头像、简介、Star 和 Fork 数，点击可打开仓库。构建时会保存一份数据快照；打开页面后再从 GitHub 获取最新数据，成功时更新展示，失败时使用构建快照。构建和浏览器均未获取到数据时显示 `-`，仍可点击卡片访问仓库。

也可以只填写 GitHub 链接 `href`，组件会自动提取仓库名。链接可直接指向仓库中的目录或文件：

```mdx
<GitHub
  href="https://github.com/liuxzzz/skills/tree/main/skills/oss-issue-to-pr"
  personalDescription="学习从 issue 开始完成一次开源贡献的流程。"
/>
```

实际效果：
<GitHub href="https://github.com/liuxzzz/skills/tree/main/skills/oss-issue-to-pr" personalDescription="学习从 issue 开始完成一次开源贡献的流程。" />
卡片会额外展示目标路径 `tree/main/skills/oss-issue-to-pr`，点击直接打开 `href`。目标路径保留链接中的分支、标签或 commit 部分，因此也支持其他分支及名称中包含 `/` 的分支。头像、仓库名、简介及 Star、Fork 的展示保持原样。`repo` 和 `href` 同时填写时，优先使用 `repo` 获取仓库信息，使用 `href` 跳转。不填写 `href` 时保持原有行为。

可选的 `personalDescription` 用于填写你自己的理解或备注，会以“个人描述”单独显示，仓库原有简介继续保留。即使仓库信息加载失败，个人描述仍会展示；不填写或只填写空白时不显示这一行。

### 提示

:::success 成功
:::

:::info 补充
:::

:::note 备注
:::

:::caution 警告
:::

:::danger 危险
:::

```markdown
成功、补充等字可以修改

:::success 成功
:::

:::info 补充
:::

:::note 备注
:::

:::caution 警告
:::

:::danger 危险
:::
```
