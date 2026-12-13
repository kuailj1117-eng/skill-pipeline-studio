import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FPS, SHOTS, TOTAL_SEC, cueFrames, shotRange, toFrames, type Shot } from "./timeline";
import { S01 } from "./shots/S01";
import { S02 } from "./shots/S02";
import { S03 } from "./shots/S03";
import { S04 } from "./shots/S04";
import { SkillShot, StagePdf, StageSuperpowers } from "./shots/SkillShot";
import { S07, S08, S09 } from "./shots/S07_09";
import { S10 } from "./shots/S10";
import { S11 } from "./shots/S11";
import { S12 } from "./shots/S12";
import { C } from "./theme";

/**
 * 音频策略：**没有 TTS**。
 * - BGM：把选好的歌放到 public/bgm.mp3（缺失时 Skia/Audio 会报错，所以这里先不挂，
 *        等文件到位再打开 BGM_ON）。
 * - 人声：本人录制，s01.wav … s12.wav 放 public/voice/，打开 VOICE_ON 后自动挂到分镜起点。
 */
const BGM_ON = true;
const VOICE_ON = true; // 旁白：public/voice/s01..s12.wav（SAPI 逐句合成 + 按 cue 对齐，已过 3 遍复核）
const BGM = "bgm.mp3";
const voiceOf = (id: string) => `voice/${id}.wav`;

const ShotPicture: React.FC<{ shot: Shot }> = ({ shot }) => {
  // ★ cueFrames 给的是「全片绝对帧」，但每段分镜被包在 <Sequence from=…> 里，
  //   组件内部的 useCurrentFrame() 是**分镜内相对帧**。直接传绝对值 → 除了前几段，
  //   后面所有分镜的 idx 恒为最后一句，字幕整段只剩尾句（成片里最刺眼的那个 bug）。
  //   这里换算成分镜内相对帧，Subtitle 内部再按帧比较。
  // cues 直接传「分镜内相对帧」：序列的绝对偏移由 Sequence 负责，组件只看自己这一段的帧号。
  const p = { lines: shot.lines, cues: cueFrames(shot).map((f) => Math.max(0, f - toFrames(shot.from))), shot };

  switch (shot.id) {
    case "s01":
      return <S01 {...p} />;
    case "s02":
      return <S02 {...p} />;
    case "s03":
      return <S03 {...p} />;
    case "s04":
      return <S04 {...p} />;
    case "s05":
      return (
        <SkillShot
          {...p}
          kicker="anthropics/skills"
          name="anthropics/skills"
          star="207k ★ · 22 skill"
          earn={["Office / PDF 解析不用自己写", "文档、表格、幻灯片都有现成流程"]}
          rule={["上下标必须用标签：<sub> / <super>，不能靠字体"]}
          cost={["它自己踩过这个坑 —— H₂O 渲染成黑方块"]}
          stage={<StagePdf />}
        />
      );
    case "s06":
      return (
        <SkillShot
          {...p}
          kicker="obra/superpowers"
          name="obra/superpowers"
          star="336k ★ · 15 skill"
          earn={["从零做项目，AI 不会乱写", "十五个 skill 串成一条开发流程"]}
          rule={["每一步都不许跳 —— 先想、再写测试、再实现"]}
          cost={["改一行代码，它也要你走完全程 · 流程是真的重"]}
          stage={<StageSuperpowers />}
        />
      );
    case "s07":
      return <S07 {...p} />;
    case "s08":
      return <S08 {...p} />;
    case "s09":
      return <S09 {...p} />;
    case "s10":
      return <S10 {...p} />;
    case "s11":
      return <S11 {...p} />;
    case "s12":
      return <S12 {...p} />;
    default:
      return null;
  }
};

/** 每段人声覆盖的帧长：本段 + 下一段前的空隙，最多 3.5s */
const voiceLen = (shot: Shot) => Math.min(toFrames(shot.dur + 3.5), toFrames(shot.dur + 3.5));

export const SkillPipeline: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {BGM_ON ? <Audio src={staticFile(BGM)} volume={0.26} loop /> : null}

      {SHOTS.map((shot) => {
        const r = shotRange(shot);
        return (
          <React.Fragment key={shot.id}>
            {VOICE_ON ? (
              <Sequence from={r.from} durationInFrames={voiceLen(shot)}>
                <Audio src={staticFile(voiceOf(shot.id))} volume={1.0} />
              </Sequence>
            ) : null}

            <Sequence
              from={r.from}
              durationInFrames={r.durationInFrames}
              name={`${shot.id} ${shot.label}`}
            >
              <ShotPicture shot={shot} />
            </Sequence>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

export const AUDIO_HINT = { FPS, TOTAL_SEC };
