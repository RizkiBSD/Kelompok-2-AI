import React from 'react';
import { Composition } from 'remotion';
import { SifelaReels } from './SifelaReels';
import { DURATION, FPS, HEIGHT, WIDTH } from './theme';

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="SifelaReels"
        component={SifelaReels}
        durationInFrames={DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
