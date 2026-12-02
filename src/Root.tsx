import React from "react";
import { Composition } from "remotion";
import { DinoShort } from "./DinoShort";
import { FPS, HEIGHT, TIMELINE, WIDTH } from "./script";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DinoShort"
      component={DinoShort}
      durationInFrames={TIMELINE.durationInFrames}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
