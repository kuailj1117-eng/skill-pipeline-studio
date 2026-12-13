# -*- coding: utf-8 -*-
"""skill-pipeline 配音 v2：edge-tts 逐句合成 + storm_short 同款 DSP 链
—— 按真实语音长度自动卡到分镜，超时则逐级提速重合成，绝不裁词。

输出：
  public/voice/s01..s12.wav   48kHz 单声道 PCM16，每段严格等于分镜 dur
  _tts/edge/segments.json      每段每句的实测时长 + 最终 rate（供 timeline 重算参考）
"""
import asyncio, json, os, subprocess, sys, wave
import numpy as np

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")

ROOT = r"D:\.dsh\ungrouped\skill-pipeline\remotion"
OUTDIR = os.path.join(ROOT, "public", "voice")
TMP = os.path.join(ROOT, "_tts", "edge")
FFMPEG = r"D:\ffmpeg\ffmpeg-8.1.2-full_build\bin\ffmpeg.exe"
if not os.path.exists(FFMPEG):
    FFMPEG = "ffmpeg"
SR = 48000

VOICE = "zh-CN-YunxiNeural"
PITCH = "+0Hz"
VOLUME = "+0%"

BASE_RATE = 8            # 起始 +8%
RATE_STEPS = [8, 15, 22, 30, 38, 45, 52, 60, 70]
GAP = 0.24               # 句间停顿
HEAD_SHARE = 0.32        # 富余时间给头部的比例

# 与 storm_short 同款 DSP
DSP = ("highpass=f=88,"
       "equalizer=f=2600:t=q:w=1.1:g=4.5,"
       "equalizer=f=180:t=q:w=1.0:g=2.0,"
       "acompressor=threshold=0.05:ratio=7:attack=2:release=90,"
       "volume=1.9,"
       "alimiter=limit=0.95:level=false,"
       "aresample=48000")

# (id, 目标秒, [句子...])
SEGS = [
    ("s01", 6.20, ["我把我做视频的整个过程，做成了一条流水线。",
                   "现在，我拿它本身，做一条视频。"]),
    ("s02", 11.90, ["整条流水线只有一个可信来源，就是这一个文件。",
                    "所有 star 数、所有命令、所有踩坑，都写在里面。",
                    "视频、封面、标题，全部从它派生。",
                    "它里面没有的数字，一个字都不许出。"]),
    ("s03", 11.50, ["一个 skill 值不值得进内容，我只看三件事。",
                    "热度能不能被你自己验证；它有没有一个真正的代价；以及，陌生人在十分钟里能不能装上。",
                    "三条缺一条，直接淘汰。"]),
    ("s04", 7.30, ["这一次，真的值得一提的有五个。",
                   "三十八万，六十九万，十六万，三十三万六千，还有二十万七千。"]),
    ("s05", 11.90, ["第一个，官方的文档四件套。",
                    "它替你省掉的活是：你永远不用再手写 Office 解析。",
                    "硬规则只有一条——上下标必须用标签，不能靠字体。",
                    "代价是，它自己踩过这个坑，黑方块。"]),
    ("s06", 14.30, ["第二个是整套开发方法论，十五个 skill 串成一条流水线。",
                    "它替你省掉的活是：从零做项目时，AI 不会乱写。",
                    "硬规则是，每一步都不许跳。",
                    "代价也在这里——改一行代码，它也要你走完全程。这条流程，是真的重。"]),
    ("s07", 14.50, ["第三个，把任意文件夹变成可以提问的图谱。",
                    "它替你省掉的活是：陌生的大代码库，不用人肉一行行看。",
                    "硬规则是，代码走语法树，不要钱。",
                    "代价在别处——文档和论文要一个个过模型，可能烧掉几十万 token。"]),
    ("s08", 14.30, ["第四个，反 AI 味的页面设计。",
                    "它替你省掉的活是：交出去的页面，第一次就能看。",
                    "硬规则叫地板，不可豁免：禁止编造数据，禁止裸色值，禁止拿 emoji 当图标。",
                    "代价是——它和同类工具会抢触发权。同类，只留一个。"]),
    ("s09", 14.00, ["第五个是目录，一千四百九十七个 skill，全部手挑。",
                    "它替你省掉的活是：不知道装什么的时候，你有地方查。",
                    "硬规则写得非常诚实：手挑，但没有审计。",
                    "所以装之前，先扫一遍。带钩子的，先读脚本再装。"]),
    ("s10", 8.70, ["这一条，是整条流程里最容易被无视的一条。",
                   "同类的 skill 只能留一个。你都装上，它们会抢触发权，最后一个都不生效。"]),
    ("s11", 8.70, ["发布之前还有五道门。",
                   "数据一致，代价在场，陌生人十分钟能装上，冲突已经排掉，链接还活着。",
                   "五条全过，才叫做完。"]),
    ("s12", 4.80, ["先立事实源，代价不能删，同类只留一个，字幕跟着音频走。"]),
]


def run(args):
    p = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode != 0:
        print(" ".join(map(str, args)))
        print((p.stderr or "")[-2500:])
        raise SystemExit(1)
    return p


