# AI Everything — 仓库操作约定

面向编码代理的技能与插件资源仓库。维护脚本使用 Node.js 22+ ES modules。安装、脚本表和技能概览见 [README_CN.md](README_CN.md) / [README.md](README.md)。

## 事实来源

```text
package.json ── scripts/build.mjs          ── .{cursor,codex,claude}-plugin/
skills/      ── scripts/deploy/deploy.mjs  ── harness 或项目目录的资源链接
上游仓库     ── scripts/upgrade/skill.mjs  ── skills/ 中的镜像
上游仓库     ── scripts/upgrade/rule.mjs   ── rules/ 中的镜像
scripts/init.json ── scripts/upgrade/init.mjs ── 当前项目 .agents/skills/（--agent universal，无 -g）
hooks/       ── SessionStart 配置与启动脚本
```

- 元数据与脚本入口以 [package.json](package.json) 为准。技能目录在 [scripts/skills.json](scripts/skills.json)，由 [scripts/upgrade/skill.mjs](scripts/upgrade/skill.mjs) 导出为 `SKILL_SOURCES`。规则目录在 [scripts/rules.json](scripts/rules.json)，由 [scripts/upgrade/rule.mjs](scripts/upgrade/rule.mjs) 导出为 `RULE_SOURCES`。下载与报告在 [download.mjs](scripts/upgrade/download.mjs) 和 [report.mjs](scripts/upgrade/report.mjs)。
- 安装清单在 [scripts/init.json](scripts/init.json)，字段为 `{ skill, repo, name, groups }`，由 [scripts/upgrade/init.mjs](scripts/upgrade/init.mjs) 执行。`repo` 与 `name` 可省略。有 `repo` 时执行 `npx skills add <repo> --skill <skill> --agent universal --yes`；无 `repo` 且有 `name` 时执行 `npx skills add <name> --agent universal --yes`；两者都没有则跳过该条。`--agent universal` 且不加 `-g`，只写入当前项目的 `.agents/skills/`。参数选择复用 [download.mjs](scripts/upgrade/download.mjs) 的 `createArgumentParser` 与 `createSourceSelector`。
- 需求与可选方案由 `grilling-requirement` 维护，ID 为 `<pre-tag>-<YYYYMMDD>-<feature-name>`（默认 TK）。交付前按 `proposal-mode=ask|auto|never` 询问、自动调用 brainstorming 写同目录 proposal.md，或禁止方案；`dev-requirement` 传 DR / auto，`dev-debug` 传 DD / never，只维护后续实现或修复。
- 技能契约以 `skills/<name>/SKILL.md` 及其 `references/` 为准。
- Agent Worker 新任务分支为 `chore/worktree-<runId>-<taskId>`，工作目录为 `<worktreeRoot>/worktree-<runId>-<taskId>`，默认 worktreeRoot 为 `<Git common directory>/agent-worker-worktrees`（自定义外部根须与仓库及 Git 元数据互不包含），状态 namespace 为 `agent-worker`，不再兼容旧布局；集成回目标分支和删除 worktree/任务分支仅由主代理执行。
- Agent Worker 创建子代理须显式使用全新上下文（collaboration 为 `fork_turns="none"`）；2026-11-16 首轮失败的两个遗留 worktree 已经修复版实际退役/清理，接续前读[恢复记录](docs/TK-20261105-agent-task-orchestration/codex-recovery-20261116.md)，旧未清理计数仅是历史快照。
- 退役适配器仅对宿主末尾顶层错误、精确源码位置和受限数据准备前缀证明命令未调用；动态或不明确失败仍阻断。[后续恢复记录](docs/TK-20261105-agent-task-orchestration/codex-predispatch-recovery-20261116.md)中的原运行已 DONE，零遗留计数仅覆盖该运行。
- 桌面宿主已提交版本验收见 [addef8c 复验](docs/TK-20261105-agent-task-orchestration/codex-acceptance-addef8c-20261116.md)：本轮 DONE、任务 worktree/分支/未退役授权均为 0；该范围不替代独立 CLI/Claude 或其他运行的验收。
- 独立 CLI [验收记录](docs/TK-20261105-agent-task-orchestration/codex-cli-acceptance-20261116.md)为0.169.0-alpha.11.1 / 104824e的辅助通过：DONE、零任务资源遗留；不得与桌面结果混算或省略转义/入口辅助，Claude已由用户明确暂缓，真实验收未执行；仅在明确恢复后继续，见[状态记录](docs/TK-20261105-agent-task-orchestration/claude-acceptance-status-20261116.md)。
- 仅严格顺序记录的await命令序列、宿主末尾CreateProcess Rejected终态可抵扣一次未启动请求，不能清除此前运行会话或授权重试。[CLI边界恢复](docs/TK-20261105-agent-task-orchestration/codex-approval-recovery-20261116.md)已核对三组DONE和零任务资源遗留，原提交失败仍保留。
- 最新已提交独立CLI[6bff844完整验收](docs/TK-20261105-agent-task-orchestration/codex-cli-full-6bff844-20261116.md)为四组DONE、六实例RETIRED、零任务资源遗留；保留过程纠正、历史失败/恢复及Claude暂缓边界，不混算版本和run。
- Agent Worker 的 RETIRED 表示有原始宿主日志支撑的任务授权退役，不等于线程已删除；禁止退休后恢复旧实例，原日志变更必须阻断清理/接管，真实验收仍只在临时仓库进行。
- `agents/agent-worker/` 是独立 Agent 资源包，以其 README/运行协议为准，尚未接入部署。schema 2 先预留再创建/绑定，brief 校验接口依赖，分类回报与实例生命周期分开；旧状态显式备份升级，UNKNOWN 不当作停止。改动运行 `node --test agents/agent-worker/tests/*.test.mjs`，Git 写测试只用临时仓库，脚本与宿主验收分开报告。
- `dev-requirement` / `dev-debug` 只维护依赖的调用参数、返回验收及自身编排覆盖，不复述依赖内部步骤或绑定其步骤号。
- 审查编排由 `reviewer` 维护，范围和独立审查交接以 `review-helper/references/` 为准；显性检查点不新增逐轮审批。三个 Superpowers 审查与验证技能保持上游镜像，不在镜像中加入本地流程。
- 自有技能随仓库维护。`.gitignore` 忽略 14 个上游镜像，以及 `.agents/`、`.review/`、`skills/**/test-prompts.json`。不能假设全新检出里有这些路径。
- `commands/`、`rules/` 和 `skills/using-ai-everything/SKILL.md` 当前缺失。部署跳过缺失资源。SessionStart 读不到该技能时输出错误回退文本。

