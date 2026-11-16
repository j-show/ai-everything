# Agent Worker 跨设备开发交接

更新：2026-11-16。此文件是接续开发入口；需求与方案已批准，不需要重新澄清。代码可以迁移，旧设备运行实例及原始验收日志不随 Git 迁移。

## 目标与事实来源

实现兼容 Claude/Codex 声明的 `agent-worker`：拆任务树、按依赖并行派发、每个 worker 独立 worktree 实现并提交、基线变化则反复 rebase/解决冲突/验证后申报，主代理串行集成、清理并完成 reviewer 审查闭环。

按顺序阅读：仓库 `AGENTS.md` → 本文 → [requirement.md](requirement.md) 的 B1–B37 → [proposal.md](proposal.md) 第 14–18 节 → [资源包 README](../../agents/agent-worker/README.md) → [运行协议](../../agents/agent-worker/skills/orchestrate-tasks/references/protocol.md) → [验收记录](codex-acceptance.md)。完整方案保留历史记录，当前路径规则见第 5 节，决策和验证记录见第 17、18 节，宿主结论分别以[桌面 addef8c 复验](codex-acceptance-addef8c-20261116.md)和[独立CLI 6bff844完整验收](codex-cli-full-6bff844-20261116.md)为准；第 15 节保留历史范围。

固定决策：公共技能使用仓库现有技能，其他技能仅属于此 Agent；feature 调用 dev-requirement，bugfix 调用 dev-debug，仅跳过子任务流程文档创建；主代理整体自审闭环；部署暂不处理。用户已授权持续定位、修复、复审、验证，不新增逐轮审批。本仓库不自动创建分支或提交；任务工作分支/worktree 由已批准的编排协议管理。

```mermaid
flowchart LR
    A[读取已批准需求] --> B[brief 与接口检查]
    B --> C[预留 DISPATCHING]
    C --> D[创建并绑定 worker]
    D --> E[实现 验证 提交]
    E --> F{基线仍最新?}
    F -- 否 --> G[同实例 rebase 解决冲突 再验证]
    G --> F
    F -- 是 --> H[串行集成 退役 清理]
    H --> I[主代理审查 修复 复审 最终验证]
```

## 当前完成度

| 范围 | 状态及证据 |
| --- | --- |
| B1–B37 资源、协议及脚本 | 已实现；schema 2、brief/接口、预留、分类回报、生命周期、并行 worktree 与 Git CAS 集成 |
| Codex 桌面原生子代理 | addef8c 本轮全新上下文、并行开发、原实例 rebase、退役及清理均通过，DONE，零任务资源遗留；[证据](codex-acceptance-addef8c-20261116.md) |
| 自动回归范围 | 脚本回归61/61属于此前审批拒绝修复阶段；本轮CLI四组真实测试分别8/8、4/4、4/4、4/4，未另跑脚本回归，不能混算；新设备均须重验 |
| 历史路径验收 | Agent 回归 43/43；2026-11-16 桌面原生新上下文复验 DONE、最终测试 8/8；首轮失败的两个 worktree/未退役授权已在修复版中安全清理，原 run DONE，见[恢复记录](codex-recovery-20261116.md) |
| 独立 Codex CLI | 0.169.0-alpha.11.1 / 6bff844：四组新运行全覆盖并行、rebase/冲突、返回丢失注入、停止接管、旧授权拒绝、退役/清理，均DONE；六实例退役、零任务资源遗留，见[完整验收](codex-cli-full-6bff844-20261116.md) |
| Claude 真实宿主 | 用户2026-11-16明确暂缓；本次未找到CLI及已检测认证，真实宿主验收未执行，见[状态记录](claude-acceptance-status-20261116.md) |
| 部署 | 用户明确暂不处理，尚未集成部署器 |

当前不能宣称 Claude/Codex 两平台全面验收完成。Codex 桌面与独立CLI按各自范围已通过；Claude 已由用户明确暂缓、真实验收未执行。只在用户明确恢复后继续其环境准备及验收，不能把缺少资源当作清理通过。

