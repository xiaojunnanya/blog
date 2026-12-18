---
slug: /ai_develop
title: AI 开发流程汇总
date: 2026-12-02
summary: 帮 AI 看懂已有项目，这篇记了两样东西。CodeGraph 用来理清代码结构和调用关系。OpenSpec 则是让它按步骤去探索、提方案、再改代码，后面把常见用法记了一遍。
authors: jl
tags: [知识点, js ]
keywords: [知识点, js ]
---



## CodeGraph

### 作用

帮助 AI 快速理解一个已有项目的代码结构，以及代码之间的关联关系。



### 如何使用

1. 本地按照：`npm i -g @colbymchenry/codegraph`
2. 初始化一下：`codegraph install`, 选择你自己的开发工具
3. `cd your-project`
4. `codegraph init`
5. 和你的 codex 对话：`使用 CodeGraph 分析当前项目`



## OpenSpec

### 使用

1. 安装：`npm install -g @fission-ai/openspec@latest`
2. 检查版本：`openspec --version`
3. `cd your-project`
4. `openspec init`



### 常见Skill

#### 汇总

| Skill                      | 核心作用         | 什么时候使用（作用）                                      |
| -------------------------- | ---------------- | --------------------------------------------------------- |
| `$openspec`                | 总入口、智能路由 | 不确定应该使用哪个 Skill 时使用                           |
| `$openspec-explore`        | 探索需求         | 当需求还不明确，或者只有一个初步想法时使用，可以进行讨论  |
| `$openspec-propose`        | 创建完整变更方案 | 拿到明确的 PRD，需要开始正常开发时使用                    |
| `$openspec-apply-change`   | 执行开发任务     | 当方案审核通过，需要开始写代码时使用，按照 tasks 编写代码 |
| `$openspec-update-change`  | 修改变更方案     | 需求或技术方案发生变化                                    |
| `$openspec-sync-specs`     | 同步正式规格     | 将变更中的规格更新到主规格                                |
| `$openspec-archive-change` | 归档变更         | 功能开发完成，准备结束变更                                |



####  openspec

**定位：总入口、智能路由。**

不确定应该使用哪个 Skill 时使用。

它会根据当前需求判断应该进行需求探索、方案创建、开发实施还是变更更新，并交给对应 Skill 处理。



#### openspec-explore

**定位：需求探索。**

当需求还不明确，或者只有一个初步想法时使用。

主要工作：

- 梳理需求背景和目标。
- 分析不同实现思路。
- 识别潜在问题和边界条件。
- 帮助明确最终需求。

它主要用于正式创建 Change 之前的探索，不直接进入代码开发。



#### openspec-propose

**定位：需求方案设计。**

拿到明确的 PRD，需要开始正常开发时使用。

它会创建一个 Change，并生成对应的规划产物：

- `proposal.md`：需求背景、目标和变更内容。
- `design.md`：技术设计方案。
- `specs/`：功能规格说明。
- `tasks.md`：开发任务拆分。

简单来说，就是把 PRD 转化为 AI 可以理解和执行的开发计划。



#### openspec-apply-change

**定位：执行开发。**

当方案审核通过，需要开始写代码时使用。

主要工作：

- 读取 Change 中的开发任务。
- 按照 tasks.md 逐项实现。
- 修改项目代码。
- 更新任务完成状态。

它才是真正进入代码开发的 Skill。



#### openspec-update-change

**定位：更新已有需求方案。**

当开发过程中需求发生变化，需要调整原有方案时使用。

主要工作：

- 修改 proposal。
- 调整 design。
- 更新 specs。
- 重新拆分 tasks。

适用于需求变更，而不是每次正常开发都需要调用。



#### openspec-sync-specs

**定位：同步正式规格。**

将当前 Change 中的增量 Spec 合并到项目正式的 `openspec/specs/` 中。

通常不需要单独调用，归档时可以处理这一步。



