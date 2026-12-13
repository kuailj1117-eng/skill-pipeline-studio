import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { C, FONT_MONO, FONT_SANS, GRAD_GOLD, clamp01 } from "../theme";
import { Atmosphere, Kicker, Subtitle } from "../kit";

const CHECKS: { tag: string; desc: string }[] = [
  { tag: "数据一致", desc: "随机抽两个数字，回 source.md 对一遍" },
  { tag: "代价在场", desc: "整篇至少三处「这个不好用」" },
  { tag: "十分钟装得上", desc: "给陌生人的命令，十分钟内跑通" },
  { tag: "冲突已排", desc: "同类只剩一个，且写明为什么不选另外两个" },
  { tag: "链接活性", desc: "每个 owner/repo 发布前点一遍，404 就换" },
];

/** S11 · 五质检：Y 轴翻转卡片依次亮，顶栏五条竖线连成一条金线 */
export const S11: React.FC<{ lines: string[]; cues: number[] }> = ({ lines, cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Atmosphere intensity={0.65} />

      <div style={{ position: "absolute", left: 120, top: 108 }}>
        <Kicker text="gate · five checks" />
        <div style={{ fontFamily: FONT_SANS, fontSize: 50, fontWeight: 800, color: C.ink, marginTop: 12 }}>
          做完不等于能发
        </div>
        <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: C.inkDim, marginTop: 12 }}>
          五道门，缺一道就不算发
        </div>
      </div>

      {/* 五张卡片，逐张 Y 轴翻转 */}
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 300,
          display: "flex",
          gap: 18,
        }}
      >
        {CHECKS.map((c, i) => {
          const at = 26 + i * 22;
          const s = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 110 } });
          const flip = (1 - s) * 92;
          const lit = clamp01((frame - at - 12) / 16);
          return (
            <div
              key={c.tag}
              style={{
                width: 322,
                height: 330,
                perspective: 900,
                opacity: s,
                transform: `translateY(${(1 - s) * 40}px)`,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  transform: `rotateY(${flip}deg)`,
                  border: `1px solid ${lit > 0.4 ? "rgba(232,207,160,0.5)" : C.line}`,
                  borderRadius: 12,
                  background: lit > 0.4 ? "rgba(232,207,160,0.06)" : "rgba(255,255,255,0.02)",
                  padding: 22,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: lit > 0.4 ? `0 0 34px rgba(232,207,160,0.14)` : "none",
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 3, color: C.goldDeep }}>
                  0{i + 1}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: C.ink, lineHeight: 1.35 }}>
                  {c.tag}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 17, color: C.inkDim, lineHeight: 1.55 }}>{c.desc}</div>
                <div
                  style={{
                    height: 3,
                    width: `${clamp01((frame - at - 20) / 18) * 100}%`,
                    background: GRAD_GOLD,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* 顶栏五条竖线 → 连成一条金线 */}
      <svg
        width={1100}
        height={60}
        style={{ position: "absolute", left: 120, top: 236 }}
      >
        {CHECKS.map((_, i) => {
          const x = i * 340 + 160;
          const up = clamp01((frame - 120 - i * 4) / 18);
          return (
            <line key={i} x1={x} y1={60} x2={x} y2={60 - up * 40} stroke={C.goldDeep} strokeWidth={2} opacity={0.6} />
          );
        })}
        <line
          x1={160}
          y1={18}
          x2={160 + clamp01((frame - 150) / 40) * 860}
          y2={18}
          stroke={C.gold}
          strokeWidth={2}
          opacity={clamp01((frame - 140) / 20)}
        />
      </svg>

      <Subtitle lines={lines} cues={cues} />
    </AbsoluteFill>
  );
};
