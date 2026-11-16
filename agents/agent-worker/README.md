# Agent Worker

对外 Agent 名称为 `agent-worker`，资源位于 `agents/agent-worker/`；实现子代理仍名为 `task-worker`。新任务基于目标分支当前 HEAD 创建 `chore/worktree-<runId>-<taskId>` 分支及独立 worktree。状态目录为 Git common directory 下的 `agent-worker/<runId>/`；工作目录固定为 `<worktreeRoot>/worktree-<runId>-<taskId>`。不再兼容旧布局；已有现场先人工核对处理，不能并行重启同一旧任务。脚本入口仍为 `scripts/orchestrator.mjs`。

把已确认需求拆成任务树，由主代理按依赖调度单任务 worker；worker 在独立分支/worktree 实现、验证和提交，基线变化则 rebase 后再次申报。主代理独占执行合并回启动时目标分支、集成验证、删除 worktree 和任务分支，以及最终 reviewer 自审；子代理只实现、提交、rebase 和申报。脚本使用 Node.js 22+ 和 Git，不调用模型。

schema 2 增加结构化 brief、生产/消费接口检查、DISPATCHING 预留和独立实例生命周期。主代理先预留，再显式以全新上下文创建并绑定实例（当前 collaboration 使用 `fork_turns="none"`，禁止默认继承父历史），最后发送 START。任务回报区分 DONE、DONE_WITH_CONCERNS、NEEDS_CONTEXT、BLOCKED；观察与回报携带状态版本，旧消息不能覆盖恢复后的新状态。

Codex 不能关闭线程时，可在执行静止、工具排空且真实日志证明成立后 `retire-agent` 撤销任务授权为 RETIRED，保留 completed/interrupted 原状态。它不等于线程被删除；后续发现旧实例活动就拒绝清理或接管。具体证据与限制见运行协议。

[桌面已提交版本验收](../../docs/TK-20261105-agent-task-orchestration/codex-acceptance-addef8c-20261116.md)：addef8c 的 Codex 桌面全新上下文、并行开发、rebase、退役和清理均通过，DONE，本运行任务 worktree/分支/未退役授权均为 0；自动回归 54/54、真实最终测试 8/8。独立 CLI 与 Claude 不在本轮范围，历史失败/恢复记录仍保留。

换设备或接续验收，先读[开发交接](../../docs/TK-20261105-agent-task-orchestration/handoff.md)，其中区分历史结果、新设备检查和不可迁移的运行证据。

[2026-11-16 新路径复验](../../docs/TK-20261105-agent-task-orchestration/codex-acceptance-20261116.md)：正式运行 DONE、清理完成；首轮继承上下文失败的两个 worktree 和未退役授权已由[修复版安全恢复](../../docs/TK-20261105-agent-task-orchestration/codex-recovery-20261116.md)。适配器解码结构化文本块，并核对 fork 的原生线程/turn 边界；不跳过本线程未完成工作，仍核验整份原日志 hash。

[未执行命令误判恢复](../../docs/TK-20261105-agent-task-orchestration/codex-predispatch-recovery-20261116.md)：顶层前置失败只有在宿主错误区段、源码位置及受限 const 数据准备可证明时才放行；未知语法、已访问工具或动态路径仍阻断。本次遗留 b 已通过正式退役/cleanup 恢复为 DONE。

[独立 CLI 验收](../../docs/TK-20261105-agent-task-orchestration/codex-cli-acceptance-20261116.md)：0.169.0-alpha.11.1 / 104824e 的全新上下文、并行、rebase、退役和清理达到 DONE，真实测试8/8，零任务资源遗留；有 cmd 转义纠正、临时入口及一次协调消息辅助，保留与桌面验收的范围区别。

[Claude验收状态](../../docs/TK-20261105-agent-task-orchestration/claude-acceptance-status-20261116.md)：用户2026-11-16明确暂缓；检查范围内缺少CLI和可用认证，真实宿主流程尚未执行。仅在明确恢复后继续，不以Codex通过代替。

[CLI边界与审批拒绝恢复](../../docs/TK-20261105-agent-task-orchestration/codex-approval-recovery-20261116.md)：真实冲突、返回丢失注入、运行中停止/接管、旧报告拒绝已取证；conflict收尾经未提交修复恢复，三组DONE，任务资源为0。适配器仅对严格顺序await及宿主CreateProcess Rejected记录计入一次未启动请求，不执行被拒命令或放宽运行会话检查。

[已提交6bff844完整CLI验收](../../docs/TK-20261105-agent-task-orchestration/codex-cli-full-6bff844-20261116.md)：四组新运行覆盖全新上下文、并行、rebase/真实冲突、返回丢失注入、运行中停止接管、旧授权拒绝及退役清理，均DONE；六实例退役，任务worktree/分支/未退役授权均0。过程纠正与历史修复恢复分别记录，Claude继续暂缓。

## 入口与使用