最新修复针对 Codex completed/interrupted 线程仍可恢复、无法证明永久关闭的问题。`scripts/lib/codex-retirement.mjs` 核验原始 JSONL 中直接控制器、同根 session、绑定时间窗、真实查询和工具排空，产生 `RETIRED` 授权退役；dispatch/lifecycle/runtime 在清理、释放、接管、集成、完成时复查证明。它不是线程删除，退休实例禁止恢复；原日志变化必须阻塞。回归位于 `tests/retirement.test.mjs`。路径与主代理集成/清理职责按 proposal.md 第 5 节及运行协议执行；旧布局不再兼容。此前便携摘要的脚本 hash 是历史受测版本，不能用于声称此后代码已通过原生宿主验收。

## Claude 验收暂缓

本次环境检查未找到 PATH/常见位置中的 Claude CLI，也未检测到检查范围内的认证文件/变量；用户随后明确选择暂缓。尚未创建 Claude 验收资源，所有 Claude 真实流程未执行。详细检查范围与恢复条件见[状态记录](claude-acceptance-status-20261116.md)，不修改或合并下述两份 Codex 通过结论。

## 当前已提交版本验收

当前CLI结论以[6bff844完整验收](codex-cli-full-6bff844-20261116.md)为准：四组全新运行均DONE、六个原生实例RETIRED，任务worktree/分支/未退役授权合计0，各根目录为空。原日志hash和包32文件清单均核对，临时认证已移除。锁竞争、cmd/commit引号等纠正已记录；不把它写成无纠正、全局孤儿为0或Claude已验收。下述较早基础验收及恢复保持各自历史范围。

较早独立CLI基础运行 `bc66f518-d8e0-4784-bcc7-e8217e7a4629` 已在隔离配置/临时仓库中达到 DONE；任务 worktree/分支/未退役授权均为0。它以104824e为受测提交，有命令转义纠正、临时 worker-cli.mjs 及一次协调消息辅助，不能称为无辅助；认证副本已移除，详见[CLI记录](codex-cli-acceptance-20261116.md)。此结论独立于下述桌面运行。

提交 addef8c 的全新临时运行 `68a501dc-6d99-40a0-ac9d-0fbdbceb7bc5` 已从派发至 finish 完整通过。最终 worktreeRoot 为空、任务分支 0、未退役授权 0，两实例 RETIRED，原日志 hash 未变，详见[最新记录](codex-acceptance-addef8c-20261116.md)。下述旧现场恢复仅为历史，不表示当前仍有已知遗留，也不代表旧提交本身通过。

## 历史CLI边界验收与修复恢复

390960a原边界验收的conflict功能通过但退役失败，后来以当时未提交修复恢复三组DONE，见[恢复记录](codex-approval-recovery-20261116.md)。该修复已提交为6bff844，并已完成上文四组从头验收；不得继续把“修复提交后尚待复验”当作当前状态，也不得把成功回写为390960a原提交通过。Claude继续暂缓。

## 历史退役恢复

提交 228c5e5 的后续真实验收曾有一个 b 任务因前置脚本失败而无法退役；现已用未提交修复经真实日志核验、安全 cleanup，原运行 DONE，任务 worktree/分支/授权均为 0，见[后续恢复记录](codex-predispatch-recovery-20261116.md)。原提交失败事实保留，不能将修复后的成功外推为该提交本身通过。

## 当前遗留现场与派发约束

创建 worker 必须显式使用全新上下文；当前工具为 `fork_turns="none"`，不得沿用默认继承。原实例 rebase 继续恢复同一实例，退休后禁止恢复。首轮 run `397e8a60-b840-4ad6-a7d7-0886a5d8af1a` 的两个遗留 worktree/任务授权已由修复版通过真实退役与 cleanup 清理，原 run DONE，见[恢复记录](codex-recovery-20261116.md)。此前未清理计数保留为历史快照，不能覆盖恢复后的状态。缺原日志、目录或宿主证明时保持阻塞，不强制清理。

## 新设备接续

