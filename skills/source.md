# 事实源 — 《我用一条流程，把 5 个 skill 做成一条片》

> 本文件是**唯一数字来源**。视频字幕、封面、标题、口播稿全部从它派生。
> 任何产物里出现的数字，必须能在这里找到原值。改数字只改这里，其余产物重跑。
> 抓取时点：2026-12-11（star/安装量均为该时点实测值）。

---

## 0. 概念定义（全片复用，不得改写含义）

- **Skill** = 一个文件夹 + `SKILL.md`。
- `SKILL.md` 的 YAML frontmatter 里，`name` + `description` 是**唯一必需字段**。
- Agent 启动时**只看 description**（约 **100 token**），命中后才按需加载正文与附件 → 这叫**渐进式披露**。
- 推论（全片核心论点之一）：**description 写得准不准，决定这个 skill 到底会不会被用。**

---

## 1. 五件套（原始数据）

| # | 仓库 | Star | 许可证 | 一句话定位 | 装它的理由（省掉的活） |
|---|------|------|--------|-----------|----------------------|
| 1 | `anthropics/skills` | **207k** | Apache 2.0 | 官方标准 + 文档四件套 | 出 docx / pdf / pptx / xlsx，官方明说这就是 Claude 出文件功能背后的实现 |
| 2 | `obra/superpowers` | **336k** | — | 完整开发方法论（**15 个 skill** 组成流水线） | 从零做项目时，防止 AI 乱写 |
| 3 | `Graphify-Labs/graphify` | **160k** | — | 把任意文件夹变成可查询知识图谱 | 陌生大代码库里不用人肉 grep |
| 4 | `Nutlope/hallmark` | **69k** | MIT | 反 AI 味的前端设计 skill | 交付的页面能直接看（**50 套主题** + 硬性 Floor + lint） |
| 5 | `VoltAgent/awesome-agent-skills` | **38k** | — | **1497+** skill 的目录 | 不确定装什么时，先在这里查 |

补充（同梯队，不进正片，仅备查）：
- `heydamir/unslop` ★29k —— 把已有烂 UI 逐层返工
- `OthmanAdi/planning-with-files` ★28k —— 崩溃可恢复的**文件式**长任务计划
- `K-Dense-AI/scientific-agent-skills` ★60k —— 177 个科研 skill
- `wshobson/agents` ★43k —— 一份 Markdown 生成多 harness 的 **199 agents / 185 skills**

---

## 2. 每个 skill 的「硬规则」与「代价」（片子的可信度锚，不可美化）

### ① anthropics/skills — 代价与踩坑
- `pdf` 的 ReportLab 内置字体**没有 Unicode 上下标字形** → `H₂O` 会渲染成**黑方块**，必须改用 `<sub>` / `<super>` 标签。
- 表格提取：**pdfplumber 比 pypdf 强**，再转 DataFrame 落 Excel。
- `frontend-design` **安装量 1.2M，全库第一**。
- 全库 **22 个 skill**。
- 唯一带**量化评估**的元技能是 `skill-creator`（跑 eval、算方差）。要写自己的 skill，从这里抄。

### ② obra/superpowers — 硬规则与代价
- **硬规则**：小改动也走完整流程。
- **代价（必须说）**：**一个小改动也要走完整流程，流程太重。** 这是它最常被抱怨的点。
- 全片要出现的第一处"不好用"表述。

### ③ Graphify-Labs/graphify — 代价
- 代码 AST 抽取**快且免费**；
- 文档 / 论文 / 图片的语义抽取**要对每个文件跑模型**，可能花掉**几十万 token**。
- Windows 踩坑：装完 `graphify` 命令**不认**，要把 `%APPDATA%\Python\Python3xx\Scripts` 加进 PATH；**默认分支是 `v8`，不是 main**。

### ④ Nutlope/hallmark — 代价与硬规则
- **Floor（地板）** = 不可豁免的硬门槛，编号可追溯。举例：
  - 所有颜色与字体必须走 `:root` token（**禁止裸色值**）
  - 禁止 `transition: all`
  - 禁止动画化 width / height / top / left
  - 禁止标题里出现**一个斜体词**
  - `overflow-x: clip` 而非 hidden / 100vw
  - 每个交互元素必须有 `:focus-visible`
  - 每段动画必须有 `prefers-reduced-motion` 兜底
  - **禁止编造指标 / 证言 / logo 墙 / 案例数**
  - 1280×800 首屏必须看到标题 + 一句话 + 主行动；单屏约 **80 词**
