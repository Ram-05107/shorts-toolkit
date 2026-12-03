import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ACCENT, FONT, PAPER } from "./icons";
import { Backdrop, CaptionView } from "./DinoShort";
import { HabitIcon } from "./habitArt";
import { SOUNDS, TIMELINE } from "./habitsScript";
import type { HabitShot } from "./habitsScript";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// One shot: the art draws in over its first second, the kicker fades in above it.
const ShotView: React.FC<{ shot: HabitShot }> = ({ shot }) => {
  const frame = useCurrentFrame();

  const p = interpolate(frame, [0, 30], [0, 1], clamp);
  const kicker = interpolate(frame, [0, 5], [0, 1], clamp);
  const punch = interpolate(frame, [0, 4], [0.96, 1], clamp);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 186,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: kicker,
          fontFamily: FONT,
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: 4,
          lineHeight: 1.25,
          color: ACCENT,
          padding: "0 60px",
        }}
      >
        {shot.kicker}
      </div>

      <div
        style={{
          position: "absolute",
          top: 290,
          left: 0,
          right: 0,
          height: 780,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${punch})`,
        }}
      >
        <HabitIcon art={shot.art} p={p} />
      </div>
    </AbsoluteFill>
  );
};

export const HabitShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <Backdrop />

      {TIMELINE.hasAudio ? <Audio src={staticFile("voiceover.mp3")} /> : null}

      {SOUNDS.map((sound, i) => (
        <Sequence key={`sfx-${i}`} from={sound.startFrame} durationInFrames={45}>
          <Audio src={staticFile(sound.file)} volume={sound.volume} />
        </Sequence>
      ))}

      {TIMELINE.scenes.map((shot, i) => (
        <Sequence
          key={`shot-${i}`}
          from={shot.startFrame}
          durationInFrames={Math.max(1, shot.endFrame - shot.startFrame)}
        >
          <ShotView shot={shot} />
        </Sequence>
      ))}

      {TIMELINE.captions.map((caption, i) => (
        <Sequence
          key={`caption-${i}`}
          from={caption.startFrame}
          durationInFrames={Math.max(2, caption.endFrame - caption.startFrame)}
        >
          <CaptionView caption={caption} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