1. 获取包含本文件的提交及此前历史；只有旧设备本地 commit 不等于已传到新设备。不要只复制忽略目录或聊天摘要。
2. 安装/确认 Node.js 22+ 和 Git，核对工作区及宿主版本、当前 `--help`。Agent 脚本使用内置模块；如维护脚本缺依赖，按根 README 使用 `npm install --ignore-scripts`，不自动运行联网升级或部署。
3. 从仓库根目录执行以下检查，记录本设备的真实输出。失败先定位，不把旧设备结果作为本次结果。

```powershell
git status --short
git log -5 --oneline
node --version
git --version
node --test agents/agent-worker/tests/*.test.mjs scripts/upgrade/init.test.mjs scripts/deploy/deploy.test.mjs
```

4. Claude验收已暂缓，只有用户明确恢复后才重新检查CLI/认证并继续，不自动安装或登录。CLI边界场景已在6bff844完成新运行验收，按[完整范围](codex-cli-full-6bff844-20261116.md)核对；新设备、后续版本或权限变化仍须重新验收；新设备/版本或权限变化时重新验证独立 CLI，不能沿用本机结论。均只在新临时仓库和隔离配置目录中操作。主会话规则和 worker 声明加载方式见包内 `codex/`、`claude/`。实际派发、查询、停止、回报使用宿主原生工具，不能以脚本模拟替代。
5. 记录重复派发、遗留授权/写入者、保留线程、worktree 和人工介入；停止后接管与旧 attempt 重放必须实际执行。创建返回丢失明确标注故障注入边界；不能夸大为真实网络丢包。

旧 CLI 为 0.166.0-alpha.6；曾遇到 `--ephemeral` 缺父 rollout、旧 `-s workspace-write` 在托管配置下无效、PowerShell 及自动审批受限。隔离配置的受限可写临时根与系统 cmd.exe 曾使部分路径前进，最终审批服务超时仍阻塞。这是旧版本历史阻塞，本次0.169.0-alpha.11.1的辅助验收已通过，不能继续标为当前阻塞；新宿主仍须重新判断能力；不要改真实用户配置或绕过审批。

`.agents/`、上游技能镜像、`.review/`、node_modules 等可能未进入 Git。仓库有 Skill 文件不代表新会话已登记。依据实际技能目录核对 dev-requirement/dev-debug/reviewer 及依赖；缺少必要入口就报告具体阻塞，不伪造技能调用。新设备安装或部署不在本次交接操作中自动执行。

## 证据与运行状态的迁移边界

[便携验收摘要](evidence/codex-desktop-summary.json) 保留旧设备独立审计计数与受测脚本 SHA-256；它是历史摘要，不替代退役所需的原始日志。验收表中的 commit 是临时夹具仓库提交，不属于本源码仓库历史。

旧设备临时验收根为 `agent-host-acceptance-pk0k4gi4`，原始用户会话日志未纳入仓库；不要提交凭据、认证文件或完整用户日志。四个正式桌面运行已 DONE；早期独立 CLI 失败现场另留诊断，不应假报已清理。Git common dir 的运行状态、原生线程 ID 与日志路径无法凭源码恢复。新设备从新 run 开始；缺少原日志时不能把旧实例标成 STOPPED、重新退役或强行接管。宿主全局未知孤儿数仍未知。

可直接交给新设备 AI 的提示词：

```text
读取 AGENTS.md 和 docs/TK-20261105-agent-task-orchestration/handoff.md，沿用已批准 B1–B37 和方案 B。先核对工作区与本设备能力，重跑自动回归，按桌面与独立 CLI 的各自验收范围重验本设备，保留 Claude 验收暂缓状态，只有用户明确恢复后继续；CLI 未覆盖场景按另行授权范围执行。仅使用临时仓库和隔离配置，不部署、不改真实用户配置、不自动创建本仓库分支或提交。区分历史证据与本次结果；先定位再修复，持续审查和验证。遇到审批或缺依赖阻塞，记录具体证据，不能用桌面通过或脚本模拟替代。
```
