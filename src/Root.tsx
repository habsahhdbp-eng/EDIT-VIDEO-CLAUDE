import React from 'react';
import {Composition} from 'remotion';
import {FPS, HEIGHT, timeline, WIDTH} from './edit';
import {KelasMakeup} from './KelasMakeup';

export const RemotionRoot: React.FC = () => {
  const {total} = timeline();
  return (
    <>
      <Composition
        id="KelasMakeup"
        component={KelasMakeup}
        durationInFrames={total}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{showSafeZone: false}}
      />
      {/* Same edit with the TikTok/IG UI overlay, for checking text placement */}
      <Composition
        id="KelasMakeupSafeZone"
        component={KelasMakeup}
        durationInFrames={total}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{showSafeZone: true}}
      />
    </>
  );
};
