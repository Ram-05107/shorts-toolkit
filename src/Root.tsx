import React from "react";
import { Composition } from "remotion";
import { DinoShort } from "./DinoShort";
import { HabitShort } from "./HabitShort";
import { FPS, HEIGHT, TIMELINE, WIDTH } from "./script";
import { TIMELINE as HABIT_TIMELINE } from "./habitsScript";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DinoShort"
        component={DinoShort}
        durationInFrames={TIMELINE.durationInFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="HabitShort"
        component={HabitShort}
        durationInFrames={HABIT_TIMELINE.durationInFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
