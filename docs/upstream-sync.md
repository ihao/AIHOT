# 9BTC 上游持续合并约定

当前基线为 `origin/main` 的 `ade467cff5cd9b5bf71c60c375e8174d3e85b742`，业务分支为 `feat/9btc-web3`。详见[本次整合记录](research/2026-12-26-upstream-release.md)和[长期决策](9btc-upstream-decisions.md)。上次增量基线为 [`7ea6cb7`](research/2026-12-13-upstream-release.md)。保留两条提交历史，后续继续增量合并。

## 冲突优先级

1. 采集、解析、编辑、发布、归组、日报规则、前端和运维基础架构采用上游优化。
2. 站点已有身份、业务配置和历史数据继续保留；业务配置迁到上游规定的 `site/` 和 `industry/`。
3. 影响模型消耗时优先保留站点保护，再适配上游机制。不能覆盖掉共用金额预留、费用结算、请求次数预算重置边界、供应商额度暂停或未知结果的停发语义。
4. 不开启原本关闭的金额硬限额。生产已知策略为关闭；每日与滚动 24 小时的 9 元默认值仍保留，已有实际设置由数据库保存。估算费用与供应商实际账单分开。

## 配置与扩展位置

| 内容 | 当前位置与约定 |
| --- | --- |
| 9BTC 名称、Web3 文案、08:00 日报 | `site/site.ts` |
| 品牌、既有条款/隐私、更新日志 | `site/brand/`、`site/pages/`、`site/changelog.json` |
| 模型预设 | `site/models.ts`；保留已有模型名，`DEFAULTS` 不增加新的默认模型，环境和后台选择继续生效 |
| 稳定的 Web3 分类、标签和主体 | `industry/taxonomy.ts`；分类 key 不改，预测市场是跨类别标签 |
| 来源和主题 | `industry/sources.json`（109 个来源，摘要和原文链接）、`industry/topics.json`；运行中来源的启停、授权、配置等仍以数据库为准 |
| Web3 评判标准 | `industry/prompts/`；通用模板继续采用上游版本 |
| 按需改用词 | `industry/wording.ts` 当前词表为空；不设置新的默认模型或引入额外自动调用 |
| 导航配置 | `site/site.ts` 的 `NAV.hidden=[]`；保留预测市场筛选与已移除侧栏，默认和非默认配置需浏览器验收 |
| BTC 行情 | `modules/ninebtc-market/`、`site/modules/`；保留首次入库报价，未绑定的历史值不补造 |
| EU 部署 | `deploy/eu.compose.yml`；web 只读 HTTP，不接收后台凭据/数据库卷；保留本机 3109 入口与停止宽限时间 |

框架里需要保留的窄适配：`providers/model-cost.ts` / `provider-capacity.ts` 及 receipts、llm、embeddings 的调用接点；后台费用展示；`operations/recover.ts` 的未知模型回执人工核对；48 小时来源时间处理资格与已有分析恢复；三类报告当期自动排程；迁移执行器调用站点价格归档预处理；BTC 首次入库 hook、公开读取字段和模块 SSR 初始数据；预测市场筛选参数连续性。模块 `articleIngested` 只在首次插入成功的事务内执行；页面通过 HTTP 读取模块数据，不导入后端。

## 消耗和行为边界

- 自动处理依据来源发布时间，默认最近 48 小时；无日期、过期、超出未来时间容差的资料不自动进入付费处理。已公开和已分析的历史记录保持原状态。`AUTOMATIC_CONTENT_MAX_AGE_HOURS=0` 仅用于有意的历史回放，生产默认 48。
- 管理员显式重评使用上游的稳定请求标识。提取与重启、预算等待、人工回执释放后仍保留手工资格；源停用不被手工标志豁免。重新提取本身不会强行生成新的模型调用标识。
- 同一材料版本已有分析时，不因模型或提示词更新重新购买分析。完整处理记录保持不变；中断的发布和归组只复用保存结果。手工资格在分析与回执保存的同一事务内关闭；超过 48 小时的已保存手工结果仅能补完未结束的发布，不能借恢复重新提取或购买分析。旧手工请求已被新请求取代时，在调用前停止；晚到的旧响应保留回执轨迹，不覆盖同一版本的新判断。
- 公开门槛 `SELECTION.publicFloor=10` 和预筛只有 PASS 才继续后续付费处理保留；UNKNOWN/未评分/低分只内部留存，不能因上游增加写作或词表修正步骤而重新购买文案或公开。词表保持为空，启用前须明确其额外请求成本。
- 日报每天北京时间 08:00，周报每周一 10:00，月报每月 1 日 10:30 自动生成；`REPORTS.automaticKinds` 启用三类报告，`catchUpHistory=false` 只生成最新到期一期，不批量回补旧缺期，已有报告不改写。报告汇总读取已处理内容，不重跑历史文章分析。周报/月报的模型汇总受统一费用账本约束。上游允许有效判断窗口没有新大事时生成安静日说明。
- 采用上游编辑与发布链，不再运行旧独立 verification、自动重评分/重写链。旧核验记录、预算和回执保留为历史资料；旧队列调度不再注册。旧 `EDITORIAL_MODE`、`AUTOMATIC_DAILY_TIME`、verification 模型选择等不再控制新引擎。
- 模型结果 unknown（包含网络结果未知）不会被 `ops.recover` 自动放行。核对未计费后才释放金额；核对已计费则保留金额记录。硬金额策略关闭时，HTTP 拒绝重试沿用上游及既有 feature 语义，不等于供应商未计费证明。
- 上游删除旧排行榜/监控功能，相关库表随上游迁移删除。部署前须保留可恢复的数据库备份；Git 不保存运行数据库内容。

