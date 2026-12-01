import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SAFE, SAFE_BOX} from '../safezone';

/** Preview-only overlay showing TikTok / IG Reels UI zones. Not rendered in the final export. */
export const SafeZoneOverlay: React.FC = () => {
  const red = 'rgba(255,0,60,0.28)';
  const label: React.CSSProperties = {
    position: 'absolute',
    color: 'white',
    fontFamily: 'sans-serif',
    fontWeight: 700,
    fontSize: 30,
    textShadow: '0 2px 4px #000',
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SAFE.top, background: red}} />
      <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: SAFE.bottom, background: red}} />
      <div style={{position: 'absolute', right: 0, top: SAFE.top, width: SAFE.right, height: SAFE_BOX.height, background: red}} />
      <div style={{position: 'absolute', left: 0, top: SAFE.top, width: SAFE.left, height: SAFE_BOX.height, background: red}} />
      <div
        style={{
          position: 'absolute',
          left: SAFE_BOX.x,
          top: SAFE_BOX.y,
          width: SAFE_BOX.width,
          height: SAFE_BOX.height,
          border: '4px dashed #00FF9C',
          boxSizing: 'border-box',
        }}
      />
      <div style={{...label, top: 90, left: 0, width: 1080, textAlign: 'center'}}>Following | For You · Reels header</div>
      {/* Action column mock */}
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            right: 40,
            top: 980 + i * 150,
            width: 90,
            height: 90,
            borderRadius: 45,
            background: 'rgba(255,255,255,0.55)',
          }}
        />
      ))}
      <div style={{...label, left: 40, bottom: 330}}>@username · caption text ...</div>
      <div style={{...label, left: 40, bottom: 270, fontSize: 26}}>♪ original sound</div>
      <div style={{...label, left: 0, bottom: 60, width: 1080, textAlign: 'center'}}>Navigation bar</div>
      <div style={{...label, left: SAFE_BOX.x + 10, top: SAFE_BOX.y + SAFE_BOX.height - 44, color: '#00FF9C', fontSize: 26}}>
        SAFE ZONE (TikTok + IG Reels)
      </div>
    </AbsoluteFill>
  );
};
