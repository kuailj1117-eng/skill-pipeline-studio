import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT_MONO, FONT_SANS, clamp01 } from "../theme";
import { SkillShot } from "./SkillShot";
import type { Shot } from "../timeline";

/** S07 · Graphify —— 三维点云自转 + 语义边生长 */
const StageGraphify: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const N = 26;
  const pts = Array.from({ length: N }).map((_, i) => {
    const a = (i / N) * Math.PI * 2 * 1.6;
    const r = 150 + Math.sin(i * 2.1) * 60;
    const y = Math.cos(i * 1.7) * 110;
    return { a, r, y, i };
  });
  const rot = t * 26;

  const proj = (p: { a: number; r: number; y: number }) => {
    const ang = ((p.a + rot) * Math.PI) / 180;
    const x = Math.cos(ang) * p.r;
    const z = Math.sin(ang) * p.r;
    const s = (z + 260) / 520;
    return { x: 465 + x * s, y: 300 + p.y * s, s, z };
  };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <svg width="100%" height="100%" viewBox="0 0 930 620">
        {pts.map((p) => {
          const q = proj(p);
          return (
            <circle
              key={p.i}
              cx={q.x}
              cy={q.y}
              r={2 + q.s * 3}
              fill={q.z > 0 ? C.gold : C.goldDeep}
              opacity={0.25 + q.s * 0.65}
            />
          );
        })}
        {/* 边：只连相邻节点，strokeDashoffset 生长 */}
        {pts.map((p, i) => {
          const a = proj(p);
          const b = proj(pts[(i + 5) % N]);
          const grow = clamp01((frame - 30 - i * 2.4) / 22);
          const len = 400;
          return (
            <line
              key={`e${i}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={C.goldDeep}
              strokeWidth={0.7}
              opacity={0.16 * a.s}
              strokeDasharray={len}
              strokeDashoffset={len * (1 - grow)}
            />
          );
        })}
        {pts.map((p) => {
          const q = proj(p);
          return q.z > 60 ? (
            <text
              key={`t${p.i}`}
              x={q.x + 8}
              y={q.y + 4}
              fill={C.inkDim}
              fontSize={9 + q.s * 4}
              fontFamily={FONT_MONO}
              opacity={0.5}
            >
              {["fn", "call", "cfg", "api", "mod", "env"][p.i % 6]}
            </text>
          ) : null;
        })}
      </svg>

      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 30,
          fontFamily: FONT_MONO,
          fontSize: 16,
          letterSpacing: 2,
          color: C.inkFaint,
          opacity: clamp01((frame - 100) / 20),
        }}
      >
        semantic-layer · edge ≈ intent, not string
      </div>
    </div>
  );
};

export const S07: React.FC<{ lines: string[]; cues: number[]; shot: Shot }> = (p) => (
  <SkillShot
    {...p}
    kicker="graphify"
    name="graphify"
    star="160k ★"
    earn={["把整个代码仓库压成一张图", "之后按意图问，不按搜索问"]}
    rule={["边 = 语义关系（调用、共享配置），不是字符串匹配"]}
    cost={["语义抽取几十万 token", "Windows 要先补 PATH", "默认分支 v8"]}
    stage={<StageGraphify />}
  />
);

/** S08 · hallmark —— 花边边框 + 地板线扫过 */
const StageHallmark: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pass = ((t * 0.42) % 1) * 100;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* 室内：地板线阵 */}
      <svg width="100%" height="100%" viewBox="0 0 930 620" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 14 }).map((_, i) => (
          <line
            key={`h${i}`}
            x1={-100}
            y1={330 + Math.pow(i / 14, 2) * 290}
            x2={1030}
            y2={330 + Math.pow(i / 14, 2) * 290}
            stroke={C.line}
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: 11 }).map((_, i) => {
          const x = 465 + (i - 5) * 92;
          return <line key={`v${i}`} x1={x} y1={330} x2={465 + (i - 5) * 340} y2={620} stroke={C.line} strokeWidth={0.8} />;
        })}
        <rect x={100} y={150} width={730} height={180} fill="none" stroke={C.goldDeep} strokeWidth={1} opacity={0.55} />
        {Array.from({ length: 4 }).map((_, i) => (
          <rect
            key={`w${i}`}
            x={100 + i * 184}
            y={150}
            width={182}
            height={180}
            fill="none"
            stroke={C.line}
            strokeWidth={0.6}
          />
        ))}
      </svg>

      {/* 地板扫光 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${34 + (pass / 100) * 60}%`,
          height: 90,
          background: `linear-gradient(180deg, transparent, ${C.gold}44, transparent)`,
          filter: "blur(14px)",
        }}
      />

      {/* 花边：外框虚线循环 */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 930 620"
        style={{ position: "absolute", inset: 0, opacity: 0.7 }}
      >
        <rect
          x={26}
          y={26}
          width={878}
          height={568}
          rx={18}
          fill="none"
          stroke={C.gold}
          strokeWidth={1.4}
          strokeDasharray="10 14"
          strokeDashoffset={-frame * 0.9}
        />
        <rect
          x={44}
          y={44}
          width={842}
          height={532}
          rx={12}
          fill="none"
          stroke={C.goldDeep}
          strokeWidth={0.6}
          strokeDasharray="3 9"
          strokeDashoffset={frame * 0.5}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: 70,
          top: 66,
          fontFamily: FONT_MONO,
          fontSize: 15,
          letterSpacing: 3,
          color: C.goldDeep,
        }}
      >
        FLOOR · NOT STYLE PACK
      </div>
      {["no invented metrics", "no italic words", "no emoji icons", "no 1280×800 first screen"].map((s, i) => (
        <div
          key={s}
          style={{
            position: "absolute",
            left: 70,
            top: 104 + i * 30,
            fontFamily: FONT_SANS,
            fontSize: 20,
            color: C.inkDim,
            opacity: clamp01((frame - 20 - i * 9) / 16),
          }}
        >
          — {s}
        </div>
      ))}
    </div>
  );
};

