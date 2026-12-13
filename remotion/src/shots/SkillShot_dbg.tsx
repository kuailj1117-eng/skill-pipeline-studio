import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { C, FONT_SANS, FONT_MONO, clamp01 } from "../theme";
import { Atmosphere, Subtitle, Kicker, LaceBorder } from "../kit_dbg2";
import { blockAt, type Shot } from "../timeline";

type Row = { t: string; c?: string };

const ROWS = (
  earn: string[],
  rule: string[],
  cost: string[],
): { tag: string; rows: Row[]; color: string }[] => [
  { tag: "它替你省掉的活", rows: earn.map((t) => ({ t })), color: C.gold },
  { tag: "硬规则", rows: rule.map((t) => ({ t })), color: C.cyan },
  { tag: "代价", rows: cost.map((t) => ({ t, c: C.red })), color: C.red },
];

/**
 * 五个 skill 共用的版面：左三段式，右侧自定义「舞台」。
 * 顺序永远 省掉的活 → 硬规则 → 代价；代价最后且必须是真的。
 *
 * 【入场节拍】at 不再是手写帧数，而是 blockAt(shot, i)：
 * 第 1 块跟第 1 句字幕、第 2 块跟第 2 句、第 3 块跟第 3 句，永远在分镜结束前 0.85s 收口。
 */
