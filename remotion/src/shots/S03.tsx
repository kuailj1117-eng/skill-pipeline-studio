import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { C, FONT_SANS, FONT_MONO, clamp01 } from "../theme";
import { Atmosphere, Subtitle, Kicker } from "../kit";

/**
 * S3 选品三筛 15-25s
 * 三张卡 3D 纵向翻转进场（rotateX -90 → 0，逐张错开）
 * 每张下方一条进度条，把不合格的项"筛掉"（shake + 变灰）
 */

const CARDS = [
  {
    key: "真实热度",
    q: "star / 安装量，是抓取时点的实测值吗？",
    rule: "star 低可以，但必须有观众 30 秒内能自己验证的数据",
    bar: [
      { label: "只信 star 数", ok: false },
      { label: "30 秒可自验", ok: true },
    ],
    drop: 40,
  },
  {
    key: "有明确代价",
    q: "它有什么副作用？",
    rule: "token 花费 · 安装冲突 · 权限风险，至少写一条",
    bar: [
      { label: "只写优点", ok: false },
      { label: "代价写在最后", ok: true },
    ],
    drop: 92,
  },
  {
    key: "可复现",
    q: "陌生人十分钟内能装上吗？",
    rule: "只能夸、装不上的，等于没有推荐价值",
    bar: [
      { label: "只有一句安利", ok: false },
      { label: "一条命令能装", ok: true },
    ],
    drop: 144,
  },
];

export const S03: React.FC<{ lines: string[]; cues: number[] }> = ({ lines, cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Atmosphere intensity={0.7} />

      <div style={{ position: "absolute", top: 96, left: 150 }}>
        <Kicker text="02  /  THREE FILTERS" />
      </div>
      <div
        style={{
          position: "absolute",
          top: 140,
          left: 150,
          fontFamily: FONT_SANS,
          fontSize: 34,
          color: C.inkDim,
        }}
      >
        一个 skill 值不值得进内容，只看三件事
      </div>

      <div
        style={{
          position: "absolute",
          top: 232,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 46,
          perspective: 1600,
        }}
      >
        {CARDS.map((c, i) => {
          const enter = interpolate(frame, [i * 8, i * 8 + 26], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          const rotateX = -90 * (1 - enter);
          const shakeAt = c.drop + 8;
          const shake = frame > shakeAt && frame < shakeAt + 9 ? Math.sin((frame - shakeAt) * 3.4) * 7 : 0;
          const dropped = frame > shakeAt;
          const barP = clamp01((frame - (c.drop - 24)) / 26);

          return (
            <div
              key={c.key}
              style={{
                width: 470,
                height: 430,
                transform: `rotateX(${rotateX}deg) translateX(${shake}px)`,
                opacity: enter,
                transformStyle: "preserve-3d",
                background: `linear-gradient(165deg, ${C.bgSoft}, #050508)`,
                border: `1px solid ${dropped ? "rgba(226,86,60,0.34)" : C.line}`,
                borderRadius: 18,
                padding: "34px 32px",
                boxShadow: dropped
                  ? "0 26px 80px rgba(0,0,0,0.7), inset 0 0 40px rgba(226,86,60,0.07)"
                  : "0 26px 80px rgba(0,0,0,0.7), inset 0 0 40px rgba(232,207,160,0.05)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, letterSpacing: 3, color: dropped ? C.red : C.goldDeep }}>
                0{i + 1}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 40,
                  fontWeight: 800,
                  color: C.ink,
                  marginTop: 10,
                  marginBottom: 16,
                }}
              >
                {c.key}
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: C.inkDim, lineHeight: 1.6, minHeight: 74 }}>
                {c.q}
              </div>

              <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 19, color: C.gold, lineHeight: 1.55, minHeight: 74 }}>
                {c.rule}
              </div>

              {/* 筛条 */}
              <div style={{ marginTop: "auto" }}>
                {c.bar.map((b, k) => {
                  const active = k === 0 ? barP > 0.55 : barP > 0.2;
                  const gray = k === 0 && dropped;
                  const strike = k === 0 && barP > 0.55;
                  return (
                    <div
                      key={b.label}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        opacity: active ? 1 : 0.18,
                        marginBottom: 12,
                      }}
                    >
                      <div
                        style={{
                          width: 16,
                          height: 16,
                          borderRadius: 4,
                          border: `1.4px solid ${gray ? C.red : b.ok ? C.gold : C.inkFaint}`,
                          background: b.ok && barP > 0.7 ? C.gold : "transparent",
                        }}
                      />
                      <div
                        style={{
                          fontFamily: FONT_SANS,
                          fontSize: 19,
                          color: gray ? C.inkFaint : b.ok ? C.ink : C.inkDim,
                          textDecoration: strike ? "line-through" : "none",
                          textDecorationColor: C.red,
                          textDecorationThickness: 1.8,
                        }}
                      >
                        {b.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 190,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_SANS,
          fontSize: 28,
          letterSpacing: 2,
          color: C.red,
          opacity: clamp01((frame - 150) / 16),
        }}
      >
        三缺一 → 直接淘汰
      </div>

      <Subtitle lines={lines} cues={cues} />
    </AbsoluteFill>
  );
};
