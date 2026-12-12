# 9BTC 2026 年 12 月源站同步与生产升级

## 合并依据

| 位置 | 版本 | 核对结果 |
| --- | --- | --- |
| 合并前 EU 生产 | `7a03ab1` | API、Web、worker 三个容器的镜像标签与修订一致 |
| 业务分支 | `feat/9btc-web3` · `8cf94df` | 比生产多一笔验收文档，业务代码相同 |
| 分叉点 | `cd424b0` | 此后业务侧 155 笔独有提交，上游 333 笔独有提交 |
| 源站与镜像仓库 | `KKKKhazix/AIHOT`、`ihao/AIHOT` · `main` · `7ea6cb7` | 两个远程主分支一致，已将本地 main 快进到此处 |

[从分叉点看上游更新](https://github.com/KKKKhazix/AIHOT/compare/cd424b0...7ea6cb7)涉及 658 个文件，新增 62,971 行，删除 18,006 行。含新增文件 214 个、修改 383 个、删除 58 个、重命名 3 个。主要集中在 Web（162）、后端（146）、迁移（95）和测试（170）。

[业务分支实际合入的差异](https://github.com/ihao/AIHOT/compare/8cf94df...8ffeced)涉及 668 个文件，新增 63,443 行，删除 14,392 行。保留双父提交历史，保留原分支的 155 笔独有提交。合并前后的条款、隐私正文、主题清单、模块安装清单保持一致。没有覆盖本地独立信源研究材料。

需要单独说明两次源站调整。上游 [721fba8](https://github.com/KKKKhazix/AIHOT/commit/721fba810136a0349bbdfbfb469ee383ad640697) 撤下网页管理后台，[bac8245](https://github.com/KKKKhazix/AIHOT/commit/bac8245904511bc9f4f76d63d18a5e091f971a2f) 合并 Web 与 API。9BTC 的运营和权限边界依赖原来的管理入口与进程拆分，这两处继续使用本站实现。历史飞书登录未在生产启用，本轮随源站移除，后台保留原密码登录。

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

## 验证范围

合并提交 `8ffeced` 为候选镜像的应用版本。提交 `331a3f7` 只调整测试环境，将归组恢复测试使用的默认不限时改为本站的 48 小时，覆盖过期新闻、仍在时限内的新闻、已失败任务和低优先级历史归档。两份提交的应用代码、容器配置和迁移相同。

| 验证 | 结果 |
| --- | --- |
| 本地静态与构建 | 类型检查、迁移历史及在线安全检查、Web 构建和 Git 差异格式检查通过。测试容器和生产镜像均通过锁文件执行独立安装 |
| 本机网页 | 共 131 项，125 通过、6 跳过、0 失败。跳过项包括未启用模块、封面和英文功能 |
| 隔离后端与模块 | Node 24.22.2、PostgreSQL 17、四文件并发、无外网。末次全量 1,619 项，1,580 通过、38 跳过、1 项性能断言超时。普通用户补跑备份 15/15 通过，覆盖 root 跳过的目录权限场景。其余 37 项因英文版关闭而跳过 |
| 性能 | 单独运行未改计时逻辑的 worker 性能测试 28/28 通过。万条 256 维 INT8 事件召回在并发套件中有两次超时，分别为 P50 51.72 ms 和 P95 100.37 ms。仅在临时副本增加计时输出，连续五轮 P50 21.55–32.81 ms、P95 24.52–69.51 ms，均满足原始 40/100 ms 门槛。该结果不代表高并发达标 |
| 后台与核心页面 | 正式镜像连接隔离升级副本，使用临时密码验证未登录 401、登录跳转及会话、信源、模型、运行页面和 API。两套 BTC 行情接口均有报价，预测市场筛选有数据。测试使用本机模拟服务，不主动发起真实付费请求 |

GitHub 工作流仅在主分支推送、PR 或手动触发。此次业务分支验证依据本地与 EU 隔离运行记录。

## 生产验收

北京时间 2026 年 12 月 13 日，02:44:22 停止接收新任务，02:44:23 暂停 API，02:45:54 通过原站只读健康检查。02:50:23 开始换库和应用切换，02:50:59 新 worker 启动，02:51:09 发布脚本完成。时间来自服务器阶段记录，未逐秒测量公网可用性。

| 核对项目 | 结果 |
| --- | --- |
| 版本 | 服务镜像 `ninebtc-upstream:8ffeced`，`sha256:62cb368d86f30072da0df9342436f03b62bdf2c515a56aaf3b81e2c6701ddc93`。Web、API 和 worker 的镜像 ID 与修订相同，均运行中，验收时重启次数均为 0 |
| 数据库 | 85 → 180，第二次执行无新增。原有 58 张业务表的旧数据全部一致，新增 4 张，另外保留 10 张归档表 |
| 迁移前后逐项核对 | 14,907 篇文章、15,188 条分析、88,273 条请求尝试、80 期报告、19,868 条行情。原先有首次报价绑定的 12,237 篇文章保留原绑定 |
| 按持久化状态核对 | 发布记录 13,917 条，公开标记 9,631、满足列表条件 9,630、公开且已到发布时间的精选 878、已入席精选 716。共 7 个集合，身份和原始字段摘要全部一致 |
| 配置与计费 | 未运行种子脚本。信源 110 个，启用 80 个，站内全文和再分发全文均为 0。金额硬限额保持关闭，日值与滚动值均保留 9 元。历史计费未确认回执 21 笔，复查时共 21 笔，本轮新增未确认尝试 0 笔 |
| 访问 | 服务器本机、服务器访问公网域名、本机独立访问公网各 30 项检查通过，覆盖页面、API、RSS、站点地图、MCP 握手等。官方 SDK 的完整 MCP 检查通过，包含日、周、月报与事件读取 |
| 任务 | 截至 02:55:12，worker 心跳距采样 4 秒，正常调度已成功 10 次。切换后 02:55 自动采集 1 条 BTC 行情，两套公开接口与首页一致。另有 11 个信源抓取任务完成 |
| 备份 | 最终数据库备份已实际恢复并核对，数据卷另行完整打包，二者均通过 SHA-256 检查。原库 `ninebtc_before_dec13` 默认只读，旧镜像和部署目录保留，定时备份已恢复 active |

[验收数据](2026-12-13-upstream-release/verification.json) · [演练核对](2026-12-13-upstream-release/rehearsal-conservation.json) · [生产核对](2026-12-13-upstream-release/production-conservation.json)

### 恢复调度后发生的变化

逐个信源比较了 ID、名称、启停、类型、分级、参与方式、用途、配置和全文授权，差异为零。21 笔未知回执的 ID 集合也保持一致。新版 `sources.adapt-intervals` 根据近期产出自动调整了 42 个信源的采集间隔。这是恢复调度后发生的变化。

| 原间隔 → 新间隔 | 信源数 | 范围 |
| --- | ---: | --- |
| 60 → 10 分钟 | 28 | T1 编辑源，包括 15 个 RSS、13 个网页列表 |
| 60 → 1,440 分钟 | 10 | 连续 30 天无新增的存量源，包含 9 个 T1 和 1 个 T1_5 |
| 60 → 180 分钟 | 1 | T1_5 的低活跃 RSS |
| 34 → 35、48 → 49、59 → 60 分钟 | 3 | 各 1 个 T2 RSS |

更频繁的轮询会增加部分源站请求，后续可结合来源可用性及实际新稿量复核。上线观察期不用于外推月度花费。采集、计费和权限规则见[长期整合决策](../9btc-upstream-decisions.md)。

### 公网与运行观察

- 使用独立 Chromium 临时资料检查线上[桌面首页](2026-12-13-upstream-release/production-desktop.png)和[手机宽度筛选页](2026-12-13-upstream-release/production-phone.png)，两种视口分别为 1440×900 与 390×844。实际点击预测市场筛选和对应文章，确认首次入库行情、登录输入框及页面宽度。未用生产口令登录，未覆盖实体手机或微信内置浏览器。
- Web 刚启动时记录 7 次健康探测失败和 2 次页面数据请求失败，均在北京时间 02:50:35 至 02:50:41，随后健康检查、行情与安全主题页面及 API 均恢复 200。站点地图首轮响应 3.104 秒且返回 200，复测 0.233 秒。切换前旧版有一次图片代理 502，新版同流程未复现。
- 观察期内尚无新文章入库，也没有新增模型请求。新稿首次报价绑定、双评分和费用控制已通过隔离测试，本轮没有生产新稿的端到端计费样本。没有手动补抓、重算或重发未知回执。
- 已停止并回收本次两个无外网的测试数据库容器和各自的匿名卷，删除测试镜像及两个临时数据库连接文件。原站应用镜像 `ninebtc-upstream:7a03ab1` 保留，最终备份及逐项指纹在受限目录 `/srv/9btc-release-backups/upstream-20261213`。
