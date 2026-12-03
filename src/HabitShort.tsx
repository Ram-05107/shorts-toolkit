import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ACCENT, FONT, PAPER } from "./icons";
import { Backdrop, CaptionView } from "./DinoShort";
import { HabitIcon } from "./habitArt";
import { SOUNDS, TIMELINE, MUSIC_CUES } from "./habitsScript";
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

// The lo-fi bed, held well under the voice. It cuts out for a second as the
// film leans in, lifts through the last montage, and settles under the sigh.
// Remotion wants its keys strictly increasing and inside the film, so every
// point is clamped and a point that would repeat or overtake is dropped.
const BASE = 0.16;
const SWELL = 0.2;
const MUTE_FRAMES = 30; // the one second the music drops out for

const gainPoints = (durationInFrames: number): { frames: number[]; values: number[] } => {
  const { duckStart, swellStart, settleStart } = MUSIC_CUES;
  const points: [number, number][] = [
    [0, BASE],
    [duckStart, BASE],
    [duckStart + 6, 0],
    [duckStart + MUTE_FRAMES, 0],
    [duckStart + MUTE_FRAMES + 10, BASE],
    [swellStart, BASE],
    [Math.max(swellStart + 20, settleStart), SWELL],
    [Math.max(settleStart + 1, durationInFrames - 36), SWELL],
    [durationInFrames, 0],
  ];

  const frames: number[] = [];
  const values: number[] = [];
  for (const [frame, value] of points) {
    const at = Math.max(0, Math.min(durationInFrames, Math.round(frame)));
    if (frames.length > 0 && at <= frames[frames.length - 1]) continue;
    frames.push(at);
    values.push(value);
  }
  return { frames, values };
};

const MusicBed: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { frames, values } = gainPoints(durationInFrames);

  if (frames.length < 2) return null;
  return <Audio src={staticFile("music.mp3")} volume={interpolate(frame, frames, values, clamp)} />;
};

export const HabitShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <Backdrop />

      {TIMELINE.hasAudio ? <Audio src={staticFile("voiceover.mp3")} /> : null}
      {TIMELINE.hasAudio ? <MusicBed /> : null}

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
