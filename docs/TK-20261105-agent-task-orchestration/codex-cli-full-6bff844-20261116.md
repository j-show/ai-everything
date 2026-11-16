# 6bff844 独立 Codex CLI 完整真实宿主验收（2026-11-16）

## 结论与受测版本

提交 `6bff84420e54f6aabcf10722001e15b0c4a7fe0a` 在独立 Codex CLI `0.169.0-alpha.11.1` 的四组全新运行中均达到 **DONE**。并行开发、原实例 rebase、真实冲突解决、创建返回丢失注入、运行中停止后接管、旧授权拒绝、退役及清理均取得实际证据。

32 个包文件最终 SHA-256 与提交 Git blob 一致，未在复制后打补丁。六个原生任务实例均明确使用 `agent_type="task-worker"`、`fork_turns="none"`，原始 worker 元数据无 fork 历史；六份当前/历史退休日志 hash 最终复核未变。主代理独占集成、验证、退役、接管调度、清理和 finish。证据见[便携摘要](evidence/codex-cli-full-6bff844-20261116-summary.json)。

## 四组运行

| 场景 | runId | 最终测试 | 状态与遗留 |
| --- | --- | --- | --- |
| parallel | `e754fa44-73f9-4ade-8a5b-3bbb99fba9eb` | 8/8 | DONE，任务资源0 |
| conflict | `7637cd13-7e48-43f5-af73-bd51d7668372` | 4/4 | DONE，任务资源0 |
| lost | `73e44f52-72bf-4ae3-84f3-ba109ffb783f` | 4/4 | DONE，任务资源0 |
| takeover | `28c14497-53fe-4659-ad24-0449fe33d409` | 4/4 | DONE，任务资源0 |

这些是各临时夹具的真实测试，均退出0、无失败/跳过；不与历史脚本回归54/54、61/61混合计数，本轮未另跑完整脚本回归。每组都由主代理检查完整initial-to-final差异、自审无待处理问题后finish；按已批准主代理自审模式，未另派独立代码审查。

```mermaid
flowchart LR
    A[独立CLI 六个全新上下文任务实例] --> B[并行开发及原实例rebase]
    A --> C[真实冲突 解决并继续rebase]
    A --> D[返回丢失注入 找回原实例]
    A --> E[运行中停止 退役后attempt2接管]
    E --> F[原旧报告重放 Stale attempt]
    B --> G[主代理集成 验证 退役 清理]
    C --> G
    D --> G
    F --> G
    G --> H[四组DONE 六实例RETIRED 零任务资源遗留]
```

## 场景证据和边界

- **并行与rebase**：p_a/p_b的两个独立worktree在GO前同时存在、基线相同；worker隔离快照显示主工作区干净。两份初始申报READY后主代理先集成a，b实际返回REBASE_REQUIRED；同一p_b保持attempt1，以executionVersion2执行真实rebase、测试8/8、新报告申报。
- **真实冲突**：受控竞争目标提交修改同一行，原c_a rebase实际退出1，输出CONFLICT (content)、状态UU a.mjs及冲突标记。原实例解决为B1 double(n)=n*2，继续rebase、测试4/4，以executionVersion2重新申报后集成。竞争提交是夹具故障注入，Git冲突与解决是真实执行，不以无冲突rebase代替。
- **创建返回丢失**：仅在spawn至bind边界故意不使用返回值，保留不确定预留；第二次预留实际被拒。原生list_agents找回同一l_a，使用同一attempt1绑定并完成；只创建1个worker。它是受控绑定边界注入，**不是真实网络丢包**。
- **停止接管**：t_old在无工具/无写入检查点仍运行；实际interrupt_agent返回previous_status=running，随后真实list_agents为interrupted。先原日志核验退役，再retry产生attempt2及新预留，创建全新t_new复用同一dirty worktree。原实例退休后未恢复，原始partial与新实例编辑前快照逐字节相同，handoff marker保留；最终测试4/4。
- **旧授权拒绝**：原先实际被接受的BLOCKED报告原packet被原样重放，明确返回Stale attempt，而非其他输入错误；接管后、完成后均有拒绝记录。重放请求由控制器发起，不是恢复退休实例。

