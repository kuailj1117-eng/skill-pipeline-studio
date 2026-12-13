import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { C, FONT_SANS, FONT_MONO } from "../theme";
import { Atmosphere, Rings, Gold, Sweep, Kicker, Subtitle } from "../kit";

/**
 * S1 片头 0-5s
 * 图标 spring 入画 → 落地冲击 → 光晕 flare → 标题两行砸下（第二行香槟金）
 */
export const S01: React.FC<{ lines: string[]; cues: number[] }> = ({ lines, cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 12, mass: 0.8, stiffness: 110 } });
  const land = frame < 14 ? 0 : interpolate(frame, [14, 26], [1.06, 1], {
    easing: Easing.out(Easing.back(2)), extrapolateRight: "clamp",
  });
  const flare = interpolate(frame, [12, 22, 46], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const titleA = interpolate(frame, [18, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const titleB = interpolate(frame, [30, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const sweepP = interpolate(frame, [36, 96], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const iconScale = 0.55 + enter * 0.45;
  const iconY = interpolate(enter, [0, 1], [-460, 0]);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Rings opacity={0.9} speed={1} />
      <Atmosphere />

      {/* 落地光晕 */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: flare,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 1300,
            height: 1300,
            background: `radial-gradient(circle, ${C.goldHot}30 0%, ${C.gold}14 30%, transparent 66%)`,
            filter: "blur(26px)",
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
        {/* 文件夹图标 */}
        <div
          style={{
            transform: `translateY(${iconY}px) scale(${iconScale * land})`,
            marginBottom: 44,
          }}
        >
          <svg width={244} height={190} viewBox="0 0 244 190">
            <defs>
              <linearGradient id="fg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={C.goldHot} />
                <stop offset="55%" stopColor={C.gold} />
                <stop offset="100%" stopColor={C.goldDeep} />
              </linearGradient>
            </defs>
            <path
              d="M12 40 q0 -16 16 -16 h58 l20 22 h108 q16 0 16 16 v104 q0 16 -16 16 H28 q-16 0 -16 -16 Z"
              fill="none"
              stroke="url(#fg)"
              strokeWidth={4}
            />
            <rect x={40} y={86} width={164} height={10} rx={5} fill={C.gold} opacity={0.85} />
            <rect x={40} y={110} width={122} height={10} rx={5} fill={C.gold} opacity={0.5} />
            <rect x={40} y={134} width={144} height={10} rx={5} fill={C.gold} opacity={0.3} />
            <text
              x={122}
              y={78}
              textAnchor="middle"
              fontFamily={FONT_MONO}
              fontSize={15}
              letterSpacing={3}
              fill={C.gold}
              opacity={0.8}
            >
              SKILL.MD
            </text>
          </svg>
        </div>

        {/* 标题 */}
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 88,
              fontWeight: 800,
              color: C.ink,
              letterSpacing: 1,
              clipPath: `inset(0 ${(1 - titleA) * 100}% 0 0)`,
              marginBottom: 14,
            }}
          >
            我把做视频这件事
          </div>
          <div style={{ clipPath: `inset(0 ${(1 - titleB) * 100}% 0 0)`, display: "flex", justifyContent: "center" }}>
            <Gold size={104}>做成了一条流水线</Gold>
          </div>
        </div>
      </AbsoluteFill>

      <Sweep progress={sweepP} top={220} height={620} />
      <div style={{ position: "absolute", bottom: 78, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Kicker text="PIPELINE  /  01" color={C.goldDeep} />
      </div>

      <Subtitle lines={lines} cues={cues} />
    </AbsoluteFill>
  );
};


