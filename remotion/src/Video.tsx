import React from "react";
import { Composition } from "remotion";
import { SkillPipeline } from "./Root";
import { ThumbLight } from "./CoverLight";
import { DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="SkillPipeline"
      component={SkillPipeline}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="Cover43"
      component={ThumbLight}
      durationInFrames={150}
      fps={FPS}
      width={1440}
      height={1080}
      defaultProps={{ ratio: "4x3" as const }}
    />
    <Composition
      id="Cover34"
      component={ThumbLight}
      durationInFrames={150}
      fps={FPS}
      width={1080}
      height={1440}
      defaultProps={{ ratio: "3x4" as const }}
    />
  </>
);
