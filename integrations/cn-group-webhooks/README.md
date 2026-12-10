# 群机器人推送：飞书 · 钉钉 · 企业微信

> **In English, briefly.** `push.mjs` posts one skill card into a Feishu, DingTalk or WeCom group through the group's own custom robot webhook. No server and no app registration. It complements [`integrations/chat-bots`](../chat-bots/README.md), which answers messages and needs a server. The maintainers have not run it against a live group: start with `--dry-run`.

在群里加一个“自定义机器人”，就能把技能卡片推到群里：每天一个应季技能，或者有人问“周报怎么写”时推一张对应的卡片。不需要服务器，不需要申请应用。

想让机器人在群里**回答问题**（需要服务器和模型密钥），用 [`integrations/chat-bots`](../chat-bots/README.md)。这里只做推送。

## 三步

1. 在群设置里添加自定义机器人，复制它的 Webhook 地址。安全设置建议选“签名校验”（飞书）或“加签”（钉钉），并记下密钥。
2. 把地址和密钥放进环境变量（不要写在命令行里，免得留在历史记录中）：

   ```bash
   export FEISHU_WEBHOOK='https://open.feishu.cn/open-apis/bot/v2/hook/……'
   export FEISHU_SECRET='……'          # 开了签名校验才需要
   export DINGTALK_WEBHOOK='https://oapi.dingtalk.com/robot/send?access_token=……'
   export DINGTALK_SECRET='……'        # 选了加签才需要
   export WECOM_WEBHOOK='https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=……'
   ```

3. 先看会发什么，再真正发送：

   ```bash
   node integrations/cn-group-webhooks/push.mjs --to feishu --skill cn-weekly-report --dry-run
   node integrations/cn-group-webhooks/push.mjs --to feishu --skill cn-weekly-report
   ```

## 三种选技能的方式

| 参数 | 作用 |
|---|---|
| `--skill <技能名>` | 推送指定的技能 |
| `--find "帮我写周报"` | 按一句话找到最匹配的技能再推送（离线匹配，不联网） |
| `--season` | 从[这个时节用什么](https://mohitagw15856.github.io/pm-claude-skills/cn-now.html)里按当天日期轮换一个 |

想每天自动推一次，可以用自己电脑或服务器上的定时任务（cron、Windows 任务计划程序）运行带 `--season` 的命令。本项目没有为此设置任何自动任务。

## 各平台发出的消息

| 平台 | 消息类型 | 签名方式 |
|---|---|---|
| 飞书 / Lark | 交互卡片，带“打开技能说明”按钮 | 请求体里带 `timestamp` 和 `sign` |
| 钉钉 | ActionCard，带一个按钮 | 地址后面加 `timestamp` 和 `sign` 参数 |
| 企业微信 | Markdown | 无（地址里的 key 就是凭证） |

卡片里的链接指向 Gitee 镜像上的技能说明，国内可以直接打开。

## 安全方面

- 只接受三家平台自己的机器人地址（`open.feishu.cn`、`open.larksuite.com`、`oapi.dingtalk.com`、`qyapi.weixin.qq.com`），而且必须是 https。其他地址一律拒绝。
- 技能的标题和简介在放进卡片之前会去掉 Markdown 符号和 `@`，不会在群里触发 @所有人，也不会带出别的链接。
- `--dry-run` 打印的内容里，签名会被遮住。
- Webhook 地址等同于密码，泄露后别人可以往你的群里发消息。不要提交到仓库里。

## 如实说明

- 消息格式和签名算法是按三家平台的公开文档写的，**维护者没有在真实的群里发送过**。第一次请先用 `--dry-run`，再在测试群里试。
- 各平台对机器人的发送频率和关键词有限制，以平台文档为准。
- 自检：`node integrations/cn-group-webhooks/push.mjs --selftest`（不联网）。
