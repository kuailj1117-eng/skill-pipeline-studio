import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { FONT_SANS, FONT_MONO, clamp01 } from "./theme";

/**
 * 封面（4:3 = 1440×1080 和 3:4 = 1080×1440 共用一套版式）。
 * 本次改版：**暖米白底**，彻底脱离黑色系。
 * 规则（source.md）：主标题两行内，第二行暖金渐变，缩略图里读得出重点。
 * 不放任何 source.md 白名单之外的数字。
 *
 * 色系（全部在本文件内定义，不动主题 theme.ts，避免污染视频工程）：
 *   底    #F6EFE3 暖米白 → #EFE3CF 暖沙
 *   主字  #221E1A 深墨（不是纯黑，是带暖调的深褐）
 *   次字  #6B5F51
 *   金    #C98A2B → #E8B65A → #B06E18（琥珀金，在米白上对比足够）
 *   青    #1F6F6A 深青，做点缀
 */

const CF = {
  paper1: "#F7F1E6",
  paper2: "#EDE0CB",
  paper3: "#E4D2B6",
  ink: "#221E1A",
  inkSub: "#6B5F51",
  inkFaint: "#9A8B78",
  amber1: "#D99A34",
  amber2: "#E8B65A",
  amber3: "#A9661A",
  teal: "#1F6F6A",
  tealSoft: "#3E8E88",
  rule: "rgba(34,30,26,0.14)",
  ruleGold: "rgba(176,110,24,0.38)",
};

const GRAD_AMBER = `linear-gradient(96deg, ${CF.amber2} 0%, ${CF.amber1} 44%, ${CF.amber3} 100%)`;
const GRAD_INK = `linear-gradient(160deg, ${CF.ink} 0%, #3A322A 100%)`;

