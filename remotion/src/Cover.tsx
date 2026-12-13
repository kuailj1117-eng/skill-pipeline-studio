import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { C, FONT_SANS, FONT_MONO, GRAD_GOLD, clamp01 } from "./theme";

/**
 * 封面（4:3 = 1440×1080 和 3:4 = 1080×1440 共用一套版式）。
 * 规则（source.md）：主标题两行内，第二行香槟金渐变，缩略图里读得出重点。
 * 不放任何 source.md 白名单之外的数字。
 */
export const Thumb: React.FC<{ ratio: "4x3" | "3x4" }> = ({ ratio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const narrow = ratio === "3x4";
  const W = narrow ? 1080 : 1440;
  const H = narrow ? 1440 : 1080;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const line2 = interpolate(frame, [12, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const titleSize = narrow ? 116 : 104;

  return (
    <AbsoluteFill style={{ background: C.bg, width: W, height: H }}>
      {/* 光 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(62% 58% at 28% 18%, rgba(232,207,160,0.20), transparent 72%),
                       radial-gradient(52% 52% at 76% 86%, rgba(79,216,208,0.10), transparent 74%)`,
          filter: "blur(40px)",
        }}
      />
      {/* 同心圆 */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 0.35 }}>
        <svg width={H * 1.5} height={H * 1.5} style={{ transform: `rotate(${frame * 0.1}deg)` }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <circle
              key={i}
              cx={(H * 1.5) / 2}
              cy={(H * 1.5) / 2}
              r={60 + i * 62}
              fill="none"
              stroke={C.line}
              strokeWidth={i % 4 === 0 ? 1.4 : 0.6}
              strokeDasharray={i % 3 === 0 ? "3 12" : undefined}
            />
          ))}
        </svg>
      </AbsoluteFill>

      {/* 花边 */}
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <rect
          x={26}
          y={26}
          width={W - 52}
          height={H - 52}
          rx={20}
          fill="none"
          stroke={C.gold}
          strokeWidth={1.6}
          strokeDasharray="12 12"
          strokeDashoffset={-frame * 0.8}
          opacity={0.5}
        />
      </svg>

      {/* 内容 */}
      <div
        style={{
          position: "absolute",
          left: narrow ? 86 : 108,
          right: narrow ? 86 : 108,
          top: narrow ? 200 : 176,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: narrow ? 24 : 22,
            letterSpacing: 8,
            color: C.goldDeep,
            opacity: enter,
          }}
        >
          SKILL → VIDEO
        </div>

        <div style={{ marginTop: 30 }}>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: titleSize,
              fontWeight: 900,
              lineHeight: 1.14,
              color: C.ink,
              letterSpacing: 1,
              clipPath: `inset(0 ${(1 - enter) * 100}% 0 0)`,
            }}
          >
            我把做视频这件事
          </div>
          <div
            style={{
              clipPath: `inset(0 ${(1 - line2) * 100}% 0 0)`,
              marginTop: 8,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: titleSize,
                fontWeight: 900,
                lineHeight: 1.14,
                letterSpacing: 1,
                backgroundImage: GRAD_GOLD,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                filter: "drop-shadow(0 8px 46px rgba(232,207,160,0.30))",
              }}
            >
              做成了一条流水线
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: narrow ? 54 : 42,
            display: "flex",
            alignItems: "center",
            gap: 18,
            opacity: clamp01((frame - 30) / 20),
          }}
        >
          <div style={{ width: 76, height: 2, background: GRAD_GOLD }} />
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: narrow ? 42 : 38,
              fontWeight: 700,
              color: C.ink,
            }}
          >
            5 个仓库 · 装完就能干活
          </div>
        </div>

        <div
          style={{
            marginTop: 20,
            fontFamily: FONT_SANS,
            fontSize: narrow ? 30 : 27,
            color: C.inkDim,
            lineHeight: 1.55,
            opacity: clamp01((frame - 46) / 22),
          }}
        >
          事实源一份 · 代价全写 · 同类只留一个
        </div>
      </div>

      {/* 角标：无 TTS 提示，做成"音轨条" */}
      <div
        style={{
          position: "absolute",
          left: narrow ? 86 : 108,
          bottom: narrow ? 130 : 104,
          display: "flex",
          alignItems: "flex-end",
          gap: 5,
          opacity: clamp01((frame - 60) / 20),
        }}
      >
        {Array.from({ length: 34 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 5,
              height: 8 + Math.abs(Math.sin(frame / 7 + i * 0.6)) * 34,
              background: i % 6 === 0 ? C.gold : C.goldDeep,
              opacity: 0.28 + (i % 6 === 0 ? 0.5 : 0.16),
              borderRadius: 2,
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          right: narrow ? 86 : 108,
          bottom: narrow ? 130 : 104,
          textAlign: "right",
          fontFamily: FONT_MONO,
          fontSize: narrow ? 22 : 20,
          letterSpacing: 4,
          color: C.inkFaint,
          opacity: clamp01((frame - 70) / 20),
        }}
      >
        BGM + 本人配音
      </div>
    </AbsoluteFill>
  );
};
