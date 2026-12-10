# 在国产大模型上运行技能 · Run a skill on a mainland model

> **In English, briefly.** `run-skill.mjs` sends one skill and your task to a mainland model service through its OpenAI-compatible endpoint, with your own key. `providers.json` is generated from the playground's provider list. The table of services and what has been verified is in [docs/zh/models.md](../../docs/zh/models.md). The maintainers have not run this against a live key.

```bash
node integrations/cn-models/run-skill.mjs --list
node integrations/cn-models/run-skill.mjs --provider deepseek --skill cn-weekly-report --input "本周完成了三件事……" --dry-run
PM_LLM_API_KEY=你的密钥 node integrations/cn-models/run-skill.mjs --provider qwen --skill cn-fupan --input "……"
```

- 支持的服务、接口地址、模型 ID 和验证情况：见[国产大模型适配表](../../docs/zh/models.md)。
- 有中文版的技能用中文版，否则用英文原版。
- `--model` 指定其他模型 ID；`--base-url` 指向任何 OpenAI 兼容接口（必须是 https，本机地址可以用 http）。
- 密钥只从环境变量 `PM_LLM_API_KEY` 读取，请求从你的电脑直接发往所选平台，费用由你的账号承担。
- `providers.json` 由 `node scripts/build-cn-model-table.mjs` 根据 `web/providers.js` 生成，不要手改。
- 自检：`node integrations/cn-models/run-skill.mjs --selftest`（不联网）。
