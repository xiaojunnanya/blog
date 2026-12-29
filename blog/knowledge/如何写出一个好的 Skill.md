---
slug: /how-to-write-skill
title: 如何写出一个好的 Skill
date: 2026-12-28
summary: 
authors: jl
keywords: [ai, skill]
---

- https://docs.trae.ai/ide/best-practice-for-how-to-write-a-good-skill?_lang=zh
- https://claude.com/docs/skills/how-to
- https://skillpay.alipay.com/blog/how-to-build-a-good-skill
- https://github.com/binghuis/claude-plugins/blob/main/meta/skills/skill-gen/SKILL.md
- https://www.cnblogs.com/syw20170419/p/20626040
- https://platform.claude.com/docs/zh-CN/agents-and-tools/agent-skills/best-practices
- https://x.com/shao__meng/status/2043311350374338897
- https://x.com/boniusex/status/2042256889329934628
- https://github.com/openai/codex/blob/main/codex-rs/skills/src/assets/samples/skill-creator/SKILL.md?plain=1
- https://learn.chatgpt.com/docs/build-skills?translationFallback=zh-Hans-CN&utm_source=openai
- https://developers.openai.com/zh-Hans/plugins/build/skills?utm_source=openai


-------

相关观点：
1. 判断是否完整，可以用一个更严格的问题：把这个 Skill 交给一个没参与过讨论的模型，它能否知道何时使用、依据什么做决定、哪里必须停下，以及拿什么证明任务完成？ 如果仍然需要作者在旁边补充关键说明，Skill 就还缺东西。
2. Anthropic 的最佳实践建议先观察模型在没有 Skill 时的表现，找到具体差距，再写最少的指令去弥补。OpenAI 的 skill-creator 也强调，保留能改变模型决策、改善工作的非显然信息。（比如，一个发布说明 Skill 的价值可能来自三件事：团队特有的分类规则、判断用户影响的方法、追溯来源的要求。这些才值得重点写。如果正文大部分是在重复“阅读材料、认真分析、生成结果”，我会怀疑它到底增加了什么能力。所以，完整性应围绕真实能力缺口衡量。 某个 Skill 需要大量边界示例，另一个可能只需要一份字段定义和一个可靠脚本。）
3. 逐行自检："删掉这段，AI 行为会变吗？"不变即砍。
4. 