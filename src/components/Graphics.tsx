import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SAFE, SAFE_BOX, SAFE_CENTER_X} from '../safezone';
import {BODY, COLORS, DISPLAY, EMOJI} from '../theme';

/** Step badge: slides in at the top-left of the safe zone. */
export const StepBadge: React.FC<{kicker: string; title: string; durationInFrames: number}> = ({
  kicker,
  title,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: frame - 4, fps, config: {damping: 13, stiffness: 160}});
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const x = interpolate(enter, [0, 1], [-520, 0]) - exit * 520;
  const kickerIn = spring({frame: frame - 10, fps, config: {damping: 12, stiffness: 200}});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: SAFE.top + 20, left: SAFE.left, transform: `translateX(${x}px)`}}>
        <div
          style={{
            display: 'inline-block',
            fontFamily: DISPLAY,
            fontWeight: 900,
            fontSize: 34,
            letterSpacing: 4,
            color: COLORS.ink,
            background: COLORS.gold,
            padding: '8px 18px',
            borderRadius: 12,
            transform: `scale(${kickerIn}) rotate(-3deg)`,
            transformOrigin: 'left center',
            boxShadow: '0 6px 0 rgba(0,0,0,0.25)',
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: DISPLAY,
            fontWeight: 900,
            fontSize: 62,
            color: COLORS.white,
            background: `linear-gradient(90deg, ${COLORS.pinkDeep}, ${COLORS.pink})`,
            padding: '12px 28px 14px',
            borderRadius: 20,
            boxShadow: '0 10px 30px rgba(224,35,126,0.45), 0 6px 0 rgba(0,0,0,0.2)',
            maxWidth: SAFE_BOX.width,
            whiteSpace: 'nowrap',
          }}
        >
          <EmojiText text={title} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Renders emoji with the colour-emoji font while keeping text in the display font. */
export const EmojiText: React.FC<{text: string}> = ({text}) => {
  const parts = Array.from(text.matchAll(/(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)|([^\p{Extended_Pictographic}]+)/gu));
  return (
    <>
      {parts.map((m, i) =>
        m[1] ? (
          <span key={i} style={{fontFamily: EMOJI}}>
            {m[1]}
          </span>
        ) : (
          <span key={i}>{m[2]}</span>
        ),
      )}
    </>
  );
};

/** Tip card: pops up just above the captions area. */
export const TipCard: React.FC<{text: string; durationInFrames: number; low?: boolean}> = ({text, durationInFrames, low}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 11, stiffness: 180}});
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bulb = 1 + Math.sin(frame / 4) * 0.06;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: SAFE_CENTER_X,
          bottom: SAFE.bottom + (low ? 80 : 330),
          transform: `translateX(-50%) scale(${enter * exit}) rotate(${interpolate(enter, [0, 1], [-8, -2])}deg)`,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          background: COLORS.cream,
          border: `5px solid ${COLORS.ink}`,
          borderRadius: 28,
          padding: '18px 30px',
          boxShadow: `10px 10px 0 ${COLORS.pink}`,
          maxWidth: SAFE_BOX.width - 40,
        }}
      >
        <span style={{fontFamily: EMOJI, fontSize: 64, transform: `scale(${bulb})`}}>💡</span>
        <div>
          <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 28, color: COLORS.pinkDeep, letterSpacing: 3}}>
            TIP
          </div>
          <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 44, color: COLORS.ink, lineHeight: 1.15}}>{text}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Emoji sticker with elastic pop + gentle float. */
export const EmojiSticker: React.FC<{emoji: string; x: number; y: number; size?: number; rotate?: number; durationInFrames: number}> = ({
  emoji,
  x,
  y,
  size = 120,
  rotate = 0,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 7, stiffness: 220, mass: 0.6}});
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + Math.sin(frame / 7) * 10,
        fontFamily: EMOJI,
        fontSize: size,
        transform: `scale(${s * out}) rotate(${rotate + Math.sin(frame / 9) * 6}deg)`,
        filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.35))',
      }}
    >
      {emoji}
    </div>
  );
};

/** White flash + radial burst used on segment cuts. */
export const FlashTransition: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 2, 9], [0.0, 0.85, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, rgba(255,255,255,${o}) 0%, rgba(255,214,235,${o * 0.8}) 55%, rgba(255,79,163,${o * 0.5}) 100%)`}} />;
};

/** HOOK title: big punchy headline in the top of the safe zone. */
export const HookTitle: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const l1 = spring({frame, fps, config: {damping: 10, stiffness: 200}});
  const l2 = spring({frame: frame - 6, fps, config: {damping: 10, stiffness: 200}});
  const l3 = spring({frame: frame - 12, fps, config: {damping: 9, stiffness: 220}});
  const shrink = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.back(2)),
  });
  const wobble = Math.sin(frame / 6) * 1.5;
  const line: React.CSSProperties = {
    fontFamily: DISPLAY,
    fontWeight: 900,
    textTransform: 'uppercase',
    lineHeight: 1,
    WebkitTextStroke: `12px ${COLORS.ink}`,
    paintOrder: 'stroke fill',
    textShadow: `0 10px 0 ${COLORS.ink}`,
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: SAFE.top + 10,
          left: SAFE_BOX.x,
          width: SAFE_BOX.width,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${shrink}) rotate(${wobble - 2}deg)`,
        }}
      >
        <div style={{...line, fontSize: 70, color: COLORS.white, transform: `scale(${l1})`}}>Bila kelas</div>
        <div
          style={{
            ...line,
            fontSize: 108,
            color: COLORS.white,
            background: COLORS.pink,
            padding: '6px 26px 14px',
            borderRadius: 22,
            margin: '10px 0',
            WebkitTextStroke: `0px`,
            textShadow: '0 6px 0 rgba(0,0,0,0.25)',
            transform: `scale(${l2}) rotate(-3deg)`,
            boxShadow: `0 12px 0 ${COLORS.ink}`,
          }}
        >
          Makeup
        </div>
        <div style={{...line, fontSize: 70, color: COLORS.gold, transform: `scale(${l3})`}}>
          masuk KPI <span style={{fontFamily: EMOJI, WebkitTextStroke: '0px', textShadow: 'none'}}>😂</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Floating sparkles for the finale. */
export const Sparkles: React.FC<{count?: number}> = ({count = 26}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(count).fill(0).map((_, i) => {
        const x = random(`x${i}`) * 1080;
        const speed = 0.6 + random(`s${i}`) * 1.6;
        const y = 1920 - ((frame * speed * 4 + random(`y${i}`) * 1920) % 2100);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / (6 + random(`t${i}`) * 8) + i));
        const size = 14 + random(`z${i}`) * 26;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              opacity: tw * 0.9,
              transform: `rotate(45deg) scale(${tw})`,
              background: i % 3 === 0 ? COLORS.gold : COLORS.white,
              clipPath: 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)',
              filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.9))',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
