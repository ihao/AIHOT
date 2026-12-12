# 9BTC 2026 年 12 月源站同步与生产升级

## 合并依据

| 位置 | 版本 | 核对结果 |
| --- | --- | --- |
| 合并前 EU 生产 | `7a03ab1` | API、Web、worker 三个容器的镜像标签与修订一致 |
| 业务分支 | `feat/9btc-web3` · `8cf94df` | 比生产多一笔验收文档，业务代码相同 |
| 分叉点 | `cd424b0` | 此后业务侧 155 笔独有提交，上游 333 笔独有提交 |
| 源站与镜像仓库 | `KKKKhazix/AIHOT`、`ihao/AIHOT` · `main` · `7ea6cb7` | 两个远程主分支一致，已将本地 main 快进到此处 |

上游改动 658 个文件，新增 62,971 行，删除 18,006 行。采用保留双父关系的 Git 合并。没有覆盖本地独立信源研究材料。

## 变更取舍

| 范围 | 采用上游 | 9BTC 保留或调整 |
| --- | --- | --- |
| 运行与后台 | 请求超时、缓存失效、内容治理、访问控制修复、密码登录 | 恢复上游撤下前的管理页面和 API，保留费用分析。Web 只经 HTTP 访问 API，无数据库、模型凭据、数据卷。worker 收尾宽限 515 秒 |
| 采集与编辑 | 详情补抓、来源识别、队列优先级、可合并的结构化与摘要、恢复机制 | 不覆盖生产信源、授权和开关。自动处理时限 48 小时，同版本复用已保存结果。预筛 PASS 后独立评分两次，公开最低 10，精选门槛 60/65/76，深入理解门槛大于 50 |
| 聚类与分发 | 事件身份比对、压缩向量、灰区归组、独立新增价值判断、媒体撤回、搜索和报告修复 | 按 Web3 主体词表匹配，资产代码不自动认作主体。撤回或失败的判断不得通过归组重新公开。保留日周月报的最新到期一期策略 |
| 模型与预算 | 请求并发管理、回执状态、故障恢复、模型路由 | 保留金额预留、缓存计价、次数与金额预算。未知模型计费不得自动释放或重发。未启用备用模型、独立转发比较、反馈判断或英文生成。归组请求结构发生变化，未据此估算节省 |
| 前台与机器接口 | 列表交互、导航、阅读页、缓存、结构化数据和公共接口更新 | 保留品牌、七类稳定键、九个主题、预测市场筛选、BTC/USD 与入库报价绑定，未补写缺失历史价格 |
| 数据与迁移 | 新增 95 项上游 SQL，保留原始编号和执行顺序 | 已部署迁移逐字保留，继续校验部署基线和合并基线。关闭旧回执和原始信号压缩，运行计数与派生缓存按期清理 |

### 冲突逐项归属

- 前台与 BTC 模块（保留定制并接入新路由、缓存和样式），共 13 项。`apps/web/app/features/feed/FeedItem.tsx`、`apps/web/app/features/feed/Filters.tsx`、`apps/web/app/features/feed/ReadingGroup.tsx`、`apps/web/app/features/feed/Timeline.tsx`、`apps/web/app/features/search/SearchOverlay.tsx`、`apps/web/app/lib/seo.ts`、`apps/web/app/root.tsx`、`apps/web/app/routes/admin/models.tsx`、`apps/web/app/routes/all.tsx`、`apps/web/app/routes/home.tsx`、`apps/web/app/routes/item.tsx`、`apps/web/app/routes/story.tsx`、`apps/web/tests/navigation-performance.test.ts`。
- 文档与行业身份（沿用本站规则），共 7 项。`docs/deploy.md`、`docs/selection.md`、`industry/prompts/prefilter.md`、`industry/prompts/structure.md`、`industry/taxonomy.ts`、`industry/topics.json`、`site/site.ts`。
- 管理后台、计费、采集与队列（保留收费和恢复约束），共 8 项。`packages/backend/src/admin/models.ts`、`packages/backend/src/config.ts`、`packages/backend/src/jobs/content.ts`、`packages/backend/src/operations/feedback.ts`、`packages/backend/src/operations/recover.ts`、`packages/backend/src/providers/embeddings.ts`、`packages/backend/src/providers/llm.ts`、`packages/backend/src/providers/receipts.ts`。
- 编辑、归组、发布与接口契约（合入新引擎并保留本站准入和行情），共 10 项。`packages/backend/src/editorial/analyze.ts`、`packages/backend/src/events/cards.ts`、`packages/backend/src/events/group.ts`、`packages/backend/src/publication/groups.ts`、`packages/backend/src/publication/items.ts`、`packages/backend/src/publication/publish.ts`、`packages/backend/src/publication/rules.ts`、`packages/backend/src/publication/stories.ts`、`packages/contracts/src/site.ts`、`packages/contracts/src/taxonomy.ts`。
- 迁移校验（继续同时校验部署基线和 PR 基线），共 1 项。`scripts/check-migrations.ts`。
- 测试（吸收上游归并后的测试，换用本站行业数据并补充保护用例），共 22 项。`tests/analyze-consistency.test.ts`、`tests/analyze-missing-evidence.test.ts`、`tests/analyze-shutdown.test.ts`、`tests/analyze.test.ts`、`tests/architecture.test.ts`、`tests/category-corrections.test.ts`、`tests/collection-body-preservation.test.ts`、`tests/content-publication.test.ts`、`tests/discovery-scope.test.ts`、`tests/feedback.test.ts`、`tests/grouping-reliability.test.ts`、`tests/news-value.test.ts`、`tests/page-metadata.standalone.test.ts`、`tests/provenance.test.ts`、`tests/publication.test.ts`、`tests/related-evidence.test.ts`、`tests/topic-cache-deadline.test.ts`、`tests/topics-withdrawal.test.ts`、`tests/topics.test.ts`、`tests/translate-shutdown.test.ts`、`tests/translate.test.ts`、`tests/x-original-posts.test.ts`。

## 备份和迁移

先用 PG 17 在无外网容器恢复生产快照。执行[归档脚本](../../deploy/preserve-20261213.sql)，为即将移除的 13 个字段按原键保留值和类型。归档独立于应用搜索路径，撤销 PUBLIC 权限。随后按上游顺序执行 95 个 SQL，第二次执行零新增。原 58 张业务表逐表核对原字段的行数及排序散列，退役列回连归档一起核对，另外独立比较公开、精选等集合的身份。演练得到 62 张表，原有字段和成员差异均为零。

生产切换使用独立候选库，停止写入后保留旧库和完整备份，复核通过后才切换镜像与数据库。回退须使用匹配的旧库，若已恢复写入，先保全新增数据并制定增量恢复方案。禁止直接将旧程序连接到已经删列的新库。备份、凭据和散列明细保存在受限运维目录，仓库仅记录非敏感验收结论。
