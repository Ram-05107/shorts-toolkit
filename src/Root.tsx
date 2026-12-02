import React from "react";
import { Composition } from "remotion";
import { Short } from "./Short";
import type { ShortProps } from "./Short";

const defaultProps: ShortProps = {
  headline: "Shorts Toolkit",
  sub: "Dirender di GitHub Actions, tanpa buka laptop.",
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Short"
      component={Short}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
    />
  );
};
