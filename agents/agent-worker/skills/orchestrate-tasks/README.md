# 主代理任务调度

用于已确认需求的任务树拆分、依赖调度、并发控制、提交交接、集成清理和最终主代理自审。

提示“按已确认需求拆任务树并执行”进入新运行；提示“恢复 runId”先核对实际 Git 和实例状态。任务树确认一次后自动派发就绪叶子，默认最多 3 个实现 worker；文件范围重叠串行。子代理申报基线过期时返回最新 commit，反复 rebase/验证后集成。所有任务清理完成后，主代理执行 reviewer 闭环并凭最终证据完成。

派发先检查 brief 的输入输出接口与依赖，先预留 DISPATCHING，再显式以全新上下文创建、绑定和启动实例；当前 collaboration 指定 `fork_turns="none"`，缺等效能力则阻塞，不用默认继承。DONE、DONE_WITH_CONCERNS、NEEDS_CONTEXT、BLOCKED 分别处置；任务进度与代理生命周期分开记录。UNKNOWN 不能触发自动换人，清理和接管须有终止观察。schema 1 显式备份升级，原实例恢复保持 attempt，换人产生新预留。

新任务分支固定为 `chore/worktree-<runId>-<taskId>`，工作目录为 `<worktreeRoot>/worktree-<runId>-<taskId>`，根目录默认是 `<Git common directory>/agent-worker-worktrees`，可改为与仓库及 Git 元数据互不包含的外部目录；状态存放在 Git common directory 的 `agent-worker` 下，不再兼容旧布局。仅主代理集成回目标分支，并在验证及停止/退役核验后删除 worktree 和任务分支。

失败暂停相关依赖，其他无关实现继续。缺少授权、技能或宿主能力时报告阻塞，恢复不覆盖未知现场。脚本参数、证据结构及状态见 [运行协议](references/protocol.md)，执行顺序以 [SKILL.md](SKILL.md) 为准。

Codex 无法删除线程时，由真实日志证明执行静止和工具排空，再 retire-agent 撤销授权为 RETIRED；这不等于宿主线程终止或删除。当前及历史实例的新活动都会阻止清理、接管和最终完成。

退役支持严格顺序await源码中的宿主CreateProcess审批拒绝证据，最多计一次未启动请求；不消除运行会话、不授权重试，未知形态仍阻断，详见运行协议。
