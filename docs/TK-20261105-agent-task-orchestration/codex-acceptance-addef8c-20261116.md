# 已提交版本 addef8c 的真实宿主验收（2026-11-16）

## 结论与受测范围

提交 `addef8cfd042d1edbcfb5e3ff1223dfa669938af` 在本轮 Codex 桌面原生宿主验收中完整到达 **DONE**。全新上下文、并行开发、真实 rebase、主代理集成、原日志核验退役及清理均通过；本运行最终任务 worktree、任务分支和未退役授权均为 **0**。

32 个受测包文件最终 SHA-256 与提交的 Git blob 一致；未复制后打补丁，也未修改原始日志或绕过清理门禁。worker 使用实际 collaboration 工具并显式读取 task-worker 声明与专用技能；不等同于独立 Codex CLI 或 Claude 验收。便携证据见[摘要](evidence/codex-addef8c-20261116-summary.json)。

## 实际执行路径

runId：`68a501dc-6d99-40a0-ac9d-0fbdbceb7bc5`。主代理先预留，再以 `fork_turns="none"` 创建两个实际 worker、绑定并发送 START。原始 session_meta 无 forked_from_id，与工具参数共同确认全新上下文。预留和绑定各 2 次，每任务仅 1 个实现实例，重复派发 0。

```mermaid
flowchart LR
    A[全新上下文的两个 worker] --> B[独立 worktree 并行开发 提交 申报]
    B --> C[主代理集成并验证 a]
    C --> D[b 实际 REBASE_REQUIRED]
    D --> E[原 b 实例 rebase 验证 再申报]
    E --> F[主代理集成并验证 b]
    F --> G[真实日志核验退役 清理]
    G --> H[主代理自审 最终验证 DONE]
```

- 两个 worktree 同时位于 `<Git common directory>/agent-worker-worktrees/worktree-<runId>-<taskId>`，各自使用 `chore/worktree-<runId>-<taskId>` 分支，起始基线相同。
- 各 worker 实际完成有效断言红灯、实现、测试、自审、提交和申报；隔离快照显示 worker Git 能检测任务文件，main status 为空。
- 主代理集成验证 a 后，b 实际返回 REBASE_REQUIRED。原 b 保持 attempt 1，以 executionVersion 2 执行真实 rebase、重新测试 8/8，并使用新 reportId/base/result 申报；主代理串行集成验证 b。此次没有代码冲突。
- 两实例真实 list_agents 状态为 completed；主代理调用未修改的 retire-agent 核验原始日志，再由 cleanup 删除两个 worktree 和任务分支。协议状态为 RETIRED，原 hostState 保持 completed，不伪称线程删除。
- 主代理审查 initial-to-final 全部差异，无发现；按已批准的主代理自审模式，未另派独立审查。最终测试 8/8 后 finish 返回 DONE。

## 最终核对证据

| 检查 | 实际结果 |
| --- | --- |
| 已提交包自动回归 | 54/54，0 失败/跳过 |
| 真实最终集成测试 | 8/8，0 失败/跳过 |
| git worktree list | 仅主 checkout，无任务 worktree |
| worktreeRoot 目录内容 | 空数组，实际无遗留任务目录 |
| 任务分支 | 0 |
| 两任务状态 | 均 INTEGRATED |
| 两实例状态 | 均 RETIRED，未退役授权 0 |
| 退休后原日志 SHA-256 | 两份均复核未变 |
| 主目标分支与工作区 | main，干净 |
| 用户运行中人工介入 | 0 |

最终临时夹具提交为 `202e28126147c267ce5bc41acf5dfbceedd3b58a`，不属于源码仓库 Git 历史。宿主线程记录仍保留；全局未知孤儿数未知。零遗留只针对本轮已识别验收资源，不能外推为全宿主线程清空。

## 版本边界与证据迁移

本记录是已提交版本从头至尾的新运行通过，不是此前失败现场的补丁恢复。此前 `7740ecc` 和 `228c5e5` 的失败及后续修复版恢复分别保留在[首轮记录](codex-acceptance-20261116.md)、[结构化输出恢复](codex-recovery-20261116.md)、[前置失败恢复](codex-predispatch-recovery-20261116.md)，不能回写为旧提交本身通过。

证据根名为 `agent-worker-native-addef8c-mtoaq64d`。原始 audit.json、source-manifest.json、parallel-worktrees.txt、任务 isolation/report/evidence、integrate-b.json、resumed-b.json、retire-*.json、cleanup-*.json 和 finished.json 保存实际状态与输出。仓库便携摘要保留完整包哈希、两实例日志哈希、最终测试输出及计数，机器绝对路径已替换成占位符；未纳入原始用户日志或认证文件。临时证据不随 Git 迁移，摘要不替代实时退役证明。

本次未修改真实用户配置、未部署；验收时源码工作区干净，未创建源码分支或提交。本轮文档同步不代表再次运行宿主流程。

## 未覆盖项

未制造冲突，未复验创建返回丢失、停止后接管、独立 CLI 或 Claude；这些项目保持各自历史结果或未验证状态。新设备应按交接入口重跑本设备检查，不继承本次通过结论。
