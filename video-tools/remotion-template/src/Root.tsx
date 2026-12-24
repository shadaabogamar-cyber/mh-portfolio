import React from 'react';
import {AbsoluteFill, Composition, interpolate, useCurrentFrame} from 'remotion';

const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill
      dir="rtl"
      style={{background: '#111', color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontFamily: 'sans-serif'}}
    >
      <div style={{opacity}}>أهلاً Remotion</div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <Composition id="Main" component={Main} durationInFrames={60} fps={30} width={1920} height={1080} />
);
