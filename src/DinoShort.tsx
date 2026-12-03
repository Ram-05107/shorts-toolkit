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
import { FONT, INK, PAPER, ACCENT, Icon, StickGuy } from "./icons";
import { TIMELINE } from "./script";
import type { Caption, Scene } from "./script";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Backdrop: React.FC = () => (
  <>
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, #fffdf7 0%, ${PAPER} 62%, #ebe3d3 100%)`,
      }}
    />
    <AbsoluteFill
      style={{
        opacity: 0.1,
        backgroundImage:
          "repeating-linear-gradient(0deg, #171512 0px, #171512 1px, transparent 1px, transparent 96px)",
      }}
    />
  </>
);

const SceneView: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // One ~3 second shot: the icon draws in over the first half, then holds.
  const drawWindow = Math.max(10, Math.min(30, Math.round(durationInFrames * 0.5)));
  const p = interpolate(frame, [0, drawWindow], [0, 1], clamp);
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
          letterSpacing: 8,
          color: ACCENT,
          padding: "0 60px",
        }}
      >
        {scene.kicker}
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
        <Icon name={scene.icon} p={p} />
      </div>

      {scene.stick ? <StickGuy p={p} /> : null}
    </AbsoluteFill>
  );
};

export const CaptionView: React.FC<{ caption: Caption }> = ({ caption }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const enter = interpolate(frame, [0, 3], [0, 1], clamp);
  const leave = interpolate(frame, [durationInFrames - 4, durationInFrames - 1], [1, 0], clamp);
  const opacity = Math.min(enter, leave);
  const lift = interpolate(enter, [0, 1], [18, 0]);

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 250 }}>
      <div
        style={{
          opacity,
          transform: `translateY(${lift}px)`,
          maxWidth: 940,
          padding: "24px 42px",
          borderRadius: 20,
          backgroundColor: INK,
          color: PAPER,
          fontFamily: FONT,
          fontSize: 92,
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: -1,
          textAlign: "center",
        }}
      >
        {caption.text}
      </div>
    </AbsoluteFill>
  );
};

export const DinoShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <Backdrop />

      {TIMELINE.hasAudio ? <Audio src={staticFile("voiceover.mp3")} /> : null}

      {/* A whoosh on every cut, so the loop changes land. */}
      {TIMELINE.hasAudio
        ? TIMELINE.scenes.slice(1).map((scene, i) => (
            <Sequence
              key={`whoosh-${i}`}
              from={Math.max(0, scene.startFrame - 5)}
              durationInFrames={20}
            >
              <Audio src={staticFile("whoosh.wav")} volume={0.45} />
            </Sequence>
          ))
        : null}

      {TIMELINE.scenes.map((scene, i) => (
        <Sequence
          key={`scene-${i}`}
          from={scene.startFrame}
          durationInFrames={Math.max(1, scene.endFrame - scene.startFrame)}
        >
          <SceneView scene={scene} />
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
