# 首轮遗留现场退役恢复（2026-11-16）

## 当前结果

原运行 `397e8a60-b840-4ad6-a7d7-0886a5d8af1a` 已用修复版安全恢复至 DONE。此前保留的两个 worktree、任务分支和未退役任务授权均已归零；[恢复摘要](evidence/codex-retirement-recovery-20261116.json)记录原 run、源码基线、修复文件 SHA-256 和实际状态。它更新[首轮验收记录](codex-acceptance-20261116.md)的遗留结论，不删除历史失败事实。

受测修复以源码提交 `4d687d7` 为基线，验证时尚未提交；隔离 recovery-package 中的适配器 hash 与源码一致。原 `7740ecc` 受测包保留未改，不能把修复后的恢复写成原提交已经通过。

## 根因与修复

工具 output 在复制历史时可成为 `input_text` 文本块数组，String(output) 丢失命令 envelope，且可能漏掉运行 cell/session。现在明确解码 string、text/input_text/output_text 块，未知结构拒绝，宿主查询输出也使用同一解码。

fork 历史复制时会重新赋时间戳，不能仅按创建时间过滤父历史。现在以相同原生 thread_id 的 turn ownership 定位 child turn_context 起点；缺少可证明边界或 fork 控制器不符时拒绝。边界之后全部行参与工具、cell、session 与观察时间检查，整份原日志 SHA-256 仍用于退休后活动检测。未通过丢弃未知记录或改写日志来放行。

## 真实宿主恢复过程

1. 两个尚未 RETIRED 的旧实例分别执行真实无工具、无文件写入的 QUIESCENT 检查点；主代理重新 list_agents，实际均 completed。这不是恢复已退休实例。
2. 修复版只读核验两份真实原始日志通过。备份旧状态至临时根 state-before-recovery.json，再用隔离修复包操作原临时仓库。
3. 主代理核对 initial-to-final 差异及现场，运行实际测试 8/8；对 a/b 依次执行 retire-agent、cleanup，均返回 INTEGRATED。没有伪造 STOPPED、没有手工删除或绕过门禁。
4. 主代理整体自审并 finish，原运行返回 DONE；最终只剩主 worktree，任务分支 0，工作区干净，退休原日志 hash 再核对未变。最终夹具提交 `57354a120974d642ade20335770ed0050b123301` 未改写，不属于源码 Git 历史。

宿主线程记录仍保留，全局未知孤儿数未知；仅对这两份已识别现场声明清理完成。正式 fresh 运行此前已完成，不在本次恢复中重跑。未修改真实用户配置，未部署。

## 验证与限制

实际执行 `node --test agents/agent-worker/tests/*.test.mjs`：47/47，0 失败/跳过；其中退役专项 10/10。语法、JSON、文档链接/围栏及 diff 检查通过。

新增回归先红后绿：结构化输出解码、fork 归属边界；未知格式、pending call/cell/session、边界缺失和退休后日志变化仍阻塞。独立静态审查未发现 P0–P3，未独立运行测试或核验宿主日志；主代理实际运行和原日志核验另列。补测独立结构化 session 的阻塞/排空及 fork 日志变更。

临时根仍为 agent-worker-native-7740ecc-pdxymsy9，recovered-*.json、fixed-proof-*.json、recovered-finished.json 和备份保留。仓库仅保存便携摘要，不纳入原始用户日志；摘要不能替代后续实时退役证明。全新上下文派发约束继续有效，本修复不授权默认继承父历史。

后续[前置失败误判修复与真实恢复](codex-predispatch-recovery-20261116.md)：另一个运行中 b 的单个遗留 worktree/分支/授权经保守证明、真实退役与 cleanup 清理，原 run DONE；不改变本文此前历史证据的版本范围。
