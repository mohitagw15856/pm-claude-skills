# 企业微信侧边栏：技能查找

> **In English, briefly.** `web/wecom-sidebar.html` is a narrow skill finder meant for the WeCom chat sidebar. It searches a small Chinese catalogue in the page and copies a prompt; it reads no chat content and calls no WeCom API. The maintainers have not installed it in a live WeCom organisation: the steps below follow WeCom's admin console as publicly documented and may have changed.

在企业微信的聊天窗口右侧放一个小工具：输入要做的事（周报、催款、会议纪要），找到对应的技能，一键复制提示语，发给公司正在用的 AI 助手。

页面地址：

```
https://mohitagw15856.github.io/pm-claude-skills/wecom-sidebar.html
```

## 它做什么，不做什么

- 只在页面里查找和复制。不读取聊天内容，不调用企业微信接口，不需要登录。
- 输入的文字不会发到任何地方。
- 目录是 `web/cn-lite.json`，包含所有有中文说明的技能。

## 配置步骤（管理员）

下面的菜单名称以企业微信管理后台的实际页面为准，我们没有在真实的企业里装过。

1. 在管理后台新建一个自建应用，可见范围选需要使用的部门。
2. 在应用的“配置到聊天工具栏”里添加一个页面，名称填“技能查找”，地址填上面的页面地址。
3. 企业微信通常要求页面域名是“可信域名”并完成归属验证。GitHub Pages 的域名你无法验证，所以多数企业需要把 `web/` 目录部署到自己的域名下（见 [site-mirror.md](site-mirror.md)），再填自己的地址。
4. 保存后，在客户或内部聊天窗口的侧边栏里打开。

## 不想配置应用

把页面地址发到工作群里，或者设为工作台里的一个网页应用，也可以直接用。页面宽度按 360 到 420 像素设计，在手机上也能看。