async def tts(text, mp3, rate):
    import edge_tts
    # 语速按百分比字符串给；炮制"提速"用 rate，不改 pitch 以免变调
    await edge_tts.Communicate(
        text, VOICE, rate=f"+{rate}%", volume=VOLUME, pitch=PITCH
    ).save(mp3)


def dsp(mp3, wav):
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-i", mp3,
         "-af", DSP, "-ac", "1", "-ar", str(SR), wav])


def read_wav(p):
    with wave.open(p, "rb") as w:
        n = w.getnframes()
        return np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0


def wav_dur(p):
    with wave.open(p, "rb") as w:
        return w.getnframes() / w.getframerate()


def trim_silence(a, thr=0.006, pad=0.02):
    """掐掉首尾静音，但保留 pad 秒余量，避免咬掉气口"""
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a
    s = max(0, idx[0] - int(SR * pad))
    e = min(len(a), idx[-1] + int(SR * pad))
    return a[s:e]


def fade(a, fin=0.008, fout=0.030):
    n = len(a)
    fi = min(int(SR * fin), n)
    fo = min(int(SR * fout), n)
    if fi > 0:
        a[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    if fo > 0:
        a[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    return a


async def synth_lines(sid, lines, rate):
    """用给定 rate 合成整段，返回 (拼接数组, 各句时长列表)"""
    pieces, durs = [], []
    for i, ln in enumerate(lines):
        mp3 = os.path.join(TMP, f"{sid}_r{rate}_l{i+1}.mp3")
        wav = os.path.join(TMP, f"{sid}_r{rate}_l{i+1}.wav")
        if not (os.path.exists(wav) and os.path.getsize(wav) > 2000):
            await tts(ln, mp3, rate)
            dsp(mp3, wav)
        a = trim_silence(read_wav(wav))
        fade(a)
        pieces.append(a)
        durs.append(len(a) / SR)
    gap = np.zeros(int(SR * GAP), dtype=np.float32)
    out = []
    for i, a in enumerate(pieces):
        out.append(a)
        if i < len(pieces) - 1:
            out.append(gap)
    return np.concatenate(out), durs


async def synth_seg(sid, target, lines):
    need = int(round(target * SR))
    chosen = None
    for rate in RATE_STEPS:
        full, durs = await synth_lines(sid, lines, rate)
        body = len(full)
        print(f"  {sid} rate+{rate}% 语音 {body/SR:.2f}s / 目标 {target:.2f}s", flush=True)
        if body <= need - int(SR * 0.06):      # 至少留 60ms 呼吸
            chosen = (rate, full, durs, body)
            break
    if chosen is None:
        rate, full, durs, body = chosen = (RATE_STEPS[-1], full, durs, body)
        # 极限兜底：整体时间压缩（不改音高）
        ratio = min(1.0, (need - int(SR * 0.06)) / body)
        tmp_in = os.path.join(TMP, f"{sid}_speed_in.wav")
        tmp_out = os.path.join(TMP, f"{sid}_speed_out.wav")
        with wave.open(tmp_in, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes())
        atempo = 1.0 / ratio
        run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-i", tmp_in,
             "-af", f"atempo={atempo:.4f},aresample=48000", "-ac", "1", "-ar", str(SR), tmp_out])
        full = read_wav(tmp_out)
        durs = [d * ratio for d in durs]
        print(f"  {sid} [fallback] atempo {atempo:.3f}", flush=True)

    rate, full, durs, body = chosen
    pad = need - len(full)
    head = int(pad * HEAD_SHARE)
    tail = pad - head
    full = np.concatenate([np.zeros(head, dtype=np.float32), full,
                           np.zeros(tail, dtype=np.float32)])
    assert len(full) == need, (sid, len(full), need)

    pk = float(np.abs(full).max())
    if pk > 0:
        full *= (10 ** (-1.5 / 20)) / pk

    out = os.path.join(OUTDIR, sid + ".wav")
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f"  [ok] {sid}.wav {wav_dur(out):.2f}s  rate=+{rate}%", flush=True)
    return {"id": sid, "target": target, "rate": rate,
            "line_durs": [round(d, 3) for d in durs],
            "head": round(head / SR, 3), "tail": round(tail / SR, 3)}


async def main():
    os.makedirs(OUTDIR, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    want = [a for a in sys.argv[1:] if a.startswith("s")]
    meta = []
    for sid, dur, lines in SEGS:
        if want and sid not in want:
            continue
        print(f"--- {sid} ---", flush=True)
        meta.append(await synth_seg(sid, dur, lines))

    path = os.path.join(TMP, "segments.json")
    old = {}
    if os.path.exists(path):
        try:
            old = {x["id"]: x for x in json.load(open(path, encoding="utf-8"))}
        except Exception:
            old = {}
    for m in meta:
        old[m["id"]] = m
    json.dump([old[k] for k in sorted(old)], open(path, "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)

    print("\n===== 汇总 =====")
    for m in meta:
        print(f"{m['id']}  目标 {m['target']:.2f}s  rate=+{m['rate']}%  "
              f"句长 {m['line_durs']}  头 {m['head']}s 尾 {m['tail']}s")
    print(f"meta -> {path}")


if __name__ == "__main__":
    asyncio.run(main())