#### openspec-archive-change

**定位：完成需求归档。**

当开发完成、测试验收通过后使用。

主要工作：

- 检查 Change 的完成情况。
- 将增量 Spec 同步到正式 Spec。
- 将当前 Change 移动到 archive 目录。
- 保留本次需求的开发记录。



### 使用流程

OpenSpec 日常开发主要分为两种场景：

- **场景一：需求明确，中途没有发生需求变更。**
- **场景二：开发过程中，产品临时调整或增加需求。**



#### 中途不修改需求

**第一步：生成开发方案**

调用 `$openspec-propose`，将 PRD 提供给 AI。

让 AI 理解需求，分析现有项目，并生成：

- proposal.md
- design.md
- specs/
- tasks.md



**第二步：审核开发方案**

人工检查：

- **proposal.md**

  先确认需求理解正确，没有偏离 PRD。

- **design.md**

  再确认技术方案合理，能够在现有项目中落地。

- **specs/**

  检查功能细节、业务规则和异常场景。

- **tasks.md**

  最后检查任务拆分是否完整、合理、可执行。

确认方案没有问题后，进入开发阶段。



**第三步：执行开发**

调用 `$openspec-apply-change`。

AI 按照 tasks.md 中的任务逐项实现，完成代码开发，并更新任务状态。



**第四步：测试验收**

人工进行功能测试，检查实现结果是否符合 PRD。

如果发现实现问题，继续修复，不需要重新创建 Change。

> 如果是代码 bug，样式逻辑等问题，直接 ai 修复即可，如果是发现proposal 的原需求不对，可以调用`$openspec-update-change` 修改



**第五步：完成归档**

调用 `$openspec-archive-change`。

将本次 Change 中的 Spec 同步到正式 Spec，并归档本次开发记录。

流程总结：`PRD → Propose → 方案审核 → Apply → 测试验收 → Archive`



#### 中途修改了需求

执行完上述第二步之后，需要改需求，调用`$openspec-update-change`

> $openspec-update-change
>
> 产品新增需求：
>
> 1. 支持导出当前用户的快捷键配置为 JSON 文件。
> 2. 支持导入 JSON 文件，覆盖当前用户的快捷键配置。
> 3. 导入时校验文件格式和配置合法性。
> 4. 导入失败时提示具体原因，且不影响现有配置。
>
> 请结合原有方案分析并更新 Change，保留已有需求和已完成任务。



然后继续开发



## Codex 计划模式

Codex Plan Mode（计划模式）是一种在正式执行开发任务之前，先进行分析和制定实施计划的工作模式。

普通模式下，Codex 接收到需求后，可以直接开始修改代码。

计划模式下，Codex 会先理解需求、分析项目代码、梳理实现思路，并生成一份实施计划，等待你确认。

**简单来说：计划模式就是让 AI 先想清楚怎么做，再开始动手写代码。**



## 对比

| 对比     | OpenSpec                       | Plan Mode          |
| -------- | ------------------------------ | ------------------ |
| 核心定位 | 规范驱动开发                   | 开发前分析规划     |
| 主要产物 | proposal、design、specs、tasks | 实施计划           |
| 需求管理 | 是                             | 否                 |
| 技术方案 | 可以生成和维护                 | 可以分析和制定     |
| 代码开发 | 通过 Apply 执行                | 确认计划后可以执行 |

**对于日常开发，已经使用 OpenSpec Propose 生成完整技术方案时，通常不需要再额外开启 Plan Mode 重复规划。**





## 补充

上述两种方法，都可以配合CodeGraph 让 ai 先了解项目，再补充需求

> $openspec-propose 使用 CodeGraph 先了解当前项目的视频编辑器快捷键功能，新增需求：支持用户自定义快捷键

> 计划模式下：使用 CodeGraph 先了解当前项目的视频编辑器快捷键功能，新增需求：支持用户自定义快捷键
