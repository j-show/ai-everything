# 未执行嵌套命令误判修复与宿主恢复（2026-11-16）

## 当前结果

运行 `6ce27b1c-0cc0-47e2-b096-6ae36c2fbadb` 已由修复版恢复为 DONE。此前 b 的一个遗留 worktree、任务分支和未退役授权均归零；a 在原提交验收中已退役清理，本次未恢复退休实例。主仓库干净，原日志 hash 最终核验未变。详见[便携摘要](evidence/codex-predispatch-recovery-20261116.json)。

原受测提交为 `228c5e5ccb834144f9f957a9dd39652f0fc98bc7`；该提交的完整真实验收因 b 退役失败未通过。恢复使用该提交上的未提交修复，隔离恢复包的适配器 SHA-256 与源码一致。不得将恢复结果写成原提交已通过，也不得抹去最初遗留事实。

## 原始验收及失败

两个真实 Codex 桌面子代理显式使用全新上下文，在新默认路径同时创建 worktree，各自红绿测试、实现、提交和申报；主代理集成 a 后，b 实际收到 REBASE_REQUIRED，由原实例保持 attempt 1、executionVersion 2 rebase 并重新申报。集成测试 8/8，原包自动回归 47/47。worker 可感知新增文件，主工作区状态为空。

b 在准备报告的 exec 脚本中先调用未定义的 btoa，抛顶层 ReferenceError，尚未执行后面的 tools.exec_command。旧适配器按源文本计数命令调用为 1，而实际无命令 envelope 或原生执行记录，误报 Opaque nested command results cannot prove draining。a 清理成功，b 的退役及 cleanup 被拒，最初遗留 worktree/分支/授权各 1；原始 audit.json、失败日志和受测包保留未改。

## 修复与安全边界

只增加保守的前置失败证明：宿主输出须为 Script failed，解析末尾真实错误区段；首个栈帧须是顶层 exec_main.mjs 的 ReferenceError，源码行列须精确指向未定义调用。失败前仅接受 const 数据准备声明、可序列化 load 和根级 JSON.stringify；不重放脚本。

未知语法、动态执行、异步路径、函数提升、模板标签、内置函数改写、伪装成员链或不明确位置均拒绝。仅实际未进入工具入口的可证明失败可放行；不支持的运行错误仍保持阻塞。原生执行、pending calls/cells/sessions、观察时序和整份原日志 hash 检查保留。修复不放宽全新上下文派发约束。

## 真实恢复

主代理重新调用真实 list_agents，观察原 b 已 completed；修复版只读核验其原始日志通过。备份 state-before-predispatch-recovery.json，隔离复制修复包，运行现场测试 8/8 后，依次实际执行 retire-agent、cleanup；b 返回 INTEGRATED。主代理整体自审和最终测试 8/8 后 finish 返回 DONE。

最终复核只剩主 worktree，任务分支 0、未退役任务授权 0，两实例原日志 hash 均未变。最终夹具提交 `f86015ee30160cecc0f86d2d51c286c1a52fe64f` 未改写，不属于源码仓库。宿主线程记录仍保留，全局未知孤儿数未知；零遗留声明只覆盖本运行。

## 回归与审查

回归先红后绿，覆盖前置失败、先启动工具后失败、伪栈/错误位置、函数提升、模板标签、内置函数重写、成员 JSON 伪装，以及原始数据模板准备。完整 Agent 回归 54/54、退役专项 17/17 通过，0 失败/跳过；语法、JSON、链接/围栏及 diff 检查通过。独立静态审查发现的安全缺口已补测试修复并复审，无新的阻塞；审查者未独立执行测试或核验宿主日志。

未重跑创建返回丢失、停止接管、冲突解决、独立 Codex CLI 或 Claude。未改真实用户配置，未部署，未提交源码。原验收中路径读取及空 stdout 证据纠正保留为过程记录，不冒称完全无纠正。

证据根名为 `agent-worker-native-228c5e5-2mqxfq62`：原 acceptance-report.md/audit.json 保留失败快照，fixed-proof-b.json、recovered-retire-b.json、recovered-cleanup-b.json、finished.json 记录本次恢复。原始宿主日志不纳入 Git，便携摘要不能替代后续实时证明。