export const SkillShotDbg: React.FC<{
  lines: string[];
  cues: number[];
  shot: Shot;
  kicker: string;
  name: string;
  star: string;
  earn: string[];
  rule: string[];
  cost: string[];
  stage: React.ReactNode;
  /** 花边边框（S08 用） */
  lace?: boolean;
}> = ({ lines, cues, shot, kicker, name, star, earn, rule, cost, stage, lace }) => {
  const frame = useCurrentFrame();
  const blocks = ROWS(earn, rule, cost);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Atmosphere intensity={0.72} />

      <div style={{ position: "absolute", left: 868, top: 130, width: 930, height: 620 }}>{stage}</div>

      <div style={{ position: "absolute", left: 120, top: 116, width: 700 }}>
        <Kicker text={kicker} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 14 }}>
          <div style={{ fontFamily: FONT_SANS, fontSize: 44, fontWeight: 800, color: C.ink }}>{name}</div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: C.goldDeep }}>{star}</div>
        </div>

        <div style={{ marginTop: 32 }}>
          {blocks.map((b, i) => {
            const at = blockAt(shot, i, blocks.length);
            const on = clamp01((frame - at) / 14);
            return (
              <div
                key={b.tag}
                style={{
                  marginBottom: 24,
                  opacity: 0.22 + 0.78 * on,
                  transform: `translateX(${(1 - on) * -26}px)`,
                  borderLeft: `2px solid ${on > 0.4 ? b.color : C.line}`,
                  paddingLeft: 20,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 15,
                    letterSpacing: 3,
                    color: b.color,
                    marginBottom: 9,
                  }}
                >
                  {String(i + 1).padStart(2, "0")} · {b.tag}
                </div>
                {b.rows.map((r, k) => (
                  <div
                    key={k}
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 24,
                      lineHeight: 1.52,
                      color: r.c ?? C.ink,
                      opacity: clamp01((frame - at - k * 4) / 12),
                    }}
                  >
                    {r.t}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <Subtitle lines={lines} cues={cues} />
      {lace ? <LaceBorder progress={frame / 90} /> : null}
    </AbsoluteFill>
  );
};

/** S5：PDF 表格被吸出来，落进电子表格网格（逐行 clip-path 揭开） */
export const StagePdf: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = clamp01((frame - 18) / 70);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* 左：PDF */}
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 60,
          width: 330,
          height: 420,
          border: `1px solid ${C.line}`,
          borderRadius: 10,
          background: `linear-gradient(170deg, ${C.bgSoft}, #050508)`,
          padding: 22,
          transform: `rotate(-3deg)`,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: C.goldDeep, letterSpacing: 2 }}>
          report.pdf
        </div>
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            style={{
              height: 3,
              marginTop: 13,
              width: `${62 + ((i * 17) % 34)}%`,
              background: C.inkFaint,
              opacity: 0.5,
            }}
          />
        ))}
      </div>

      {/* 中：被吸出的表格行 */}
      <div style={{ position: "absolute", left: 400, top: 130 }}>
        {Array.from({ length: 5 }).map((_, i) => {
          const rowP = clamp01((p - i * 0.14) / 0.3);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                gap: 6,
                marginBottom: 6,
                opacity: rowP,
                transform: `translateX(${interpolate(rowP, [0, 1], [40, 0])}px) translateY(${-i * 2}px)`,
              }}
            >
              {Array.from({ length: 3 }).map((_, k) => (
                <div
                  key={k}
                  style={{
                    width: 74,
                    height: 22,
                    background: `rgba(232,207,160,${0.1 + k * 0.06})`,
                    border: `0.5px solid ${C.line}`,
                    borderRadius: 3,
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* 右：电子表格网格 */}
      <div
        style={{
          position: "absolute",
          right: 30,
          top: 96,
          width: 300,
          height: 330,
          border: `1px solid ${C.goldDeep}`,
          borderRadius: 6,
          overflow: "hidden",
          background: "#040407",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", height: "100%" }}>
          {Array.from({ length: 24 }).map((_, i) => {
            const fill = clamp01((p - 0.34 - i * 0.012) / 0.12);
            return (
              <div
                key={i}
                style={{
                  borderRight: `0.5px solid rgba(232,207,160,0.14)`,
                  borderBottom: `0.5px solid rgba(232,207,160,0.14)`,
                  background: `rgba(232,207,160,${0.05 + fill * 0.16})`,
                  transform: `scale(${1 + (fill > 0 && fill < 0.4 ? 0.06 : 0)})`,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* 黑方块告警：H₂O 渲染失败 */}
      <div
        style={{
          position: "absolute",
          left: 400,
          bottom: 96,
          opacity: clamp01((frame - 150) / 20),
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div style={{ width: 34, height: 34, background: "#000", border: `1px solid ${C.red}` }} />
        <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: C.red, letterSpacing: 1 }}>
          H₂O → ■
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: C.inkFaint }}>&lt;sub&gt; / &lt;super&gt;</div>
      </div>
    </div>
  );
};

/** S6：15 个小方块组成时间线，小改动落进去 → 全线亮起 → 一起变红 + 3 帧 glitch */
export const StageSuperpowers: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 100;
  const sweep = clamp01((frame - 40) / 46);
  const redOn = clamp01((frame - 128) / 16);
  const glitch = redOn > 0.2 && redOn < 0.62 ? Math.sin(frame * 2.3) * 5 : 0;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          gap: 12,
          transform: `translateX(${glitch}px)`,
        }}
      >
        {Array.from({ length: 15 }).map((_, i) => {
          const lit = clamp01((sweep - i * 0.055) / 0.12);
          const red = redOn;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: 96,
                borderRadius: 8,
                border: `1px solid ${red > 0.3 ? "rgba(226,86,60,0.7)" : lit > 0.4 ? "rgba(232,207,160,0.6)" : C.line}`,
                background:
                  red > 0.3
                    ? `rgba(226,86,60,${0.12 + red * 0.2})`
                    : lit > 0.4
                      ? `rgba(232,207,160,${0.06 + lit * 0.14})`
                      : "rgba(255,255,255,0.02)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_MONO,
                fontSize: 18,
                color: red > 0.3 ? C.red : lit > 0.4 ? C.gold : C.inkFaint,
                transform: `translateY(${Math.sin(t * 6 + i) * 3}px)`,
              }}
            >
              {i + 1}
            </div>
          );
        })}
      </div>

      {/* 扫光 */}
      <div
        style={{
          position: "absolute",
          left: `${sweep * 100}%`,
          top: 120,
          width: 240,
          height: 240,
          background: `linear-gradient(100deg, transparent, ${C.gold}55, transparent)`,
          transform: "skewX(-16deg)",
          filter: "blur(16px)",
          opacity: 1 - redOn,
        }}
      />

      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_SANS,
          fontSize: 24,
          color: redOn > 0.4 ? C.red : C.inkFaint,
          letterSpacing: 2,
          opacity: clamp01((frame - 100) / 20) * 0.9,
        }}
      >
        改一行 → 也走完全程
      </div>
    </div>
  );
};