Claude 与 Codex 声明分别在 `claude/` 和 `codex/`。本包尚未接入仓库部署器，资源存在不代表宿主已发现。按宿主原生方式加载声明，并在提示中传入 `packageRoot` 的绝对路径与目标仓库路径；本次交付不自动安装或改用户配置。

Claude 可将 agent-worker 声明用于主会话；Codex 的自定义 Agent TOML 用于角色派发，主会话规则见 `codex/main-session.config.toml` 配置片段，不使用假定的 `--agent` 参数。模型和权限继承当前会话。所需公共技能须已在会话登记；没有合法调用工具时依据用户授权读取登记入口执行，登记或权限缺失回报阻塞。

可用提示词：

> 使用 Agent Worker，packageRoot 为此资源包绝对路径，目标仓库为项目绝对路径。按指定 requirement.md 拆任务树，确认后执行，默认最多 3 个 worker。

> 恢复 runId 对应的运行，先核对 Git 与子代理实际状态，保留已有修改。

```mermaid
flowchart LR
    A[需求与任务树确认] --> B[就绪叶子任务]
    B --> R[预留 DISPATCHING]
    R --> S[创建、绑定实例并发送 START]
    S --> C[worker worktree 开发或修复]
    C --> D[验证提交与申报]
    D --> E{基线相同?}
    E -->|否| F[rebase、冲突处理、重新验证]
    F --> D
    E -->|是| G[主代理集成、验证与清理]
    G --> H[全部集成后主代理 reviewer 自审]
```

## 公共与专用技能

- `skills/orchestrate-tasks`：主代理调度、集成及完成门禁。
- `skills/execute-task`：worker 单任务执行、技能路由和 rebase 交接。
- feature 路由公共 dev-requirement，bugfix 路由 dev-debug。复用已确认 brief，跳过子任务需求/方案/调查文档创建，保留适用的推演、根因调查、TDD、审查及验证。
- 代码变更需要的 README、AGENTS、接口说明仍维护。子任务在 worker 自审，整体由主代理 reviewer 自审，均如实披露缺少独立审查。

## 脚本与证据

脚本命令与完整 JSON 契约见 [运行协议](skills/orchestrate-tasks/references/protocol.md)。CLI 接收文件或 stdin 中的 JSON，输出 JSON；退出 0 成功、2 需要 rebase、1 阻塞或输入错误。

```text
node agents/agent-worker/scripts/orchestrator.mjs --help
node agents/agent-worker/scripts/orchestrator.mjs preflight <repo> <input.json>
node agents/agent-worker/scripts/orchestrator.mjs init <repo> <confirmed-tasks.json>
node --test agents/agent-worker/tests/*.test.mjs
```

preflight 的 input.json 可为 `{}`。初始化要求目标分支干净、已有提交及任务树确认；运行状态在 Git common directory 下持久化，worktreeRoot 默认是 `<Git common directory>/agent-worker-worktrees`，每个任务使用其中独立的 `worktree-<runId>-<taskId>` 目录。可指定已授权的外部目录，但不能与目标仓库或 Git common directory 互相包含；Git 元数据内部仅放行上述专用根目录。初始化和恢复均校验路径，拒绝符号链接/junction。只在集成验证通过且 worker 已停止后清理。应用锁可在同机进程已退出时由 resume 恢复，Git 原生锁和无法证明安全的现场保留并报告。外部文件编辑不能由引用锁禁止；脚本核对检测到变化时暂停，不强制覆盖。

新任务要求 goal、nonGoals、constraints、verification 和 interfaces 等 brief 字段；接口检查验证生产者、contract 与显式/传递依赖，不能仅凭文件不重叠判定业务独立。完整输入见运行协议。原 schema 1 先只读识别，主代理确认补齐 brief 后用 upgrade-run 备份升级；现存分支、worktree、原 attempt 保留，旧实例从 UNKNOWN 开始核对。

代理失联保留预留和容量，不自动认定已停止。清理和换人需要当前实例终止观察，workerStopped 布尔值不能单独授权。原实例 resume-task 保持 attempt；retry 换人生成新预留并禁止复用旧实例 ID。脚本校验身份、版本与记录顺序，实际创建/查询/停止仍由 Claude/Codex 宿主工具完成，观察真实性由主代理核实。

验证证据必须是本轮真实命令、输出、退出状态与对应 commit；脚本校验结构及 Git 事实，主代理负责判断测试有效性与编号覆盖。测试使用临时 Git 仓库；静态配置检查、脚本测试与 Claude/Codex 真实宿主验收分别报告。

清理会保留含 ignored 私有文件的 worktree，由 worker 或用户确认并处理可再生缓存后重试；Git 忽略规则不是删除授权。创建前中断且尚无分支/目录时，可确认旧 worker 已停止后用 retry 接管；创建到一半或归属不明仍需保护性人工恢复。

并行工作目录示例（runId 相同、taskId 不同）：

```text
<worktreeRoot>/
  worktree-<runId>-task-a/
  worktree-<runId>-task-b/
```
