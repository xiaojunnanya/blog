---
id: windowcmd
slug: /tool/windowcmd
title: window cmd命令大全
date: 2002-09-26
summary: 几条常用命令的备忘，比如查看和删除全局包、清缓存，以及本机相关的几条。
authors: 鲸落
tags: [tool, cmd]
keywords: [tool, cmd]
---

## npm相关

- 查看全局安装的包：`npm ls -g` （`npm ls`也可以用来查看包的依赖）
- 删除全局的包：`npm uninstall xxx -g`
- 清除缓存：`npm cache clean --force`



## 本机相关

- 新建文件夹：`mkdir 名字`   /  `md 名字`
- 新建文件：`touch 名字`（window需要安装touch：`npm install touch-cli -g`）
- 目录跳转：`cd 相对路径`
- 返回上一层：`cd ..`
- 查看目录文件：`dir`
- 删除文件：`del 名字`
- 删除文件夹：`rd 名字`
- 跳转到硬盘的根目录：`cd \`
- 跳转到其他硬盘：`d:`
- 清除屏幕：`cls`
- 查看本机IP：`ipconfig`