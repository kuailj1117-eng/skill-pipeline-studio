import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { C, FONT_SANS, FONT_MONO, GRAD_GOLD, clamp01 } from "../theme";
import { Atmosphere, Gold, Kicker, Rings, Subtitle } from "../kit";

/** S12 · 收尾：全局缩回一点，四句结论压上 */
export const S12: React.FC<{ lines: string[]; cues: number[] }> = ({ lines, cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = spring({ frame, fps, config: { damping: 18, stiffness: 60 } });
  const scale = 1 + (1 - out) * 0.06;

  const RULES = [
    "先立事实源",
    "代价不能删",
    "同类只留一个",
    "字幕跟着音频走",
  ];

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Rings opacity={0.55} speed={0.5} />
      <Atmosphere intensity={0.9} />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          transform: `scale(${scale})`,
        }}
      >
        <div style={{ marginBottom: 34, opacity: clamp01(frame / 16) }}>
          <Kicker text="the only principle" color={C.goldDeep} />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          {RULES.map((r, i) => {
            const on = clamp01((frame - 20 - i * 14) / 18);
            const gold = i === 0 || i === 3;
            return (
              <div
                key={r}
                style={{
                  opacity: on,
                  transform: `translateY(${(1 - on) * 18}px)`,
                  fontFamily: FONT_SANS,
                  fontSize: gold ? 74 : 62,
                  fontWeight: 800,
                  letterSpacing: 2,
                  color: gold ? "transparent" : C.ink,
                  backgroundImage: gold ? GRAD_GOLD : undefined,
                  WebkitBackgroundClip: gold ? "text" : undefined,
                  backgroundClip: gold ? "text" : undefined,
                  filter: gold ? "drop-shadow(0 6px 34px rgba(232,207,160,0.26))" : "none",
                }}
              >
                {r}
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 44,
            fontFamily: FONT_MONO,
            fontSize: 19,
            letterSpacing: 4,
            color: C.inkFaint,
            opacity: clamp01((frame - 120) / 22),
          }}
        >
          不讲代价的推荐，不算推荐。
        </div>
      </AbsoluteFill>

      <Subtitle lines={lines} cues={cues} />
    </AbsoluteFill>
  );
};
