import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { C, FONT_SANS, FONT_MONO, clamp01 } from "../theme";
import { Atmosphere, Subtitle, Kicker, Gold } from "../kit";

/**
 * S4 五件套总览 25-33s
 * 关键特效：3D → 2D 降维。
 * 卡牌先以透视姿态悬空（rotateX 54°，各带 Z 位移），落位瞬间 rotateX 归零、
 * 投影收起、画面变成一张扁平信息图。star 按低到高念，逐张炸出。
 */

const CARDS = [
  { star: "38k", full: "VoltAgent/awesome-agent-skills", short: "awesome-agent\n-skills" },
  { star: "69k", full: "Nutlope/hallmark", short: "hallmark" },
  { star: "160k", full: "Graphify-Labs/graphify", short: "graphify" },
  { star: "336k", full: "obra/superpowers", short: "superpowers" },
  { star: "207k", full: "anthropics/skills", short: "anthropics\n/skills" },
];

// 落位时刻（帧）：每张炸开错开 16 帧
const HIT = [40, 56, 72, 88, 104];
const FLAT_AT = 40;

export const S04: React.FC<{ lines: string[]; cues: number[] }> = ({ lines, cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const intro = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Atmosphere intensity={0.85} />

      <div style={{ position: "absolute", top: 96, left: 150 }}>
        <Kicker text="03  /  THE FIVE" />
      </div>

      {/* 中央舞台 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          perspective: 2000,
          perspectiveOrigin: "50% 40%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 34,
            transform: `translateY(${interpolate(intro, [0, 1], [60, 0])}px)`,
          }}
        >
          {CARDS.map((c, i) => {
            const hit = clamp01((frame - HIT[i]) / 14);
            const arcY = Math.abs(i - 2) * 46; // 中间高两侧低
            const baseRotX = 54;
            const rotX = baseRotX * (1 - hit);
            const depth = (-1 + hit) * 260;
            const scale = 0.86 + hit * 0.14;
            const glow = hit > 0.6 ? 1 : 0;

            return (
              <div
                key={c.full}
                style={{
                  width: 268,
                  height: 392,
                  transform: `translateY(${arcY}px) translateZ(${depth}px) rotateX(${rotX}deg) scale(${scale})`,
                  transformStyle: "preserve-3d",
                  background: `linear-gradient(168deg, ${C.bgSoft}, #050508)`,
                  border: `1px solid ${hit > 0.5 ? "rgba(232,207,160,0.5)" : C.line}`,
                  borderRadius: 16,
                  boxShadow:
                    depth < 0
                      ? `0 ${40 + depth * 0.1}px ${90}px rgba(0,0,0,0.85)`
                      : `0 16px 46px rgba(0,0,0,0.6), 0 0 ${40 * glow}px rgba(232,207,160,${0.34 * glow})`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: "28px 22px",
                  opacity: clamp01((frame - (i * 4)) / 16),
                  overflow: "hidden",
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: 2, color: C.goldDeep }}>
                  0{i + 1}
                </div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 52,
                    fontWeight: 900,
                    lineHeight: 1,
                    color: hit > 0.5 ? C.goldHot : C.inkDim,
                    textShadow: hit > 0.5 ? `0 0 30px rgba(232,207,160,0.5)` : "none",
                  }}
                >
                  {c.star}
                </div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 13,
                    color: C.inkDim,
                    lineHeight: 1.45,
                    whiteSpace: "pre-line",
                    wordBreak: "break-word",
                    opacity: hit,
                    transform: `translateY(${(1 - hit) * 10}px)`,
                  }}
                >
                  {c.short}
                </div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 11,
                    color: C.inkFaint,
                    opacity: hit * 0.9,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {c.full}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 降维提示：一条地平线扫过，示意"摊平" */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 560,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${C.gold}66, transparent)`,
          opacity: clamp01(1 - Math.abs(frame - FLAT_AT - 10) / 18),
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 128,
          display: "flex",
          justifyContent: "center",
          opacity: clamp01((frame - 108) / 18),
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontSize: 26, letterSpacing: 8, color: C.goldDeep }}>
          3D → 2D
        </div>
      </div>

      <Subtitle lines={lines} cues={cues} />
    </AbsoluteFill>
  );
};