## 易错入口

从仓库根目录执行。

- 只装脚本依赖时用 `npm install --ignore-scripts`。当前没有 `prepare` 脚本；`upgrade:init` 需单独执行，会联网调用 `npx skills`。
- `npm run upgrade:init` 默认按清单顺序安装全部可执行条目，只写入当前项目的 `.agents/skills/`。它使用 `--agent universal`，不加 `-g`，不安装到其他 Agent 目录。`--skill <name>` 可重复，并覆盖 `--<group>` 的并集。缺少 `repo` 和 `name` 的条目会跳过，不中断后续条目。校验失败或某条安装非零退出时，不启动后续条目，退出码为 1。自动化验证用 `node --test scripts/upgrade/init.test.mjs`，不要运行真实 `npx`。
- `npm run deploy` 在缺少 `-t` 时以退出码 1 结束，不创建链接。
- `-t agent` 默认写入 `~/.agents/`（例如 `~/.agents/skills`）。`--mode local` 写入当前目录的同名隐藏目录。`-t project <project dir>` 把现有 `skills/`、`commands/`、`rules/` 直接链到该项目目录。Codex 只链 `skills/`。
- `npm run build` 在单个清单写入失败后仍继续。完成时除退出码外，还要看 `Failed to update` 日志和实际清单差异。
- `skills/**/test-prompts.json` 是场景清单，不是测试运行器。清单存在不等于已验证。
- 仓库里有技能文件，不等于当前会话已安装该入口。依赖缺失时核对会话可调用的技能。

## 边界

### 每次都做

- 以当前文件和调用链核对前提、逻辑和缺口。
- 修改代码或脚本时同步更新 README.md、README_CN.md，以及本文件或下表中受影响的任务文档。保留仍然有效的约束。
- 编辑前看工作区和暂存区，保留用户已有改动。改技能时核对其现有 references。
- 创建或更新 skill 时，必须同步创建或更新该技能目录下的 `README.md`；仅当该 skill 本身被 `.gitignore` 明确排除时豁免。README 面向人类读者，采用中文，措辞简洁但内容充分，说明技能用途、内部流程，以及触发技能或路由到不同流程的提示词与对应行为，让读者能据此明确理解该技能。内容以当前 `SKILL.md` 及其引用文件为准。
- 报告里分开写已执行、未执行和环境阻塞。

### 先确认

- 只在缺少必要授权时提问。本轮和此前会话已经明确的范围直接沿用。
- 创建分支要由用户指定。创建 commit 要由用户要求。
- 扩大任务范围，或全文替换某份受保护文档，要有针对该文档的授权。局部更新不能推出全文替换。

### 硬边界

- 保留用户的暂存内容和后续编辑。本仓库不做测试提交。
- 部署和联网升级的验证只写临时目录，不写入真实用户 harness。
- 只有实际跑过的检查才能写成通过。快照外的工作区结果、零测试、环境阻塞和未执行的恢复场景保持为未验证。

## 按任务阅读

| 何时阅读 | 文档 | 用途 |
| --- | --- | --- |
| 接续 Agent Worker 开发或换设备验收 | [交接入口](docs/TK-20261105-agent-task-orchestration/handoff.md) | 已批准需求、当前进度、历史证据与新设备待办 |
| 修改部署路径、链接去重或部署验证 | [部署](docs/agents/deploy.md) | 目标目录和隔离验证 |
| 修改技能或规则的升级来源、分组、下载方式或报告 | [升级器](docs/agents/upgrade-skill.md) | 共用下载、失败保留和回归 |
| 修改 doc-helper 的注释、README 或交付规则 | [doc-helper 回归](docs/agents/skill-regression.md#doc-helper) | 语言与输出范围路由、符号级完成状态、验证边界 |
| 修改 `skills/` 下其他自有技能 | [技能回归](docs/agents/skill-regression.md) | 对应技能的场景和禁止降级；含 commit-helper 混合意图识别 |

## 完成

- 本轮 diff 只覆盖授权范围。README 两种语言里的同一命令保持一致。本文件不超过 200 行。
- 改动对应的验证已经执行，或明确写成未执行。不为核对文档标题而运行真实部署、联网升级或依赖安装。
- 报告实际结果和遗留问题。用户未要求时不创建分支、不提交。
