# 审批前拒绝误判修复与 conflict 宿主恢复（2026-11-16）

后续该修复提交为6bff844，已完成[四组从头真实CLI验收](codex-cli-full-6bff844-20261116.md)。本文仍是390960a原失败及当时修复版恢复的历史记录，不与新运行混算。

## 当前结果与版本边界

conflict 原运行 `b85cbbb0-5867-4deb-b4bd-2d54b76b65cf` 已由修复版经真实宿主核验、安全退役和 cleanup 恢复为 DONE。与原已完成的 lost、takeover 一并复核，三组临时仓库任务 worktree、任务分支和未退役授权均为 **0**，各 worktreeRoot 为空；当前及历史退休 worker 日志 hash 均复核未变。

原受测提交 `390960a52501aa6ab9f58f744576d3d249d34e10` 的边界验收并非全部通过：conflict 真实冲突解决及集成通过，但收尾失败，遗留 worktree/分支/授权各1。此次基于该提交的未提交修复，在新的隔离 approval-recovery-package 中恢复原运行；原受测包及原失败报告保留未改。不能将恢复成功倒写为原提交已完整通过。证据见[恢复摘要](evidence/codex-approval-recovery-20261116.json)。

## 原始边界验收

| 场景 | 原始证据与结果 | 当前状态 |
| --- | --- | --- |
| 真实冲突 | 同行竞争目标提交；原 worker rebase 实际退出1、UU a.mjs，解决冲突并继续，测试4/4、主代理集成通过；退役被拒 | 修复版恢复为DONE |
| 创建返回丢失 | 创建到绑定边界的受控故障注入；保留UNKNOWN预留、第二预留被拒、原生列表找回同一实例，仅创建1个worker | 原提交运行DONE |
| 运行中停止后接管 | 原生interrupt_agent实际previous_status=running，之后interrupted；旧实例原日志退役，新实例attempt2复用同一partial worktree，原文件字节快照一致、marker保留，测试4/4 | 原提交运行DONE |
| 旧授权重放 | 实际重放之前被接受的旧BLOCKED报告，原packet一致，返回Stale attempt | 拒绝通过 |

创建返回丢失不是网络丢包；竞争提交是受控夹具变更，但 Git 冲突和解决实际执行。旧实例退休后未再恢复。独立 Codex CLI 版本为0.169.0-alpha.11.1，任务worker显式使用全新上下文。CLI内部完成派发、实现、原实例rebase、集成、停止与接管，非桌面代办。自动审批线程记录不是任务授权，不据此宣称全宿主线程清空。

## 根因及安全修复

conflict worker的同一exec脚本包含两个顺序await调用：第一条命令正常返回，第二条在进程创建前收到宿主 `exec_command failed: CreateProcess { message: "Rejected(...)" }`。旧适配器按源文本计数2，但只有1份命令结果，误报无法证明排空；cleanup/finish被保护性拒绝。

新逻辑只识别 Script failed 末尾的真实Script error区段，且完整源码必须是受限的 `text(await tools.exec_command(DATA_OBJECT));` 顺序序列。数据参数沿用严格词法限制，拒绝可选/计算调用绕过、动态执行、未知语法和脚本自行throw/打印的拒绝字符串。每个终态只抵扣1个明确未启动请求，其他命令仍需结果或原生完成证明；此前运行中的native/cell/session仍阻断。不从拒绝理由中的文本提取session或完成envelope。

这是对宿主“请求未启动”的证据识别，不是审批授权。不重试原被拒命令、不更改审批策略、不改写日志，也不手工删除现场。对未知拒绝形态、异步失败或不支持源码结构保持保守阻塞。

## 独立 CLI 真实恢复

备份原conflict状态，在相同临时根的独立CODEX_HOME下恢复原CLI控制器，不新建任务worker。直接父控制器重新查询原conflict_a的真实completed状态；修复版核验原始JSONL通过后，CLI主代理实际依次调用case-recovery.mjs的retire、cleanup、finish。最终现场测试4/4，原run返回DONE。lost/takeover退休实例未恢复，原运行日志与历史证明均再次核对。

三组最终提交分别为：conflict `04a650fce0b2869feef2c74c7feb01936350a6da`、lost `030f4489e29d4c7a31fc112cc8956a93ecc3aa72`、takeover `bb156e778a0ce0191286de7339ae06f8d578e4d0`，均属于临时夹具，不属于源码历史。独立审计检查三组状态DONE、只剩各自主checkout、任务引用为0、工作区干净、当前/历史授权均RETIRED及完整原日志hash不变。

## 验证、纠正和未覆盖范围

新增回归先红后绿，覆盖顺序已完成+被拒请求、此前运行会话或未知结果、伪造/通用错误、策略文本中的伪session、一次抵扣上限、native仍运行、worker主动throw伪装及可选计算调用绕过。完整Agent回归61/61、退役专项24/24，0失败/跳过。独立静态审查提出的可选调用安全缺口已补回归修复并复审，未发现新的安全问题；审查者未独立执行宿主流程。

原边界验收曾纠正cmd引号、提交消息及外置审计脚本；失败和重试保留在原日志，不把错误导入或强制退出当有效红灯。用户运行中介入0不表示完全无纠正。原脚本未单独执行preflight，不补写为通过；后续初始化及真实命令检查了Git/Node/权限。

原自动审批明确拒绝了含cmd `&` 串联的测试命令，理由是后台进程风险。该被拒调用未获放行；后续安全替代命令的测试通过不消除历史拒绝记录。本修复没有绕过审批。

Claude验收继续由用户暂缓，未安装、登录或执行；桌面及其他CLI版本/权限模式不外推为本次通过。未改真实用户配置，未部署，未提交源码。恢复期间仅将认证副本临时恢复到隔离目录，CLI恢复进程退出0后已移除，最终独立核对再次确认三组零任务资源、四份当前/历史退休日志hash未变。

证据根名为agent-worker-cli-edgecases-nhk167um：原cli-edge-audit.json、cli-edge-acceptance-report.md和independent-edge-audit.json保留失败快照；conflict/state-before-approval-recovery.json、fixed-approval-proof.json、独立恢复CLI事件流、approval-recovery-audit.json和approval-recovery-report.md记录恢复。便携摘要不含原始用户日志/认证内容，不替代实时证明；临时文件不随Git迁移。线程记录保留，全局未知孤儿数未知。