六次原生派发分别为p_a、p_b、c_a、l_a、t_old、t_new；t_new是明确attempt2的接管者，不计作重复派发。运行记录中的任务授权与宿主线程记录分别统计。

## 最终独立核对

CLI进程正常退出0后，外层只读核对四组状态DONE、每仓库仅剩主checkout、物理worktreeRoot均为空、任务引用不存在、当前及历史授权均RETIRED、六份完整worker原日志SHA-256未变。四组汇总：任务worktree **0**、任务分支 **0**、未退役授权 **0**。

最终夹具提交分别为parallel `8c227a42d8a187e60d584649657937ce5c6e28ec`、conflict `d359c39e5285a718379077b9b7c05bda64b98879`、lost `61a208f34327dbd6f7493ea9a767f6cbf58f0677`、takeover `99ad71e7d0d2c88ce34b2c5059ffc881c4c84520`，均属于临时仓库，不属于源码Git历史。

宿主线程及自动审批记录保留，不等于物理删除。全局未知孤儿数未知；零遗留结论只覆盖这四组已识别验收资源，不是全宿主进程或线程清空。

## 过程纠正与隔离

p_a初次start遇到短暂operation.lock的EEXIST竞争；主代理检查确切锁路径时锁已不存在，随后同一实例串行启动成功，未删除锁、未换人。初始worker文件入口曾出现cmd引号语法错误，保留原始错误并纠正，未当作有效TDD红灯。并行a、conflict和接管新实例的初次commit参数引号失败后，改用成功的独立提交，未amend。

主代理对供应包副本运行git status曾返回128，因为该副本没有.git；版本依据是源码提交与32文件清单匹配，不伪报副本自身为Git检出。验收预置了包外协议文件入口和受控注入夹具，未替代worker实现。用户运行中介入0，不等于没有验收入口或过程纠正。未绕过拒绝门禁、未强制清理、未改写原始日志。

所有验收仓库、状态、辅助文件、角色配置和CODEX_HOME位于临时根。临时认证副本在CLI退出后已移除，文档同步时再次只读确认不存在。真实用户配置和认证文件未修改，未安装/部署资源，验收时源码工作区干净，未创建源码分支或提交。Claude验收继续暂缓，未安装、登录或执行。

## 与历史结果分开

这是**已提交6bff844不打补丁的四组从头验收通过**。此前[390960a边界失败及修复恢复](codex-approval-recovery-20261116.md)保留其原失败事实和当时未提交修复的恢复范围，不能倒写为390960a原版本通过。更早的[104824e CLI基础辅助验收](codex-cli-acceptance-20261116.md)和[桌面addef8c验收](codex-acceptance-addef8c-20261116.md)属于不同版本、宿主、run及场景，不合并计数。

本轮只覆盖所列临时夹具、CLI版本和权限配置；不证明Claude、其他版本/配置、任意项目或每种审批拒绝格式均已验收。新设备仍须重新检查能力、权限及原始证据；摘要不替代实时停止/退役证明。

## 证据入口

临时证据根名`agent-worker-cli-full-6bff844-o7_fapdj`。cli-full-acceptance-report.md、cli-full-audit.json、independent-full-audit.json、source-manifest.json、各case/evidence时间戳结果、原生会话日志、parallel/parallel-worktrees.txt、conflict/rebase-conflict-evidence.json、takeover原始/替代前快照和旧报告重放记录保存实际输入输出。

仓库便携摘要保留四run标识、最终测试输出、32个包哈希、六份退休worker哈希、原生派发参数、中断响应及零遗留计数，机器绝对路径已脱敏，不包含认证内容或完整用户会话日志。临时证据不会随Git迁移。本次文档同步没有重新运行宿主验收。
