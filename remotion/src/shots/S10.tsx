import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { C, FONT_MONO, FONT_SANS, GRAD_GOLD, clamp01 } from "../theme";
import { Atmosphere, Kicker, LaceBorder, Subtitle } from "../kit";
import { blockAt, type Shot } from "../timeline";

const NODES = ["hallmark", "unslop", "frontend-design", "pdf", "superpowers", "graphify"];

/** S10 · 冲突排重：三块同类相邻，弹性四方拉扯 → 只剩一个亮起 */
export const S10: React.FC<{ lines: string[]; cues: number[]; shot: Shot }> = ({ lines, cues, shot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // 全部节拍从 cues 推导：第一句 → 拉扯；第二句 → 划掉；第二句说到"生效"时 → 留一个
  const cue2 = blockAt(shot, 1, 2);
  const pull = blockAt(shot, 0, 2);
  const kill = cue2 + Math.round(fps * 0.55);
  const keepOn = cue2 + Math.round(fps * 1.75);

  // 弹性四方拉扯：四个方向的轻微位移，spring 收束
  const wob = spring({ frame: frame - pull, fps, config: { damping: 7, stiffness: 90, mass: 0.9 } });

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Atmosphere intensity={0.6} />

      <div style={{ position: "absolute", left: 120, top: 116 }}>
        <Kicker text="conflict check" />
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 52,
            fontWeight: 800,
            color: C.ink,
            marginTop: 12,
            lineHeight: 1.2,
          }}
        >
          同类只能留一个
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 26,
            color: C.inkDim,
            marginTop: 14,
            maxWidth: 760,
            lineHeight: 1.6,
          }}
        >
          整篇里至少要能找出三处"这个不好用"——这是内容能不能转发的开关。
        </div>
      </div>

      {/* 三块同类 */}
      <div style={{ position: "absolute", left: 120, top: 430, display: "flex", gap: 22 }}>
        {NODES.slice(0, 3).map((n, i) => {
          const dead = i > 0 && frame > kill;
          const alive = i === 0 && frame > keepOn;
          const dx = (1 - wob) * (i === 0 ? -260 : i === 1 ? 260 : 0) * 0.6;
          const dy = (1 - wob) * (i === 1 ? 180 : 0);
          const dim = dead ? 0.24 : 1;
          return (
            <div
              key={n}
              style={{
                width: 236,
                height: 150,
                border: `1px solid ${alive ? C.gold : C.line}`,
                borderRadius: 10,
                background: alive ? "rgba(232,207,160,0.08)" : "rgba(255,255,255,0.02)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_SANS,
                fontSize: 25,
                fontWeight: 600,
                color: i === 0 ? C.ink : C.inkDim,
                opacity: dim,
                transform: `translate(${dx}px, ${dy}px) rotate(${(1 - wob) * (i - 1) * 8}deg)`,
                position: "relative",
              }}
            >
              {n}
              {/* 划掉线 */}
              <div
                style={{
                  position: "absolute",
                  left: 14,
                  right: 14,
                  top: "50%",
                  height: 1.5,
                  background: C.red,
                  transformOrigin: "left",
                  transform: `scaleX(${i > 0 ? clamp01((frame - kill) / 18) : 0})`,
                  boxShadow: `0 0 8px ${C.red}`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* 说明：为什么不选另外两个 —— 跟着第二句字幕一起亮，不能拖到末帧 */}
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 618,
          fontFamily: FONT_SANS,
          fontSize: 22,
          color: C.inkDim,
          opacity: clamp01((frame - keepOn) / 16),
          lineHeight: 1.7,
        }}
      >
        <span style={{ color: C.gold }}>留 hallmark</span> —— 因为它给的是地板，另外两个给的是风格。
        <br />
        装在一起会互相争抢触发权，谁都不会生效。
      </div>

      {/* 右侧：五条质检的顶栏（S11 会连成线） */}
      <div style={{ position: "absolute", right: 150, top: 300, display: "flex", gap: 14 }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 4,
              height: 200,
              background: i === 4 ? C.goldDeep : C.line,
              opacity: clamp01((frame - 60 - i * 8) / 20),
            }}
          />
        ))}
      </div>

      <LaceBorder progress={frame / 70} />

      <Subtitle lines={lines} cues={cues} />
    </AbsoluteFill>
  );
};
