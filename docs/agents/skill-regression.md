# 技能回归

在修改 `skills/` 下自有技能时阅读。契约以该技能的 `SKILL.md` 和现有 `references/` 为准。

`skills/**/test-prompts.json` 被 Git 忽略。它是场景清单，不是测试运行器。文件缺失时按技能契约准备隔离场景。只改到的范围要验证；清单存在不等于已经跑过。

## doc-helper

修改 doc-helper 时，先核对 [SKILL.md](../../skills/doc-helper/SKILL.md)、[语言路由](../../skills/doc-helper/references/language-routing.md)、四组语言规则、共用行内注释及 README 指南。按本轮改动选择隔离场景，保留以下回归能力：

| 场景 | 验收重点 |
| --- | --- |
| 语言与风格 | JS/TS 模块变体、Java、Python、C/C++ 混合模块逐文件路由；覆盖 `.h` 歧义与共享头文件、既有风格保留、缺省格式及新增注释语言优先级 |
| 输出与范围 | 单文件、仅符号文档、仅行内注释、指定符号或区域均不越界；读取周边代码不授权修改 |
| 错误与返回语义 | 区分 JS/TS 同步抛错、异步拒绝与捕获返回，Java 异常完成，Python yield/await，C 返回码及 C++ 借用生命周期 |
| 受保护内容 | 保留运行配置型 Python docstring、有效注释、工具指令、宏续行、暂存内容和用户改动 |
| README | 局部英文 README 保持语言、无关章节与源码；Ruby/Rust 可供 README-only 取证，不因未支持代码注释而误报跳过 |
| 完成状态 | 请求修改 Ruby/Rust 代码注释时跳过并报告部分完成；同文件仍有必需符号未解决也算部分完成；已检查且足够的目标不算遗漏 |
| 验证与环境 | 环境缺失、第三方取证不可用和原有失败分别报告；不自动安装、改配置或强制调用编码技能；检查通过不能掩盖未处理目标 |
| 重复执行 | 在相同输入与范围下再次处理，准确文档不因措辞或排序产生新差异 |

记录实际编辑、已执行检查、未执行项和环境阻塞。场景清单不是运行器，静态检查或走查不能代替真实隔离执行。

## 其他技能

- 精简 dev-requirement / dev-debug 时，只保留依赖调用参数、返回验收和本技能的编排覆盖；不引用依赖内部步骤号或复述其算法。核对 auto / never、仅文档交付、续跑、依赖阻塞、执行方式、范围、实验恢复及最终证据仍有明确归属。
- 修改 agenter 时核对其 4 份 references。按 [acceptance-scenarios.md](../../skills/agenter/references/acceptance-scenarios.md) 检查零参数默认授权、根目录和成员扫描覆盖、三态交付、依赖加载、三个写作节点、局部更新和全文替换、只读大纲、写前变化、任务引用与重复执行。必需的写入或检查失败不能降为普通缺口。静态检查、场景走查和实际运行要分开写。
- 修改 review-helper 时同步核对 4 份 references。隔离回归覆盖限定路径和暂存保护、`self` 已推送改动、只读与版本定位、行为覆盖、环境阻塞及重复执行；委派模式只读返回且不写报告、不派生代理，单独调用仍保留原修复循环。快照验证保留依赖和初始化上下文，核对归档属性影响、成功和失败清理，以及原资源保护。工作区结果不能冒充快照验证。未更新的暂存区不是修复失败。缺口不是通过。
- 修改 reviewer 时核对 review-helper 的范围及 review-handoff.md 交接契约。回归覆盖路径过滤全部版本层、未提交和新增文件、基线失败仍继续独立审查、仅审查及禁写、按需测试/文档、混合反馈和误报反证、修复与验证失败后的独立复审、文档后最终验证、内容变化使证据过期、重复失败无进展停止、暂存保留、必需/条件依赖缺失及独立代理不可用。不得恢复“先重写测试”的固定前置、范围重解释或无限双循环；上游镜像不改。静态检查、场景走查和实际隔离运行分开报告。
  - 部署回归：从含已知缺陷的临时项目显式指定另一目录中部署的 `reviewer/SKILL.md`，运行 `reviewer all`，模拟空登记表且无技能工具。四个必需入口齐全时，独立审查应找到该缺陷。在隔离部署中去掉一个必需入口时，应只报告该项及查找路径。