## 数据库升级

2026 年 12 月生产基线升级从 85 项到 180 项。旧库的归档前置步骤、校验和回退要求见[发布记录](research/2026-12-13-upstream-release.md)。下文记录早期迁移步骤，继续作为兼容性测试。


已发布迁移不重写。47 项生产迁移文件保留原名，同号但不同名的上游文件独立执行。新增 `0084_articles_manual_processing.sql` 和 `0085_ninebtc_model_price_evidence.sql` 各自只有一条允许在线执行的 DDL，编号高于 `0055`，均经过现有迁移安全检查；不以低编号插入新的多语句迁移。

上游历史迁移 `0051_drop_unused_state.sql` 会删除旧价格元数据，而 9BTC 的金额预占仍需按次单价、核对日期、来源和备注。为保留这批已有的小量活动模型配置，迁移执行器可选加载站点的 `site/migrations.ts`，只在尚未执行的 `0051` 事务内调用价格归档预处理：先执行已通过检查的 `0085` 同一建表语句，再把旧 `service_prices` 元数据复制到 `ninebtc_model_price_evidence`，已有记录不覆盖。随后执行原样的上游 `0051` 并登记其迁移账本；任何一步失败，建表、配置归档、旧列删除及账本一起回滚。之后按正常排序执行 `0085`，建表为空操作，只登记该文件。已执行 `0051` 的数据库不再运行预处理，重跑完整迁移也是空操作。没有站点预处理文件的历史基线夹具和其他站点不受影响。

这是针对旧价格目录的小量配置保全，不是文章数据回填；不扫描、重写文章、分析、回执或历史金额账本，不调用模型。执行仍受迁移执行器的锁等待与语句超时保护，上游 `0051` 不修改，在线安全词汇和检查不关闭。模型价格继续从上游 `service_prices` 读取。运营修改价格时须在同一事务更新价格与 `ninebtc_model_price_evidence`，未重新核对时将 `verified_on` 置空；当前框架没有改价 API。新安装和生产旧基线两种路径均须验证，第二次迁移必须为空操作。

升级演练测试：`tests/ninebtc-upgrade.test.ts` 从生产快照的 47 项迁移安装旧库，加入来源暂停、价格证据、费用 unknown 和 BTC 绑定样本，先模拟 `0051` 失败并检查归档预处理完整回滚，再升级到既有 72 项基线。2026-10-15 新增的 `0085_grouping_decisions_fact_idx.sql` 与旧 `0085_ninebtc_model_price_evidence.sql` 完整文件名不同，独立执行一个并发索引；测试证明 72 → 73、索引有效、原记录和配置未丢失、再次迁移为 0。已发布的 72 项 SQL 原样保留；以后继续按完整文件名新增，不改编号或旧文件。测试使用独立数据库，不连接生产库。`tests/ninebtc-site.standalone.test.ts` 检查站点新增 DDL 符合现有在线迁移规则。

## 下一次同步

```bash
git fetch origin
git switch feat/9btc-web3
git status --short                       # 先提交需保留的本地工作
git merge --no-ff origin/main            # 保留双父历史，不 squash、不 reset 生产分支
# 按上面的优先级逐项解决冲突
npm ci
npm run typecheck
npm run build -w @aihot/web
DATABASE_URL=postgres://127.0.0.1:5432/ninebtc_test npm test
node --test apps/web/tests/*.test.ts
node scripts/smoke.ts --base http://localhost:3000
git merge-base --is-ancestor origin/main HEAD
git push origin feat/9btc-web3
```

本次将完整树先按上游重构，只用于跨 4.0 大版本迁移。未来更新使用正常增量 merge，不重复整树替换。模型/采集测试只允许本地假服务；可预加载 `scripts/test-local-only.ts` 阻止外部连接，生产凭据目录不得用于测试。数据库测试名须以 `_test` 或 `_ci` 结尾，测试账号需要建库权限。数据库必须为 PostgreSQL 17。

2026 年 10 月首次迁移的工作范围只包括提交和推送分支。发布时另行做数据库备份、迁移与生产公开状态验收；自动测试、模型费用估算或容器启动不代表真实账单下降或生产上线完成。
