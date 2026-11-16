# Codex 新路径真实宿主复验（2026-11-16）

## 后续恢复结果

首轮遗留的两个 worktree/任务分支已通过修复版的真实日志核验退役并安全清理，原运行恢复为 DONE，详见[恢复记录](codex-recovery-20261116.md)。下文“仍保留”及原便携摘要是修复前历史快照，不代表当前遗留。

## 结论与范围

受测提交为 `7740ecc82248870c60d989cc32325d0319c63670`，32 个包文件在最终核对中与 Git blob SHA-256 相同。宿主为 Codex 桌面原生 collaboration 工具，worker 显式读取 task-worker 声明及专用技能，不等同于独立 CLI 或 Claude 验收。

**正式复验 DONE，但本次全部现场尚未清理完成：首轮失败仍保留两个 worktree 和两个未退役任务授权。** [便携摘要](evidence/codex-desktop-20261116-summary.json)保存计数、runId 和遗留资源定位；原始日志未纳入 Git。

## 必须使用全新上下文

主代理创建实现子代理时必须显式选择全新上下文，不继承父会话历史；当前 collaboration 工具使用 `spawn_agent(..., fork_turns="none")`，其他宿主须使用等效能力。只传任务 brief、packageRoot、目标仓库路径和预留身份。不能依赖工具默认值，也不能通过提示词“忽略历史”代替实际隔离。缺少该能力时在创建前报告阻塞。

同一已绑定实例需要补上下文、rebase 或修复时，仍按协议恢复该实例；不为此新建实现者。RETIRED 实例禁止恢复。

## 正式运行

runId：`1ff2e13d-b66b-4bb2-9fe9-275cdc6b01fa`；临时证据根下 `fresh/repo`。

- 两个全新上下文的真实子代理同时创建独立 worktree，使用 Git common directory 下的新默认根和固定任务分支名。
- 实际修改、有效红绿测试、提交、申报。提交前 worker status 显示任务文件，main status 为空，证明 Git 正常检测且主工作区无文件污染。
- 主代理先集成并验证 a；b 实际返回 REBASE_REQUIRED，由同一实例保持 attempt 1、executionVersion 2 执行 rebase，再次验证和申报。
- 主代理串行集成 b；实际 list_agents 观察经未修改的 retire-agent 核验原日志，主代理清理两个 worktree 和任务分支。
- 主代理整体自审、最终测试 8/8 后 finish 返回 DONE。未执行独立审查。正式剩余任务 worktree、分支和活动授权均为 0；两个实例 RETIRED，宿主线程记录保留，原日志 hash 最终复核未变。

最终夹具提交为 `4f3d670156b7720a227ef979d52be9d094326ce2`，属于临时仓库，不属于源码 Git 历史。

## 首轮失败及遗留现场

runId：`397e8a60-b840-4ad6-a7d7-0886a5d8af1a`；临时证据根下 `repo`。控制器首轮误用默认继承上下文，违背全新上下文协议；不是可计入正式通过的运行。

fork 日志包含继承的旧控制器调用。退役适配器扫描到结构化 output，经 `String(output)` 转为 `[object Object]`，拒绝工具排空证明：`Opaque nested command results cannot prove draining`。对外 retire-agent 返回无匹配静止观察；cleanup 实际拒绝 `Terminal host observation required before cleanup`。不得改写日志、伪造 STOPPED/RETIRED 或绕过门禁删除现场。

| 任务 | 保留工作目录（相对临时证据根） | 状态 |
| --- | --- | --- |
| a | `repo/.git/agent-worker-worktrees/worktree-397e8a60-b840-4ad6-a7d7-0886a5d8af1a-a` | CLEANUP_PENDING / WAITING，未退役 |
| b | `repo/.git/agent-worker-worktrees/worktree-397e8a60-b840-4ad6-a7d7-0886a5d8af1a-b` | CLEANUP_PENDING / WAITING，未退役 |

对应分支为 `chore/worktree-397e8a60-b840-4ad6-a7d7-0886a5d8af1a-a` 和 `chore/worktree-397e8a60-b840-4ad6-a7d7-0886a5d8af1a-b`。文档同步时只读复核两个目录仍存在。宿主执行已完成不等于协议授权退役；全局未知孤儿数仍未知。正式运行的零遗留计数不得覆盖这组失败现场。

## 证据、介入与未验证项

临时证据根名：`agent-worker-native-7740ecc-pdxymsy9`。其中 acceptance-report.md、acceptance-audit.json、source-manifest.json、retirement-root-cause.json 及 fresh/ 下 report/evidence/isolation、parallel-worktrees.txt、retire/cleanup 状态、finished.json 保存实际证据。外置 diagnostic-adapter.mjs 只用于诊断，未修改受测包或用于放行退役。临时目录和原始宿主日志不随源码迁移；便携摘要不能替代实时退役证明。

用户运行中人工介入 0；控制器修正上下文派发和 Windows ESM 路径，归档 CRLF 在 GO 前归一为精确 Git blob。worker 修正过换行问题，正式 a 对自己的临时提交做过 amend；这些控制器/worker 修正不能被省略成“完全无纠正”。不同 run 的两组创建不是同任务重复派发，各组重复派发 0。

本次发生无冲突 rebase，未制造冲突；未复测创建返回丢失、停止后接管、独立 CLI 或 Claude。未修改真实用户配置，未部署，未修改受测源码或创建源码分支/提交。本次文档同步不代表重新执行以上宿主流程。
