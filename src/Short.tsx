import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const PAPER = "#f2ece0";
const INK = "#141414";
const ACCENT = "#d8442f";

export type ShortProps = {
  headline: string;
  sub: string;
};

// 9:16, 1080x1920. This is the placeholder composition: it proves the whole
// pipeline (install -> render -> artifact) works before you point a real
// skill at it. Swap the scenes for whatever the skills generate in src/.
const TitleCard: React.FC<ShortProps> = ({ headline, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rise = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 26,
  });
  const fadeIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 80px",
      }}
    >
      <div
        style={{
          transform: `translateY(${interpolate(rise, [0, 1], [90, 0])}px)`,
          opacity: fadeIn,
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 120,
            height: 12,
            backgroundColor: ACCENT,
            margin: "0 auto 44px",
          }}
        />
        <h1
          style={{
            margin: 0,
            fontFamily: "system-ui, sans-serif",
            fontSize: 128,
            lineHeight: 1.02,
            letterSpacing: -5,
            fontWeight: 800,
            color: INK,
          }}
        >
          {headline}
        </h1>
        <p
          style={{
            margin: "40px 0 0",
            fontFamily: "system-ui, sans-serif",
            fontSize: 46,
            lineHeight: 1.3,
            fontWeight: 500,
            color: "rgba(20, 20, 20, 0.62)",
          }}
        >
          {sub}
        </p>
      </div>
    </AbsoluteFill>
  );
};

const CAPTION = "Semua skill dan tool, dirender di GitHub Actions.";

const CaptionLine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = CAPTION.split(" ");
  const framesPerWord = 6;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 300,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 22px",
          maxWidth: 860,
          fontFamily: "system-ui, sans-serif",
          fontSize: 78,
          lineHeight: 1.18,
          fontWeight: 800,
          color: INK,
        }}
      >
        {words.map((word, i) => {
          const pop = spring({
            frame: frame - i * framesPerWord,
            fps,
            config: { damping: 200 },
            durationInFrames: 12,
          });
          return (
            <span
              key={`${word}-${i}`}
              style={{
                display: "inline-block",
                opacity: interpolate(pop, [0, 1], [0, 1], {
                  extrapolateRight: "clamp",
                }),
                transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px)`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Short: React.FC<ShortProps> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const cut = Math.round(durationInFrames * 0.62);

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <Sequence from={0} durationInFrames={cut}>
        <TitleCard {...props} />
      </Sequence>
      <Sequence from={cut - 8}>
        <CaptionLine />
      </Sequence>
    </AbsoluteFill>
  );
};
