## 个人博客

基于 Docusaurus 3.10.2、React 18 和 TypeScript 5。

已启用官方 Faster 的 Rspack、持久缓存和压缩优化；JavaScript 继续通过 Babel 编译，以应用项目的 Emotion 配置。

### 本地开发

使用 Node.js 24（最低要求 Node.js 20）。项目提供 `.nvmrc`，可使用 `nvm use` 切换版本。

```sh
npm ci
npm start
```

### 构建与检查

```sh
npm run typecheck
npm run build
npm run serve
```

生产部署使用 `build/` 目录。部署环境同样需要 Node.js 20 或以上版本，并使用 `npm ci` 按锁文件安装依赖。

按扩展名识别文章格式：`.md` 使用 CommonMark，`.mdx` 使用 MDX 3。需要导入 React 组件或使用 JSX 时，请使用 `.mdx` 文件。正文中的代码示例应放在行内代码或代码块里。
