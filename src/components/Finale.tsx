import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FINALE, finaleFrames, sec} from '../edit';
import {SAFE, SAFE_BOX, SAFE_CENTER_X} from '../safezone';
import {BODY, COLORS, DISPLAY, EMOJI} from '../theme';
import {Sparkles} from './Graphics';

const FinaleTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame, fps, config: {damping: 9, stiffness: 180}});
  const b = spring({frame: frame - 8, fps, config: {damping: 12, stiffness: 160}});
  const shine = interpolate(frame % 60, [0, 60], [-120, 220]);
  return (
    <div
      style={{
        position: 'absolute',
        top: SAFE.top + 10,
        left: SAFE_BOX.x,
        width: SAFE_BOX.width,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 900,
          fontSize: 94,
          lineHeight: 1,
          textTransform: 'uppercase',
          backgroundImage: `linear-gradient(100deg, ${COLORS.gold} 0%, #fff ${shine - 20}%, ${COLORS.gold} ${shine}%, ${COLORS.pink} 120%)`,
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          filter: `drop-shadow(0 8px 0 ${COLORS.ink}) drop-shadow(0 0 24px rgba(255,79,163,0.6))`,
          transform: `scale(${a}) rotate(-3deg)`,
        }}
      >
        Hasil akhir
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: BODY,
          fontWeight: 800,
          fontSize: 46,
          color: COLORS.white,
          background: 'rgba(27,18,32,0.72)',
          padding: '10px 26px',
          borderRadius: 999,
          transform: `translateY(${interpolate(b, [0, 1], [30, 0])}px)`,
          opacity: b,
        }}
      >
        Dari "pucat lesi" ➜ GLOWING <span style={{fontFamily: EMOJI}}>✨</span>
      </div>
    </div>
  );
};

const FinaleTag: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame, fps, config: {damping: 14, stiffness: 160}});
  return (
    <div
      style={{
        position: 'absolute',
        top: SAFE.top + 20,
        left: SAFE.left,
        transform: `translateX(${interpolate(a, [0, 1], [-400, 0])}px)`,
        fontFamily: DISPLAY,
        fontWeight: 900,
        fontSize: 44,
        color: COLORS.ink,
        background: COLORS.gold,
        padding: '10px 22px',
        borderRadius: 14,
        boxShadow: '0 6px 0 rgba(0,0,0,0.25)',
      }}
    >
      HASIL AKHIR <span style={{fontFamily: EMOJI}}>✨</span>
    </div>
  );
};

const CTA: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const card = spring({frame, fps, config: {damping: 11, stiffness: 170}});
  const btn = spring({frame: frame - 10, fps, config: {damping: 8, stiffness: 220}});
  const pulse = 1 + Math.max(0, Math.sin((frame - 14) / 4)) * 0.05;
  const fadeAll = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{opacity: fadeAll}}>
      <div
        style={{
          position: 'absolute',
          left: SAFE_CENTER_X,
          bottom: SAFE.bottom + 10,
          width: SAFE_BOX.width - 20,
          transform: `translateX(-50%) translateY(${interpolate(card, [0, 1], [200, 0])}px) scale(${interpolate(card, [0, 1], [0.8, 1])})`,
          opacity: card,
          background: COLORS.cream,
          borderRadius: 36,
          border: `6px solid ${COLORS.ink}`,
          boxShadow: `12px 12px 0 ${COLORS.pink}`,
          padding: '28px 26px 30px',
          textAlign: 'center',
        }}
      >
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 50, color: COLORS.ink, lineHeight: 1.1}}>
          Tahniah semua peserta! <span style={{fontFamily: EMOJI}}>🎉</span>
        </div>
        <div
          style={{
            display: 'inline-block',
            marginTop: 24,
            fontFamily: DISPLAY,
            fontWeight: 900,
            fontSize: 56,
            lineHeight: 1.1,
            color: COLORS.white,
            background: `linear-gradient(90deg, ${COLORS.pinkDeep}, ${COLORS.pink})`,
            padding: '18px 36px 20px',
            borderRadius: 999,
            transform: `scale(${btn * pulse})`,
            boxShadow: '0 8px 0 rgba(0,0,0,0.25)',
          }}
        >
          Semoga terus konsisten <span style={{fontFamily: EMOJI}}>✨</span>
        </div>
        <div style={{marginTop: 22, fontFamily: BODY, fontWeight: 700, fontSize: 38, color: COLORS.pinkDeep}}>
          Glow up bermula hari ini <span style={{fontFamily: EMOJI}}>💖</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = finaleFrames();
  const cta = sec(FINALE.ctaSeconds);
  // During the CTA the video shrinks into a polaroid at the top of the safe zone,
  // so the card below never covers a face.
  const p = spring({frame: frame - (total - cta), fps, config: {damping: 15, stiffness: 120}});
  const polScale = interpolate(p, [0, 1], [1, 0.5]);
  const polX = interpolate(p, [0, 1], [0, SAFE_CENTER_X - 540]);
  const polY = interpolate(p, [0, 1], [0, SAFE.top + 30 + 480 - 960]);
  const polRot = interpolate(p, [0, 1], [0, -2.5]);
  const enterBlur = interpolate(frame, [0, 8], [16, 0], {extrapolateRight: 'clamp'});
  const scale = interpolate(frame, [0, 10], [1.2, 1.0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, ${COLORS.cream} 0%, #FFD1E6 45%, ${COLORS.pink} 100%)`}}>
      <AbsoluteFill
        style={{
          transform: `translate(${polX}px, ${polY}px) rotate(${polRot}deg) scale(${polScale})`,
          borderRadius: 60 * p,
          border: p > 0.01 ? `${18 * p}px solid white` : undefined,
          boxShadow: p > 0.01 ? `0 40px 80px rgba(27,18,32,${0.45 * p})` : undefined,
          overflow: 'hidden',
          backgroundColor: 'black',
        }}
      >
      <AbsoluteFill style={{transform: `scale(${scale})`, filter: enterBlur > 0.1 ? `blur(${enterBlur}px)` : undefined}}>
        <OffthreadVideo
          src={staticFile(FINALE.video)}
          trimBefore={sec(FINALE.from)}
          trimAfter={sec(FINALE.to)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
      </AbsoluteFill>
      <Audio
        src={staticFile(FINALE.audio)}
        trimBefore={sec(FINALE.from)}
        trimAfter={sec(FINALE.to)}
        volume={(f) =>
          interpolate(f, [0, 6, total - sec(1.5), total], [0, 0.9, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
        }
      />
      <Sparkles />
      <Sequence durationInFrames={sec(3.4)} layout="none">
        <FinaleTitle />
      </Sequence>
      <Sequence from={sec(3.4)} durationInFrames={total - sec(3.4) - cta} layout="none">
        <FinaleTag />
      </Sequence>
      <Sequence from={total - cta} durationInFrames={cta} layout="none">
        <CTA durationInFrames={cta} />
      </Sequence>
    </AbsoluteFill>
  );
};
