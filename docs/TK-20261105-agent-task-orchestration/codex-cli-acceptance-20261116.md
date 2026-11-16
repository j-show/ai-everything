# 独立 Codex CLI 真实宿主验收（2026-11-16）

## 结论和版本

独立 `codex exec` 的原生多代理运行达到 **DONE**。全新上下文、并行开发、原实例 rebase、主代理集成、真实日志退役和清理均通过；本运行最终任务 worktree、任务分支和未退役任务授权均为 **0**。

- 受测源码提交：`104824e5948b6a807f23a4e458909408e8b0fba2`，32 个原包文件 SHA-256 与提交 Git blob 一致，未改包或打补丁。
- 独立 CLI：`0.169.0-alpha.11.1`，`multi_agent_v2`；独立进程正常退出 0，非桌面会话代办。
- runId：`bc66f518-d8e0-4784-bcc7-e8217e7a4629`；临时最终提交 `0a5101623eaf5a83ee329a403798520f84327854` 不属于源码仓库历史。
- 证据：[独立 CLI 便携摘要](evidence/codex-cli-20261116-summary.json)。本轮是**有协调辅助和命令纠正的通过**，不能表述为完全无纠正。

## 隔离与原生调度

CODEX_HOME、配置、角色注册、运行状态、辅助入口和仓库均位于临时根目录。权限配置以只读为基础，仅允许临时根写入；使用 --approve-for-me 正常自动审批，无沙箱/审批绕过参数。临时配置注册包内 task-worker，CLI 原生日志中两个实际 spawn_agent 调用均为 `agent_type="task-worker"`、`fork_turns="none"`，不继承父历史；未以额外 CLI 进程或脚本模拟任务实现。

认证只使用隔离目录中的临时副本，CLI 退出后已移除；本轮文档同步时只读复核其不存在。未修改真实用户配置或认证文件，未部署；验收时源码工作区干净，未创建源码分支或提交。

## 实际执行与证据

```mermaid
flowchart LR
    A[独立 CLI 主代理] --> B[预留 创建两个全新上下文 task-worker]
    B --> C[双 worktree 并行实现 提交 申报]
    C --> D[CLI 主代理集成验证 a]
    D --> E[原 b 实例 rebase 验证 再申报]
    E --> F[CLI 主代理集成验证 b]
    F --> G[原生 list_agents 日志退役 清理]
    G --> H[主代理自审 最终测试 finish DONE]
```

两个任务 worktree 同时存在于 Git common directory 下的新默认根，起始基线相同。隔离快照显示任务文件可被 worker 的 Git 感知，main status 为空。各 worker 实际进行有效断言红灯、实现、测试、自审、提交和完成申报。

两任务 READY 后，CLI 主代理先集成 a 并验证 4/4。b 实际返回 REBASE_REQUIRED，原 b 保持 attempt 1，恢复到 executionVersion 2 后真实 rebase、运行 8/8 测试，再以新 reportId/base/result 申报。CLI 主代理随后串行集成 b、验证 8/8。此次 rebase 无代码冲突。

两个实例实际 completed 后，CLI 的直接控制器 list_agents 观察与原始日志经未改动的 retire-agent 核验，再由 CLI 主代理 cleanup 删除 worktree 和分支。未把 completed 伪称 STOPPED。主代理核对 initial-to-final 全部差异、自审无发现，最终测试 8/8 后 finish 返回 DONE；按既定主代理自审模式，未另派独立代码审查。

| 最终检查 | 结果 |
| --- | --- |
| 真实最终测试 | 8/8，0 失败/跳过，退出 0 |
| task-worker 创建/重复派发 | 2 / 0 |
| 任务状态/实例状态 | 两任务 INTEGRATED，两实例 RETIRED |
| 任务 worktree/任务分支/未退役授权 | 0 / 0 / 0 |
| 实际 worktreeRoot 内容 | 空 |
| git worktree list | 仅主 checkout |
| 主分支/工作区 | main / 干净 |
| 受测包哈希/退休日志哈希 | 32 文件与 Git blob 一致，两原日志复核未变 |
| 真实用户配置/临时认证副本 | 未修改 / 已移除 |

线程记录和自动审批宿主记录保留，不等于物理删除；全局未知孤儿数未知。零遗留计数只覆盖本运行任务资源，不是全宿主线程清空。

## 纠正、辅助和记录修正

1. 初始内联 Node 命令在 cmd.exe 下转义失败，曾产生两个空的未跟踪重定向文件；干净目标门禁阻止启动。CLI 主代理核对并移除这两个确切的临时文件，未以 reset 或兜底递归删除清场。
2. 外层协调器提供临时 worker-cli.mjs 文件入口，并向现有 CLI 主代理排队发送一次辅助消息，减少 shell 内联转义。入口只调用现有协议及实际测试/申报，不实现任务代码；CLI 主代理也使用了外置 a-start.mjs。未替换子代理，原实例继续执行。
3. 派发、开发、rebase、集成、宿主查询、退役和清理仍由独立 CLI 内部完成。用户运行中介入 0，与“没有协调辅助”不是同一含义。
4. 复用 audit.mjs 的 host 字段曾硬编码 desktop，不能用该字段认定宿主。independent-cli-audit.json 根据独立进程、原始角色派发参数和日志给出正确 CLI 范围，仓库便携摘要采用该核对结论。
5. control.mjs 第二次 integrate b 覆盖了 integrate-b.json 的第一次结果；原 REBASE_REQUIRED 输出仍在控制器原日志，b-rebase-required.json 为转录，resumed-b.json 保留原实例上下文。转录不能冒称原始日志。

模型列表刷新曾有超时警告，但本次请求和命令最终成功；旧 CLI 版本的审批超时属于历史，不代表本轮未通过。

## 范围区别与迁移

[桌面验收](codex-acceptance-addef8c-20261116.md)针对提交 addef8c 的桌面宿主，自动回归 54/54、真实最终测试 8/8。本记录是另一提交与独立 CLI 的新运行，真实最终测试 8/8；不能把桌面 54/54 标为本轮 CLI 新执行的自动回归，也不能合并两次 run 的计数。

本轮未复验冲突解决、创建返回丢失、停止后接管、Claude 或其他 CLI 版本/权限模式；保持各自历史或未验证状态。新设备仍须核对版本、配置与能力并重跑，不继承本机通过结论。

临时证据根名 `agent-worker-standalone-cli-joh4lcsh`。cli-acceptance-report.md、independent-cli-audit.json、CLI stdout/stderr JSONL、隔离 sessions、原始 audit.json、finished.json、parallel-worktrees.txt、任务 report/evidence/isolation 及 retire/cleanup 状态保留。便携摘要含提交包哈希、退休 worker 哈希、最终测试输出及计数；不含原始用户日志、认证内容或机器绝对路径，不替代后续实时退役证明。临时证据不会随 Git 自动迁移。本次文档同步未重新运行 CLI 验收。