- **50 套主题** = 材料（纸、字、色、表面、专属组件、纹理）+ 一张成品页图；构建时**从不重复的主题里发三张给你挑**。
- **sloplint** = 真浏览器 lint（在 Chromium 里渲染后检查机器味特征）。
- **代价（必须说）**：同时装 `hallmark` + `unslop` + `frontend-design` 会**争抢触发权，结果是谁都没吃透**。同类只留一个。
- 依赖：Node 18+；浏览器检查要 `npm i -g puppeteer-core` + Chrome，没装则只跑静态检查。

### ⑤ VoltAgent/awesome-agent-skills — 代价
- README 自带 **Security Notice**，原话：**curated, not audited**。
- skill 里可能有**提示注入、工具投毒、隐藏载荷**。推荐 `Snyk agent-scan` / Agent Trust Hub / SkillSignal **先扫再装**。
- 带 `hooks`（UserPromptSubmit / PreToolUse / PostToolUse）的 skill 是**常驻执行**的，比如 `planning-with-files` 每轮都跑 shell → **读懂 hook 脚本再装**。

---

## 3. 流程骨架（本片要展示的东西本身）

```
事实源(source.md) ── 唯一数字来源
      │
      ├─ 选品三筛(热度可自验 / 代价必须写 / 命令能装上)
      │        └─ 冲突检查(同类只留一个, 并写明为什么)
      │
      ├─ 三段式(省掉的活 → 硬规则(一条) → 代价(最后, 不美化))
      │
      ├───→ 视频  字幕权威源 = 成品音频
      ├───→ 封面  缩略图可读; 主标题两行内
      └───→ 标题  写"你因此免费得到什么" + 一个具体损失/反常识
      │
      └─ 五质检: 数据一致 / 代价在场 / 陌生人十分钟装得上 / 冲突已排 / 链接活性
              │
              └─ 回写: 安装命令 · 通用模板 · 踩坑
```

**选品三筛（判据原文）**

| 判据 | 问什么 | 不满足就淘汰 |
|------|--------|-------------|
| 真实热度 | star / 安装量是抓取时点的实测值吗 | star 低可以，但必须有一项**观众 30 秒内能自己验证**的替代数据 |
| 有明确代价 | 它有什么副作用（token 花费、安装冲突、权限风险） | 只有优点、没有代价的内容不会有人转发 |
| 可复现 | 能不能给出具体命令，让人**十分钟内装上** | 只能夸、装不上的，等于没有推荐价值 |

**三段式模板（顺序不能换）**：`它替你省掉的活` → `它的硬规则（一条就够）` → `它的代价`

**核心结论（片尾落点）**：先立事实源，代价不能删，同类只留一个，字幕跟着音频走。

---

## 4. 安装命令（片中要出镜的真实命令）

```bash
npx skills add <owner>/<repo>          # 当前项目
npx skills add <owner>/<repo> -g       # 全局
npx skills add <owner>/<repo> --agent claude-code|cursor|codex|opencode|github-copilot
npx skills add anthropics/skills/pdf -g   # 只装一个
```

**跨 harness 路径对照表（全片最实用的一张表）**

| 工具 | 项目内路径 | 全局路径 |
|------|-----------|---------|
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex | `.agents/skills/` | `~/.agents/skills/` |
| Cursor | `.cursor/skills/` | `~/.cursor/skills/` |
| Gemini CLI | `.gemini/skills/` | `~/.gemini/skills/` |
| GitHub Copilot | `.github/skills/` | `~/.copilot/skills/` |
| OpenCode | `.opencode/skills/` | `~/.config/opencode/skills/` |

---

## 5. 数字白名单（字幕里允许出现的全部数字）

207k · 336k · 160k · 69k · 38k · 1497+ · 22 个 · 15 个 · 50 套 · 1.2M · 100 token · 80 词 · 1280×800 ·
2（点评分镜机制：三件套 → 一段，不给每类打星）· 五（质检条数）· 三（三段式）· 四（视频里讲的坑数）

> 任何不在这个白名单里的数字，**不许进字幕**。
