import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { C, FONT_SANS, FONT_MONO, GRAD_GOLD, clamp01 } from "./theme";

/** 主光 + 体积雾 + 边缘光，三层叠加 = 参考件里的 PBR 光照。 */
export const Atmosphere: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 6;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* 体积雾：两层模糊光团缓慢漂移 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at ${30 + drift}% 20%, rgba(232,207,160,0.16), transparent 70%),
                       radial-gradient(50% 50% at ${72 - drift}% 82%, rgba(79,216,208,0.10), transparent 72%)`,
          filter: "blur(42px)",
          opacity: 0.9 * intensity,
        }}
      />
      {/* 边缘光 */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 220px rgba(0,0,0,0.92), inset 0 0 60px rgba(232,207,160,0.05)",
        }}
      />
      {/* 扫描细纹：给扁平画面一点质感 */}
      <AbsoluteFill
        style={{
          background:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 3px)",
          mixBlendMode: "overlay",
        }}
      />
    </AbsoluteFill>
  );
};

/** 旋转同心圆网格，片头/片尾的背景。 */
export const Rings: React.FC<{ opacity?: number; speed?: number }> = ({ opacity = 1, speed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity: 0.55 * opacity,
        pointerEvents: "none",
      }}
    >
      <svg width={1400} height={1400} style={{ transform: `rotate(${frame * 0.12 * speed}deg)` }}>
        {Array.from({ length: 14 }).map((_, i) => (
          <circle
            key={i}
            cx={700}
            cy={700}
            r={40 + i * 46}
            fill="none"
            stroke={C.line}
            strokeWidth={i % 4 === 0 ? 1.4 : 0.6}
            strokeDasharray={i % 3 === 0 ? "3 10" : undefined}
          />
        ))}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={`l${i}`}
              x1={700 + Math.cos(a) * 60}
              y1={700 + Math.sin(a) * 60}
              x2={700 + Math.cos(a) * 700}
              y2={700 + Math.sin(a) * 700}
              stroke={C.line}
              strokeWidth={0.5}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** 花边边框（S8 用）：虚线匀速跑动，扫过时变实线。 */
export const LaceBorder: React.FC<{ progress: number; solid?: boolean }> = ({ progress, solid }) => {
  const dash = 9000;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <rect
          x={44}
          y={44}
          width={1832}
          height={992}
          rx={26}
          fill="none"
          stroke={solid ? C.gold : C.goldDeep}
          strokeWidth={solid ? 2 : 1.6}
          strokeDasharray={solid ? undefined : "14 12"}
          strokeDashoffset={solid ? 0 : -progress * dash}
          opacity={solid ? 0.9 : 0.55}
        />
        {[0, 1].map((k) => (
          <rect
            key={k}
            x={58 + k * 10}
            y={58 + k * 10}
            width={1804 - k * 20}
            height={964 - k * 20}
            rx={20}
            fill="none"
            stroke={C.gold}
            strokeWidth={0.5}
            opacity={0.22 - k * 0.1}
            strokeDasharray="6 10"
            strokeDashoffset={progress * dash * (k ? -1 : 1)}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** 通用：按秒返回 0→1 的线性进度（帧内）。 */
export const useLocal = (sec: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return clamp01(frame * fps === 0 ? 0 : frame / (sec * fps));
};

/** 扫光条：linear-gradient 横向位移。 */
export const Sweep: React.FC<{ progress: number; color?: string; height?: number; top?: number }> = ({
  progress,
  color = C.gold,
  height = 320,
  top = 340,
}) => {
  const x = interpolate(progress, [0, 1], [-900, 2100], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: x,
        width: 520,
        height,
        background: `linear-gradient(100deg, transparent, ${color}22, ${color}55, ${color}22, transparent)`,
        transform: "skewX(-14deg)",
        filter: "blur(12px)",
        mixBlendMode: "screen",
      }}
    />
  );
};

/**
 * 字幕：一次只显示当前这一句（cue 驱动）。
 * cues 是该分镜内每句的绝对出现帧（来自 timeline.cueFrames）。
 * 出现 0.14s 淡入，退场 0.1s 淡出；句间只留一口气。
 */
export const Subtitle: React.FC<{ lines: string[]; cues: number[]; accent?: string }> = ({
  lines,
  cues,
  accent = C.goldHot,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let idx = -1; const DSH_F = useCurrentFrame(); const DSH_OFF = 700;
  for (let i = 0; i < cues.length; i++) if (frame + DSH_OFF >= cues[i]) idx = i;
  // DSH_PROBE: 在任何情况下先画一块纯红占位，验证组件是否进入渲染树
  const PROBE = (W: number, H: number) => (
    <div style={{position:'absolute', left:0, right:0, top:W, height:H, background:'#ff0000', opacity:1}} />
  );


  // 跟随音频的 cues 只有起始点：一句一路亮到下一句开口，中间不留黑底栏。
  // 句间不淡出（否则每 2.5s 里有 0.3s 无字幕）；尾句补 TAIL 秒后自然收在分镜里。
  const start = cues[idx];
  const tailSec = Math.max(1.2, Math.min(3.0, cues[idx] / fps + 2.4));
  const end = idx + 1 < cues.length ? cues[idx + 1] : cues[idx] + fps * tailSec;
  const inP = clamp01((frame - start) / (fps * 0.12));
  const outP = 1; // 常驻到下一句开口，不再淡出
  const opacity = Math.min(inP, outP);
  const y = (1 - inP) * 14;

  return (
    <div
      data-sub={`${idx}/${lines.length}@${Math.round(frame)}`}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 992,
        height: 88,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        opacity,

      }}
    >
      <div
        style={{
          transform: `translateY(${y}px)`,
          maxWidth: 1460,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 41,
            fontWeight: 600,
            letterSpacing: 0.8,
            lineHeight: 1.42,
            color: C.ink,
            padding: "10px 30px",
            borderRadius: 10,
            background: "linear-gradient(180deg, rgba(7,7,10,0.34), rgba(7,7,10,0.74))",
            textShadow: `0 2px 20px rgba(0,0,0,0.95), 0 0 40px ${accent}18`,
          }}
        >
          {lines[idx]}
        </div>
      </div>
    </div>
  );
};

export const Kicker: React.FC<{ text: string; color?: string }> = ({ text, color = C.gold }) => (
  <div
    style={{
      fontFamily: FONT_MONO,
      fontSize: 22,
      letterSpacing: 6,
      color,
      textTransform: "uppercase",
    }}
  >
    {text}
  </div>
);

/** 香槟金渐变大字。 */
export const Gold: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 92 }) => (
  <div
    style={{
      fontFamily: FONT_SANS,
      fontSize: size,
      fontWeight: 800,
      lineHeight: 1.1,
      backgroundImage: GRAD_GOLD,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      filter: "drop-shadow(0 6px 40px rgba(232,207,160,0.28))",
    }}
  >
    {children}
  </div>
);