- 修改 clean-helper 时同步核对 4 份 references。保留默认 `.review/clean-{timestamp}.md` 的清单 → 批准计划 → 结果和验证留档。回归默认报告、续跑复用、指定路径和严格禁写例外。例外不能替换默认能力。其余覆盖文件边界、动作授权、有效测试和用户修改的保留、失败分类及零测试。恢复只撤回本轮负责的改动，并保留暂存和后续编辑。实际触发后才能写成已验证。
- 修改 test-helper 时同步核对 4 份 references。隔离回归覆盖指定范围的修复或补测、无既有测试、有效失败与用户修改保留、契约不确定、环境阻塞、零测试及重复执行。验证命令要覆盖固定 glob、包工作目录、初始化与构建前置步骤。改动隔离逻辑时验证成功和失败清理、环境变量缺失或空值，以及原有资源保护。实现缺陷不能改成正确预期。报告实际测试进程状态。
- grilling-with-docs 从环境工具或会话登记入口加载两项依赖，只锁定明确指定或接受的目标。默认按范围更新并保留无关内容。全文替换要有针对该文档的明确授权。写前重读，以保留后续编辑。词汇表只用根 `GLOSSARY.md`，并保留无关条目。主产物等确认后写入。不可读来源要用替代材料，或获准省略并披露。省略不授权覆盖现有目标。修改时核对两份 references。隔离回归覆盖加载、路径角色、来源恢复、局部更新和全文替换、写前变化及重复执行。
- 修改 commit-helper 时同步核对 3 份 references。类型识别回归覆盖：大修复/小功能、行为保持重构、配套测试/说明/重构归并、同类型目的直接定型、不同类型独立目的的有效占比、原局部平局权重及未覆盖类型的询问、生成内容膨胀、Markdown 执行规则、契约缺失、能力删除与历史回退、用户指定 type、暂存与未暂存范围隔离。既有权重仅用于并列独立意图，不按文件数/原始行数投票，不自动拆分或默认 chore。真实 diff 场景不向执行代理提供预先判定的主次或配套标签；检查旧契约的证据版本，防止未暂存文档污染仅暂存拟稿。独立代理的分类输出与静态走查分开报告。在临时 Git 仓库验证限定范围提交、部分暂存、指定路径已暂存改动、只读总结和拟稿、特殊字符，以及钩子失败或越界阻断。临时 index 验证原暂存条目和工作区保留、失败后环境恢复。不覆盖原 index。多行提交使用 UTF-8 消息文件，核对实际消息、tree 和范围。amend 和 push 的授权以 [git-safety.md](../../skills/commit-helper/references/git-safety.md) 为准。不在本仓库执行测试提交。
- 修改 agent-creator 时同步核对本地 test-prompts.json（Git 忽略）。必须调用已安装的 grilling。产物位于目标项目的 `.agents/skills/agent-<name>/`。配套脚本默认位于项目根 `scripts/`。回归覆盖命名、依赖缺失、增量更新、任务步骤间的数据传递与失败阻断、既有确认复用及隔离验证。创建 Agent 不授权执行其真实业务任务。
- 修改 coding-common 时核对 `SKILL.md` 与 `references/` 下的 `style.md`、`testing.md`、`security.md`、`review.md`。技能自包含：不引用本目录以外的规则文件，不点名外部代理、产品设置或外部文档。静态检查确认目录内没有外部 URL。该技能没有自动测试运行器；场景走查和静态检查要分开写。
- 修改 coding-typescript 时核对 `SKILL.md` 与 `references/` 下的 `style.md`、`testing.md`、`security.md`、`patterns.md`。必须先依赖已安装的 coding-common；TS 缺省只叠加在 `.ts`/`.tsx`/`.js`/`.jsx` 上。技能自包含：不引用本目录以外的规则文件，不点名外部代理、产品设置或会话钩子。静态检查确认目录内没有外部 URL，且正文要求调用 coding-common 而非读取其仓库路径。该技能没有自动测试运行器；场景走查和静态检查要分开写。
- 修改 coding-vue 时核对 `SKILL.md` 与 `references/` 下的 `style.md`、`testing.md`、`security.md`、`patterns.md`。必须先依赖已安装的 coding-common 与 coding-typescript；Vue 缺省叠加在 `.vue` 与明显的 Vue 模块上，`.vue` 内 `<script>` 同时叠加 coding-typescript。技能自包含：不引用本目录以外的规则文件（含 `rules/vue`），不点名外部代理、产品设置或会话钩子。静态检查确认目录内没有外部 URL，且正文要求调用已安装依赖技能而非读取其仓库路径。该技能没有自动测试运行器；场景走查和静态检查要分开写。
- 修改 coding-java 时核对 `SKILL.md` 与 `references/` 下的 `style.md`、`testing.md`、`security.md`、`patterns.md`。必须先依赖已安装的 coding-common；Java 缺省只叠加在 `.java` 上。新语法不超过工程已声明发行版。技能自包含：不引用本目录以外的规则文件（含 `rules/java`），不点名外部代理、产品设置或会话钩子。静态检查确认目录内没有外部 URL，且正文要求调用 coding-common 而非读取其仓库路径。该技能没有自动测试运行器；场景走查和静态检查要分开写。
- 修改 grilling-requirement 时核对 SKILL.md、artifacts.md、examples.md 和 README。公共技能是需求依赖、ID、需求与方案模板、两阶段澄清及方案模式的唯一来源。回归默认 TK、自定义前缀、DR/DD 调用、八位日期与跨午夜固定、非法输入、多任务、冲突、缺依赖、ask 同意/拒绝/未回答、auto 不问生成开关但仍需方案批准、never 不检查 brainstorming 且保留既有方案、生成所需依赖缺失的阻塞返回、历史 ID 续跑、文件存在不等于确认、旧稿无歧义但本轮新增行为的确认与接续编号、未采纳审查建议不入需求、仅重开受影响条目与用户编辑保留。另覆盖模式独立于前缀、非法模式、方案不可读、需求变更保留模式并使旧方案批准失效、当前版本已批准时不重写。静态检查、场景走查与实际隔离执行分开报告。
- 修改 dev-requirement 时核对 `SKILL.md` 与 `references/` 下的 `artifacts.md`、`examples.md`、`implement.md`。文档阶段调用 grilling-requirement（pre-tag=DR、proposal-mode=auto），公共技能检查 brainstorming 并生成同目录 proposal.md，不重复询问是否生成或重复生成方案；编码前另检查 test-driven-development、requesting-code-review、receiving-code-review、verification-before-completion。不得用仓库镜像路径代替登记入口。核对 dr-id 格式 `DR-<YYYYMMDD>-<feature-name>`（大写前缀、八位日期、小写功能名），保留两份文档落点、编号范围及不调用 writing-plans 的约束。回归覆盖三种执行方式、TDD 红绿、未提交及新增文件审查、混合反馈与复审、最终验证、依赖缺失、仅文档分支、批准后变更、自审和环境阻塞。另核对默认文档交付包含需求与方案、用户明确禁止方案时才传 never、方案阻塞不放行编码、明确续跑不重复询问、文件存在不等于批准、用户改动保留，以及越界审查建议不阻塞独立的范围内修复。有效失败、零测试、未验证及独立审查缺失不得混称通过。场景清单见 examples.md；静态检查、场景走查和实际隔离执行分开报告。
- 修改 dev-debug 时核对 `SKILL.md` 与三份 references（artifacts、examples、fix）。需求阶段调用 grilling-requirement（pre-tag=DD、proposal-mode=never，缺陷任务），首次、续跑与需求变更回调均禁止询问或生成方案；缺 brainstorming 不阻塞需求，已有 proposal.md 原样保留；修复阶段另检查 systematic-debugging、test-driven-development、requesting-code-review、receiving-code-review、verification-before-completion，使用会话登记入口。保留 `DD-<YYYYMMDD>-<feature-name>` 格式的 dd-id、单份 requirement.md、编号范围及不调用 brainstorming / writing-plans 的约束。按 examples.md 三组场景验证根因调查、有效红绿、实验成功与失败的恢复、用户编辑重叠时保留现场、已有红灯复用、三次失败停止、混合反馈及复审；覆盖三种执行方式、自审披露、未提交和新增文件审查、最终证据、仅文档与依赖缺失、明确续跑、批准后变化及用户改动保留。场景清单不是运行器；实际隔离执行、静态检查、走查和阻塞分开报告，未验证不能宣称通过。
- 修改 subagent-driven-development1 时核对 `SKILL.md`、三份 prompt 模板和 `references/`。用户点名了计划文件但读不到时，只输出「计划文件不存在：<path>」并停止。`sdd-workspace`、`task-brief` 或 `review-package` 非零退出时把命令和 stderr 写入账本且不派发；除缺少 bash 时的 `review-package` 替代写法外，仍失败则按停止条件 4 停下。非 DONE 按失败表处理，BLOCKED 不换条件重试同一模型。没有点名计划文件时调用已安装的 brainstorming，不读取仓库路径。终审调用已安装的 requesting-code-review。计划工作区在 `<repo-root>/.works/sdd/`。终审干净后给出合并、PR 或保留分支并等待选择。该技能没有自动测试运行器；场景走查和静态检查要分开写。

完成标准：上面与本次改动对应的场景已经在隔离环境执行，或报告写明哪一项未执行以及原因。
