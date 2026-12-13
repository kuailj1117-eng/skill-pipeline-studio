# 质检卡（五条硬门槛）—— 发布前逐条打勾

> 依据 `public/source.md` §3 的五质检。任一条不通过就停，不要发。
> 一键跑：`pwsh -File scripts/qa.ps1`

| # | 门槛 | 查什么 | 怎么查 | 结果 |
|---|---|---|---|---|
| 1 | **数据一致** | 字幕/封面/标题里的数字，都能在 source.md 找到原值 | 抽两个数字回查 §1、§5 | ☐ |
| 2 | **代价在场** | 全片至少三处「这个不好用 / 有风险」 | 本片有：superpowers 流程重、hallmark 抢触发权、graphify 烧 token / Windows PATH、awesome `curated, not audited`、PDF 黑方块 | ☐ |
| 3 | **陌生人十分钟装得上** | 给一条命令，陌生账号能跑通 | `npx skills add <owner>/<repo>` 在白名单里；`<owner>/<repo>` 换成实际仓库名 | ☐ |
| 4 | **冲突已排** | 同类只剩一个，且写明为什么不选另外两个 | 本片：留 hallmark（给地板），弃 unslop（给返工）、frontend-design（给风格） | ☐ |
| 5 | **链接活性** | 每个 owner/repo 发布前点一遍，404 就换或删 | anthropics/skills、obra/superpowers、Graphify-Labs/graphify、Nutlope/hallmark、VoltAgent/awesome-agent-skills | ☐ |

---

## 本次自检记录

- **数据一致**：全片出现的 star 数 = 38k / 69k / 160k / 336k / 207k，与 §1 表格逐行一致；「1497+」「50 套」「1.2M」「22 个」「15 个」「几十万 token」均在 §2/§5 可查。
- **代价在场**：五段里每段末尾都是代价，S10 单独一段讲冲突代价 —— 五处，超过要求的三处。
- **可执行**：`npx skills add anthropics/skills/pdf -g` 形式来自 §4；注意 `--agent` 参数可指定 harness。
- **冲突已排**：S10 画面里三块同类卡，两块被划掉，剩一块亮起，并写了舍弃理由。
- **链接活性**：待发布时手点。⚠ 仓库 owner 大小写按 §1 原文，不要改。

---

## 配音/字幕的一致性检查（本次追加）

- 字幕权威源 = **成品音频**，配音稿只是草稿。录完之后必须用真实时长覆盖 `src/timeline.ts` 的 `cues`。
- 本片音频策略：**无 TTS**，只有 BGM + 本人配音；BGM 目标电平 -22 LUFS，人声躲在其上 6–8 dB。
