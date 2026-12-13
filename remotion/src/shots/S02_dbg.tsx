import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { C, FONT_SANS, FONT_MONO, clamp01 } from "../theme";
import { Atmosphere, Subtitle, Sweep, Kicker } from "../kit_dbg4";

/**
 * S2 事实源 5-15s
 * 左：source.md 文档（3D 轻倾斜）  右：三条派生线生长
 * 数字点亮 → 三条线同时闪同一个值（全片方法论的视觉锤）+ 背面空白的翻转卡
 */

const DERIVED = [
  { name: "视频", value: "207k", y: 300 },
  { name: "封面", value: "207k", y: 470 },
  { name: "标题", value: "207k", y: 640 },
];

export const S02Dbg4: React.FC<{ lines: string[]; cues: number[] }> = ({ lines, cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // 文档进场
  const docIn = interpolate(frame, [0, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 三条线生长
  const grow = (i: number) =>
    clamp01((frame - (22 + i * 10)) / 26);

  // 数值锁闪烁（22 帧一个周期，三次）
  const lockBase = 0.35;
  const lock = 0.5 + 0.5 * Math.abs(Math.sin((frame - 46) / 7));
  const lockOn = frame >= 46;

  // 翻转卡：第 62 帧开始翻
  const flip = interpolate(frame, [62, 86], [0, 180], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const cardBack = flip > 90;

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Atmosphere intensity={0.8} />

      {/* 左：文档 */}
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 190,
          width: 520,
          height: 660,
          transform: `perspective(1400px) rotateY(9deg) translateX(${interpolate(docIn, [0, 1], [-60, 0])}px)`,
          opacity: docIn,
          background: `linear-gradient(160deg, ${C.bgSoft}, #05050A)`,
          border: `1px solid ${C.line}`,
          borderRadius: 14,
          padding: "34px 34px",
          boxShadow: "0 40px 120px rgba(0,0,0,0.7), inset 0 0 60px rgba(232,207,160,0.04)",
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 15, letterSpacing: 2, color: C.gold, marginBottom: 18 }}>
          public/source.md
        </div>
        {[
          ["# source.md — 唯一数字来源", C.ink],
          ["", C.ink],
          ["| 仓库 | Star |", C.inkDim],
          ["| anthropics/skills | 207k |", C.inkDim],
          ["| obra/superpowers | 336k |", C.inkDim],
          ["| graphify | 160k |", C.inkDim],
          ["| hallmark | 69k |", C.inkDim],
          ["| awesome-agent-skills | 38k |", C.inkDim],
          ["", C.ink],
          ["## 代价（必须写）", C.goldDeep],
          ["- 流程太重", C.inkDim],
          ["- 同类抢触发权", C.inkDim],
          ["- curated, not audited", C.inkDim],
        ].map(([txt, col], i) => {
          const appear = clamp01((frame - (6 + i * 2.4)) / 8);
          return (
            <div
              key={i}
              style={{
                fontFamily: FONT_MONO,
                fontSize: 17,
                lineHeight: 1.9,
                color: col as string,
                opacity: appear,
                whiteSpace: "pre",
              }}
            >
              {txt}
            </div>
          );
        })}
        {/* 光标 */}
        <div style={{ marginTop: 10, width: 9, height: 17, background: C.gold, opacity: 0.6 + 0.4 * Math.sin(t * 6) }} />
      </div>

      {/* 右侧派生线 */}
      <svg width={1500} height={900} style={{ position: "absolute", left: 640, top: 120 }}>
        {DERIVED.map((d, i) => {
          const g = grow(i);
          const x1 = 20;
          const y1 = 400;
          const x2 = 420;
          const y2 = d.y - 120;
          const cx = x1 + (x2 - x1) * 0.55;
          const path = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
          return (
            <g key={d.name}>
              <path
                d={path}
                fill="none"
                stroke={lockOn ? C.gold : C.goldDeep}
                strokeWidth={lockOn ? 2.4 : 1.6}
                opacity={0.45 + (lockOn ? 0.4 * lock : 0)}
                strokeDasharray={1400}
                strokeDashoffset={1400 * (1 - g)}
              />
              {/* 神经放电节点 */}
              {g > 0.15 && (
                <circle
                  cx={interpolate(g, [0.15, 1], [x1, x2])}
                  cy={interpolate(g, [0.15, 1], [y1, y2])}
                  r={4 + 2 * lock}
                  fill={C.goldHot}
                  opacity={0.9}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* 三个派生标签：同一数值同时闪 */}
      {DERIVED.map((d, i) => {
        const g = grow(i);
        const appear = clamp01((frame - (44 + i * 6)) / 14);
        return (
          <div
            key={d.name}
            style={{
              position: "absolute",
              left: 1140,
              top: d.y,
              opacity: appear * (0.9 + (lockOn ? 0.1 * lock : 0)),
              display: "flex",
              alignItems: "center",
              gap: 18,
              transform: `translateX(${interpolate(appear, [0, 1], [24, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 30,
                fontWeight: 600,
                color: C.ink,
                width: 90,
              }}
            >
              {d.name}
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 34,
                fontWeight: 700,
                color: lockOn ? C.goldHot : C.goldDeep,
                padding: "6px 20px",
                border: `1px solid ${lockOn ? C.gold : C.line}`,
                borderRadius: 8,
                boxShadow: lockOn ? `0 0 ${24 * lock}px rgba(232,207,160,0.45)` : "none",
                minWidth: 150,
                textAlign: "center",
              }}
            >
              {g > 0.9 ? d.value : "——"}
            </div>
          </div>
        );
      })}

      {/* 翻转卡：正面满值，背面虚线空框（没填就报错） —— 挪到右下空白区，别压文档 */}
      <div
        style={{
          position: "absolute",
          left: 1500,
          top: 700,
          width: 330,
          height: 110,
          perspective: 900,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `rotateY(${flip}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              background: `linear-gradient(150deg, rgba(232,207,160,0.16), rgba(232,207,160,0.04))`,
              border: `1px solid ${C.gold}`,
              borderRadius: 12,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontFamily: FONT_MONO,
              fontSize: 40,
              color: C.goldHot,
              fontWeight: 700,
            }}
          >
            207k
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              border: `1.5px dashed ${C.red}`,
              borderRadius: 12,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontFamily: FONT_MONO,
              fontSize: 22,
              color: C.red,
              letterSpacing: 2,
              background: "rgba(226,86,60,0.06)",
            }}
          >
            MISSING → ERROR
          </div>
        </div>
      </div>

      <Sweep progress={clamp01((frame - 46) / 40)} top={200} height={700} color={C.goldHot} />

      <div style={{ position: "absolute", top: 96, left: 150 }}>
        <Kicker text="01  /  FACT SOURCE" />
      </div>

      <Subtitle lines={lines} cues={cues} />
    </AbsoluteFill>
  );
};


