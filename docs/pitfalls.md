# 踩坑记录

按「现象 → 根因 → 解法」记，全部是这一次真踩过的。

## 1. 人声被硬切，话没念完就断

**现象**：12 段里有 11 段尾部被裁，s08 裁掉 7.79 秒，整句消失。

**根因**：第一版合成器只做了「超出就裁掉」，没做「超出就提速」。神经语音自然语速约 4.1 字/秒，而分镜时长按 5.4 字/秒倒推，天然装不下。

**解法**：逐档提速重合成。

```python
RATE_STEPS = [8, 15, 22, 30, 38, 45, 52, 60, 70]
for rate in RATE_STEPS:
    合成 → 拼接 → 若装得下就停，否则升一档
全部失败 → ffmpeg atempo 时间压缩（不改音高）
```

**教训**：任何「卡时长」的环节，裁剪都是最后手段，压缩才是正解。

## 2. 字幕整段只剩尾句

**现象**：从第 3 个分镜开始，字幕永远显示最后一句。

**根因**：`cueFrames(shot)` 返回的是**全片绝对帧**，但组件被包在 `<Sequence from={...}>` 里，`useCurrentFrame()` 拿到的是**分镜内相对帧**。用绝对帧去比相对帧，`idx` 恒等于最后一句。

**解法**：

```tsx
cues: cueFrames(shot).map((f) => Math.max(0, f - toFrames(shot.from)))
```

**教训**：Remotion 里 `<Sequence>` 的帧号是局部的，任何从全局时间轴传进来的帧值都要减掉 `from`。

## 3. 封面文案变成乱码

**现象**：封面右下角显示 `BGM + 鏈汉閰嶉煶`。

**根因**：`Cover.tsx` 某一版被 GBK 编码污染，UTF-8 中文被当成 GBK 解码再存回。

**解法**：改回 `BGM + 本人配音`，所有源文件统一 UTF-8。

**教训**：Windows 上写中文源文件，一律确认无 BOM 的 UTF-8；PowerShell 里用 `[Console]::OutputEncoding=[System.Text.Encoding]::UTF8`。

## 4. Python 输出中文报 UnicodeEncodeError

**现象**：`UnicodeEncodeError: 'gbk' codec can't encode character '\xab'`

**根因**：Windows 控制台默认 GBK，Python 3.9 的 stdout 跟着用 GBK，遇到 `«»` 或中文引号就炸。

**解法**：脚本头加两行。

```python
import sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")
```

再配 PowerShell：

```powershell
$env:PYTHONIOENCODING="utf-8"
[Console]::OutputEncoding=[System.Text.Encoding]::UTF8
```

## 5. Remotion CLI 渲染报 chromiumOptions undefined

**现象**：直接调 `getCompositions` 或 `renderMedia` 时，报 `chromiumOptions` undefined 或 `serveUrl is undefined`。

**根因**：CLI 内部有一整套 server + browser 的装配顺序，跳过它自己拼装时少传了必填项。

**解法**：手动串完整路径，顺序不能变。

```js
bundle()
  → RenderInternals.prepareServer({ webpackConfigOrServeUrl, port: null, remotionRoot, ... })
  → RenderInternals.internalOpenBrowser({ browser: "chrome", chromeMode: "headless-shell", ... })
  → RenderInternals.internalGetCompositions({ serveUrl: server.serveUrl, puppeteerInstance: browser, server, ... })
  → renderStill / renderMedia
```

**教训**：绕过 CLI 不是「少传参数」，而是要照着它的顺序把每个中间对象都造出来。

## 6. 配音听感发闷，像隔层布

**现象**：神经语音合成出来清晰度够，但一听就是「机器在念」。

**根因**：缺了 2.6kHz 存在感频段。人声的咬字清晰度主要落在这里，缺了就发闷。

**解法**：DSP 链里补上。

```
equalizer=f=2600:t=q:w=1.1:g=4.5
```

`storm_short` 里用的是 `g=5.5`（那是喊台词的场景），讲解口播用 `g=4.5` 更自然。

**教训**：TTS 音质的最后 30% 不在模型，在 EQ。

## 7. 各段语速不统一

**现象**：同一部片子里，s01 是 `+8%` 的从容，s08 是 `+45%` 的急促，观众能听出「速度突变」。

**根因**：总时长被 `timeline.ts` 定死在 128.1s，而各段文字量/时长比不一致，只能靠逐段提速硬装。

**解法（未采用，作为取舍记录）**：把全片拉到约 168s，统一用 `+8%` 的从容语速，重算整个 `timeline.ts` 的 `dur`/`from`/`cues`。

**教训**：时间轴应该**从真实音频倒推**，而不是先定总时长再往里塞。`retime.mjs` 就是干这个的，但这轮没用上。

## 8. 系统内存被无关渲染进程吃光

**现象**：TTS 报 `MemoryError`，PIL 报 `DLL load failed while importing _imaging: 页面文件太小`。

**根因**：另一个项目（`D:\OpenMontage\projects\qi-feng-le`）的 `relay_stage.py` 被外部循环拉起上千个进程，合计吃掉 10GB；页面文件设为自动伸缩（`PagingFiles: 0 0`），扩得慢就跟不上。

**解法**：强制清进程。

```powershell
Get-Process python | Where-Object { $_.Path -like "*anaconada*" } | Stop-Process -Force
```

**教训**：`MemoryError` 不一定是自己的代码漏了，先看系统 free RAM 和进程数。判断「是否真在渲染」看两件事：有没有 `ffmpeg` 进程、产物文件在不在增加。
