# skill-pipeline-studio

> 我用一条流水线，把 5 个 skill 做成一条片。
> 从事实源到成片：选品三筛 → 三段式 → 12 分镜 → 163 句口播 → 4:3 / 3:4 封面 → 五质检

![封面](assets/covers-light/cover-4x3.png)

## 这是什么

一个可以复用的视频生产流水线。核心只有一句话：

> **先立事实源，代价不能删，同类只留一个，字幕跟着音频走。**

它把「找 5 个 GitHub skill → 做成一条视频 → 出封面和标题」变成一套机械动作：所有数字只有一个来源，所有产物都从它派生，任何一环出问题都能定位到具体环节。

## 为什么需要它

做技术推荐类视频，最容易翻车的不是剪辑，是**数据失真**：star 数随口说、安装命令凭记忆、缺点只说好听的。观众一旦验证到一处错，整条片的可信度就没了。

所以第一件事不是写脚本，是立一份**事实源**。它是一份 Markdown，写着每个仓库的 star、许可证、省掉的活、硬规则、代价。之后所有产物都只从它派生，任何数字都能在原表里查到原值。

## 产物

| 文件 | 规格 | 说明 |
|---|---|---|
| `assets/media/skill-pipeline-edge.mp4` | 128.1s · 1920×1080 · 30fps · AAC 48k | 成片（edge-tts YunxiNeural 配音） |
| `assets/media/skill-pipeline-bgm.mp4` | 同上 | 纯 BGM 版（无人声） |
| `assets/covers-light/cover-4x3.png` | 1440×1080 | 暖米白封面（非黑色系） |
| `assets/covers-light/cover-3x4.png` | 1080×1440 | 暖米白竖版 |
| `assets/covers/cover-4x3.png` | 1440×1080 | 深墨底封面 |
| `assets/covers/cover-3x4.png` | 1080×1440 | 深墨底竖版 |

## 快速开始

### 1. 装依赖

```bash
cd remotion
npm install
```

### 2. 合成配音

```bash
pip install edge-tts
python _edge_voice.py
```

12 段逐句合成 + DSP + 自动卡到分镜时长。脚本会逐档提速重合成，直到语音装进分镜，**绝不裁词**。

### 3. 出成片

```bash
node _render.mjs SkillPipeline out/skill-pipeline.mp4
```

### 4. 出封面

```bash
node _shots.mjs Cover43:110 Cover34:110
```

取第 110 帧（入场动画已稳定、虚线框已跑完一圈的位置）。

## 五质检

1. **数据一致** — 片子里每个数字都能在 `source.md` 找到原值
2. **代价在场** — 每个 skill 都说了它不好用在哪
3. **陌生人十分钟装得上** — 安装命令可复制、路径正确
4. **冲突已排** — 同类只留一个，写明为什么
5. **链接还活着** — 所有仓库 URL 可访问

五条全过，才叫做完。

## 结构

```
skills/           Skill 定义（source.md 事实源、storyboard、voiceover、titles、qa）
scripts/          流水线脚本（retime、count_narration、patch_cues、qa）
remotion/src/     Remotion 源码（timeline / theme / kit / 12 分镜 / 两套封面）
remotion/*.mjs    渲染与单帧导出
remotion/_edge_voice.py   edge-tts 配音合成 + DSP
assets/           成片、封面、配音、BGM
docs/             方法论（流水线说明、踩坑记录）
```

## 许可

代码 MIT。片中提到各仓库的数据为 2026-12-11 实测值，版权归各自作者。
