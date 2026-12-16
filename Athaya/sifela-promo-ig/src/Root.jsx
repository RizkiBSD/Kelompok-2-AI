import React from 'react';
import { Composition } from 'remotion';
import { SifelaPromoIG } from './SifelaPromoIG';

export const RemotionRoot = () => {
  return (
    <Composition
      id="SifelaPromoIG"
      component={SifelaPromoIG}
      durationInFrames={750}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