export const ThumbLight: React.FC<{ ratio: "4x3" | "3x4" }> = ({ ratio }) => {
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

  const titleSize = narrow ? 118 : 104;
  const padX = narrow ? 88 : 112;

  return (
    <AbsoluteFill style={{ width: W, height: H, background: CF.paper1 }}>
      {/* ============ 底：暖米白渐变 + 纸张颗粒感 ============ */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(158deg, ${CF.paper1} 0%, ${CF.paper1} 38%, ${CF.paper2} 78%, ${CF.paper3} 100%)`,
        }}
      />
      {/* 左上角暖金光团 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(56% 50% at 22% 12%, rgba(232,182,90,0.30), transparent 70%),
                       radial-gradient(48% 46% at 84% 92%, rgba(62,142,136,0.13), transparent 72%)`,
          filter: "blur(28px)",
        }}
      />
      {/* 极细纸纹（横竖两组 1px 线，透明度极低） */}
      <AbsoluteFill
        style={{
          background:
            "repeating-linear-gradient(0deg, rgba(34,30,26,0.028) 0px, rgba(34,30,26,0.028) 1px, transparent 1px, transparent 4px)," +
            "repeating-linear-gradient(90deg, rgba(34,30,26,0.016) 0px, rgba(34,30,26,0.016) 1px, transparent 1px, transparent 5px)",
          mixBlendMode: "multiply",
        }}
      />

      {/* ============ 同心圆（改成深墨细线，压在纸底上） ============ */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 0.5 }}>
        <svg width={H * 1.6} height={H * 1.6} style={{ transform: `rotate(${frame * 0.08}deg)` }}>
          {Array.from({ length: 13 }).map((_, i) => (
            <circle
              key={i}
              cx={(H * 1.6) / 2}
              cy={(H * 1.6) / 2}
              r={70 + i * 66}
              fill="none"
              stroke={i % 4 === 0 ? CF.ruleGold : CF.rule}
              strokeWidth={i % 4 === 0 ? 1.3 : 0.7}
              strokeDasharray={i % 3 === 0 ? "3 13" : undefined}
            />
          ))}
        </svg>
      </AbsoluteFill>

      {/* ============ 花边：金色虚线内框 + 四角小括号 ============ */}
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <rect
          x={28}
          y={28}
          width={W - 56}
          height={H - 56}
          rx={22}
          fill="none"
          stroke={CF.amber3}
          strokeWidth={1.8}
          strokeDasharray="13 13"
          strokeDashoffset={-frame * 0.75}
          opacity={0.55}
        />
        <rect
          x={44}
          y={44}
          width={W - 88}
          height={H - 88}
          rx={16}
          fill="none"
          stroke={CF.ink}
          strokeWidth={0.6}
          opacity={0.12}
        />
        {/* 四角角标 */}
        {[
          [56, 56, 1, 1],
          [W - 56, 56, -1, 1],
          [56, H - 56, 1, -1],
          [W - 56, H - 56, -1, -1],
        ].map(([cx, cy, sx, sy], i) => (
          <g key={i} stroke={CF.amber3} strokeWidth={2.4} opacity={0.85}>
            <line x1={cx} y1={cy} x2={cx + 34 * (sx as number)} y2={cy} />
            <line x1={cx} y1={cy} x2={cx} y2={cy + 34 * (sy as number)} />
          </g>
        ))}
      </svg>

      {/* ============ 内容 ============ */}
      <div style={{ position: "absolute", left: padX, right: padX, top: narrow ? 214 : 182 }}>
        {/* 顶标 */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "9px 18px",
            borderRadius: 999,
            background: "rgba(34,30,26,0.055)",
            border: `1px solid ${CF.ruleGold}`,
            opacity: enter,
            transform: `translateY(${(1 - enter) * -10}px)`,
          }}
        >
          <div style={{ width: 7, height: 7, borderRadius: 999, background: CF.amber1 }} />
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: narrow ? 23 : 21,
              letterSpacing: 6,
              color: CF.amber3,
              fontWeight: 700,
            }}
          >
            SKILL → VIDEO
          </div>
        </div>

        {/* 主标题两行 */}
        <div style={{ marginTop: narrow ? 40 : 34 }}>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: titleSize,
              fontWeight: 900,
              lineHeight: 1.15,
              color: CF.ink,
              letterSpacing: 0.5,
              clipPath: `inset(0 ${(1 - enter) * 100}% 0 0)`,
              textShadow: "0 2px 0 rgba(255,255,255,0.55)",
            }}
          >
            我把做视频这件事
          </div>
          <div
            style={{
              clipPath: `inset(0 ${(1 - line2) * 100}% 0 0)`,
              marginTop: 10,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: titleSize,
                fontWeight: 900,
                lineHeight: 1.15,
                letterSpacing: 0.5,
                backgroundImage: GRAD_AMBER,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                filter: "drop-shadow(0 3px 16px rgba(176,110,24,0.28))",
              }}
            >
              做成了一条流水线
            </div>
          </div>
        </div>

        {/* 分隔 + 副标 */}
        <div
          style={{
            marginTop: narrow ? 58 : 46,
            display: "flex",
            alignItems: "center",
            gap: 18,
            opacity: clamp01((frame - 28) / 20),
          }}
        >
          <div style={{ width: 78, height: 3, background: GRAD_AMBER, borderRadius: 2 }} />
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: narrow ? 44 : 39,
              fontWeight: 800,
              color: CF.ink,
              letterSpacing: 0.3,
            }}
          >
            5 个仓库 · 装完就能干活
          </div>
        </div>

        {/* 补充行 */}
        <div
          style={{
            marginTop: 22,
            fontFamily: FONT_SANS,
            fontSize: narrow ? 31 : 28,
            fontWeight: 500,
            color: CF.inkSub,
            lineHeight: 1.6,
            letterSpacing: 0.2,
            opacity: clamp01((frame - 44) / 22),
          }}
        >
          事实源一份 · 代价全写 · 同类只留一个
        </div>
      </div>

      {/* ============ 底部：音轨条 + 右下角标 ============ */}
      <div
        style={{
          position: "absolute",
          left: padX,
          bottom: narrow ? 138 : 108,
          display: "flex",
          alignItems: "flex-end",
          gap: 5,
          opacity: clamp01((frame - 58) / 20),
        }}
      >
        {Array.from({ length: 36 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 5,
              height: 8 + Math.abs(Math.sin(frame / 7 + i * 0.6)) * 32,
              background: i % 6 === 0 ? CF.amber1 : CF.tealSoft,
              opacity: i % 6 === 0 ? 0.92 : 0.42,
              borderRadius: 2,
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          right: padX,
          bottom: narrow ? 144 : 114,
          textAlign: "right",
          fontFamily: FONT_MONO,
          fontSize: narrow ? 23 : 21,
          fontWeight: 700,
          letterSpacing: 4,
          color: CF.amber3,
          opacity: clamp01((frame - 68) / 20),
        }}
      >
        BGM + 本人配音
      </div>
    </AbsoluteFill>
  );
};