export const S08: React.FC<{ lines: string[]; cues: number[]; shot: Shot }> = (p) => (
  <SkillShot
    {...p}
    kicker="hallmark"
    name="hallmark"
    star="69k ★ · 1.2M 安装"
    earn={["50 套成建制的主题，直接选", "它先给你划地板：什么算不合格"]}
    rule={["是地板不是风格包——不合格就重来"]}
    cost={["和 unslop、frontend-design 抢触发权", "同类只能留一个"]}
    stage={<StageHallmark />}
    lace
  />
);

/** S09 · awesome-agent-skills —— 1497 格索引墙视差 + conic 扫描 */
const StageIndexWall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const scan = (t * 0.5) % 1;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: -60,
          display: "grid",
          gridTemplateColumns: "repeat(56, 1fr)",
          gap: 3,
          transform: `translateX(${-t * 22}px) translateY(${-t * 14}px) rotate(-4deg)`,
          opacity: 0.9,
        }}
      >
        {Array.from({ length: 1497 }).map((_, i) => (
          <div
            key={i}
            style={{
              height: 9,
              borderRadius: 1,
              background: i % 7 === 0 ? C.gold : C.inkFaint,
              opacity: i % 7 === 0 ? 0.8 : 0.16,
            }}
          />
        ))}
      </div>

      {/* conic 扫描光圈 */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 640,
          height: 640,
          marginLeft: -320,
          marginTop: -320,
          borderRadius: "50%",
          background: `conic-gradient(from ${scan * 360}deg, transparent 0deg, ${C.gold}22 40deg, transparent 90deg)`,
          filter: "blur(4px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 50% 50%, transparent 20%, ${C.bg} 78%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 40,
          bottom: 34,
          fontFamily: FONT_MONO,
          fontSize: 15,
          letterSpacing: 3,
          color: C.inkDim,
        }}
      >
        1497+ entries · curated, not audited
      </div>
    </div>
  );
};

export const S09: React.FC<{ lines: string[]; cues: number[]; shot: Shot }> = (p) => (
  <SkillShot
    {...p}
    kicker="awesome-agent-skills"
    name="awesome-agent-skills"
    star="38k ★ · 1497+"
    earn={["一份 1497 条的索引", "省掉你自己搜一周"]}
    rule={['官方标注 "curated, not audited"']}
    cost={["curated, not audited", "没审计过的，别直接上生产"]}
    stage={<StageIndexWall />}
  />
);
