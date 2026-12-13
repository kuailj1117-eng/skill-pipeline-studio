# 配音方案：edge-tts + DSP

## 为什么不用系统 TTS

`Microsoft Huihui Desktop`（SAPI）和 OneCore 的三个语音都是**拼接式/轻量神经**，中文听起来像二十年前的导航。放在一条讲 AI 工具的视频里，音质本身就是反证。

## 为什么不用 ElevenLabs / OpenAI TTS

`@remotion/elevenlabs` 和 `@remotion/openai-whisper` 这两个包**不含生成能力**：它们只是把 API 返回的转录转成 Remotion 字幕。要真生成语音还是得自己调 API 并持有 key，而且会消耗额度。

## 为什么是 edge-tts

`edge-tts` 用的是微软 Edge 浏览器的在线朗读接口（Azure 神经语音同源）：

- **免 key、免额度**，只需网络
- 中文有 8 个神经语音，自然度接近商用 TTS
- 支持 `rate` / `volume` / `pitch` 三个维度实时调节
- 有 Python 包（`pip install edge-tts`），一行调用

听感上「有感情、带淡淡人机感」——正是讲解类视频需要的质感：不假，也不机械。

## 语音选择

`zh-CN` 共 8 个：

| ShortName | 性别 | 人设 | 适配 |
|---|---|---|---|
| `zh-CN-YunxiNeural` | 男 | Lively, Sunshine | ★ 技术口播首选，年轻不油 |
| `zh-CN-YunyangNeural` | 男 | Professional, Reliable | 新闻播报感，最稳但偏正式 |
| `zh-CN-YunjianNeural` | 男 | Passion | 有情绪张力，适合喊台词 |
| `zh-CN-YunxiaNeural` | 男 | Cute | 偏低幼 |
| `zh-CN-XiaoxiaoNeural` | 女 | Warm | 温和亲近，讲解感强 |
| `zh-CN-XiaoyiNeural` | 女 | Lively | 活泼 |
| `zh-CN-shaanxi-XiaoniNeural` | 女 | Bright | 方言腔 |
| `zh-CN-liaoning-XiaobeiNeural` | 女 | Humorous | 方言腔，喜剧感 |

本片用 `zh-CN-YunxiNeural`。

## DSP 链

合成只是第一步。原始 edge-tts 输出偏薄、偏亮，必须过一遍：

```
highpass=f=88                      切掉 88Hz 以下的低频轰隆
equalizer=f=2600:t=q:w=1.1:g=4.5   2.6kHz 存在感/咬字清晰度 ← 最关键
equalizer=f=180:t=q:w=1.0:g=2.0    补胸腔厚度，避免只有齿音
acompressor=threshold=0.05:ratio=7:attack=2:release=90
                                   把每个字压成一样响，像贴着麦说话
volume=1.9                         提整体电平
alimiter=limit=0.95:level=false    限幅，防止削波
aresample=48000                    统一到 48k
```

**2.6kHz 那段是灵魂**。去掉它，声音立刻变成「隔着一层布」。

`storm_short`（喊台词场景）用的是 `g=5.5` + `volume=2.6` + `ratio=9`，讲解口播要收敛一些。

## 时长自适应

神经语音自然语速约 **4.1 字/秒**（`rate=+8%`）。分镜时长如果按 5.4 字/秒倒推，会装不下。

脚本的解法是逐档提速：

```python
RATE_STEPS = [8, 15, 22, 30, 38, 45, 52, 60, 70]

for rate in RATE_STEPS:
    合成整段 → 拼接（句间 0.24s 停顿）→ 量长度
    若 ≤ 目标 - 60ms：采用，跳出
全部失败：ffmpeg atempo 整体压缩（不改音高）
```

**绝不裁剪**。裁掉的不是空白，是话。

## 电平规范

| 指标 | 目标 | 本片实测 |
|---|---|---|
| 单段峰值 | -1.5 dBFS | -1.5 dBFS ✓ |
| 整体响度 | -14 ~ -16 LUFS | -16.9 LUFS ✓ |
| 真峰值 | ≤ -1 dBFS | -4.0 dBFS ✓ |
| LRA | < 4 LU | 2.7 LU ✓ |

抖音口播标准区间是 -14 ~ -16 LUFS，落在里面即可。

## 已知取舍

各段语速会不一致（`+8%` 到 `+45%`），因为总时长被定死在 128.1s 而各段文字密度不同。

要彻底解决，得把全片拉到约 168s 统一用 `+8%` 从容语速——但那样整个 `timeline.ts` 的 `dur`/`from`/`cues` 都要重算，动画节拍全部跟着变。

**正确做法**：时间轴应从真实音频倒推，而不是先定总长再往里塞。`scripts/retime.mjs` 就是干这个的。
