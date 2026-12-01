import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {FINALE, finaleFrames, Pair, pairFrames, pairStart, sec} from '../edit';
import {SAFE, SAFE_BOX, SAFE_CENTER_X} from '../safezone';
import {BODY, COLORS, DISPLAY, EMOJI} from '../theme';
import {Sparkles} from './Graphics';

const N = FINALE.pairs.length;
const pad2 = (n: number) => String(n).padStart(2, '0');
const stillSrc = (i: number) => staticFile(`stills/after-${pad2(i + 1)}.jpg`);

/* ------------------------------------------------------------------ */
/* Opener: "SEBELUM & SELEPAS"                                          */
/* ------------------------------------------------------------------ */
const Opener: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = spring({frame, fps, config: {damping: 14, stiffness: 160}});
  const t1 = spring({frame: frame - 3, fps, config: {damping: 12, stiffness: 170}});
  const t2 = spring({frame: frame - 8, fps, config: {damping: 12, stiffness: 170}});
  const t3 = spring({frame: frame - 13, fps, config: {damping: 12, stiffness: 170}});
  const line = interpolate(frame, [6, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const out = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoom = interpolate(frame, [0, durationInFrames], [1.15, 1.05]);
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.ink, opacity: out}}>
      {/* blurred wall of results as backdrop */}
      <AbsoluteFill style={{transform: `scale(${zoom})`, filter: 'blur(14px) brightness(0.55)', display: 'flex', flexWrap: 'wrap'}}>
        {FINALE.pairs.map((_, i) => (
          <Img key={i} src={stillSrc(i)} style={{width: 360, height: 480, objectFit: 'cover'}} />
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 45% 45%, rgba(224,35,126,0.35), rgba(27,18,32,0.85) 75%)'}} />
      <div
        style={{
          position: 'absolute',
          left: SAFE_BOX.x,
          width: SAFE_BOX.width,
          top: SAFE.top,
          height: SAFE_BOX.height,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, letterSpacing: 10, color: COLORS.gold, opacity: k, transform: `translateY(${(1 - k) * 20}px)`}}>
          HASIL KELAS MAKEUP
        </div>
        <div style={{width: 360 * line, height: 3, background: COLORS.gold, margin: '22px 0 26px'}} />
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 118, lineHeight: 0.95, color: COLORS.white, transform: `scale(${t1})`, letterSpacing: 2}}>
          SEBELUM
        </div>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, color: COLORS.pink, transform: `scale(${t2})`, margin: '6px 0'}}>&amp;</div>
        <div
          style={{
            fontFamily: DISPLAY,
            fontWeight: 900,
            fontSize: 118,
            lineHeight: 0.95,
            letterSpacing: 2,
            transform: `scale(${t3})`,
            backgroundImage: `linear-gradient(90deg, ${COLORS.pink}, ${COLORS.gold})`,
            WebkitBackgroundClip: 'text',
            color: 'transparent',
          }}
        >
          SELEPAS
        </div>
        <div style={{marginTop: 30, fontFamily: BODY, fontWeight: 600, fontSize: 36, color: 'rgba(255,255,255,0.9)', opacity: t3, letterSpacing: 1}}>
          {N} peserta · 1 kelas
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Before -> After scene with slider wipe                              */
/* ------------------------------------------------------------------ */
const Label: React.FC<{kind: 'before' | 'after'; text: string; progress: number; exit: number}> = ({kind, text, progress, exit}) => {
  const isAfter = kind === 'after';
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_BOX.x,
        width: SAFE_BOX.width,
        bottom: SAFE.bottom + 70,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: progress * (1 - exit),
        transform: `translateX(${(1 - progress) * (isAfter ? 80 : -80) - exit * 80}px)`,
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 900,
          fontSize: 34,
          letterSpacing: 8,
          color: isAfter ? COLORS.white : COLORS.white,
          background: isAfter ? `linear-gradient(90deg, ${COLORS.pinkDeep}, ${COLORS.pink})` : 'rgba(27,18,32,0.78)',
          border: isAfter ? 'none' : '2px solid rgba(255,255,255,0.55)',
          padding: '10px 26px 10px 34px',
          borderRadius: 999,
          boxShadow: isAfter ? '0 8px 24px rgba(224,35,126,0.5)' : '0 6px 18px rgba(0,0,0,0.35)',
        }}
      >
        {isAfter ? 'SELEPAS' : 'SEBELUM'}
        {isAfter ? <span style={{fontFamily: EMOJI, letterSpacing: 0, marginLeft: 6}}>✨</span> : null}
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily: BODY,
          fontWeight: 700,
          fontSize: 46,
          color: COLORS.white,
          textShadow: '0 3px 12px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)',
          textAlign: 'center',
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Counter: React.FC<{index: number}> = ({index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = spring({frame, fps, config: {damping: 16, stiffness: 200}});
  return (
    <div style={{position: 'absolute', top: SAFE.top + 20, left: SAFE.left, width: SAFE_BOX.width}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 14, textShadow: '0 2px 10px rgba(0,0,0,0.6)'}}>
        <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 26, letterSpacing: 6, color: COLORS.white}}>PESERTA</span>
        <span style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 54, color: COLORS.gold, transform: `translateY(${(1 - k) * 18}px)`, display: 'inline-block', opacity: k}}>
          {pad2(index + 1)}
        </span>
        <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 26, color: 'rgba(255,255,255,0.75)'}}>/ {pad2(N)}</span>
      </div>
      {/* progress segments */}
      <div style={{display: 'flex', gap: 6, marginTop: 10, width: 420}}>
        {FINALE.pairs.map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 3,
              background: i < index ? COLORS.pink : i === index ? COLORS.gold : 'rgba(255,255,255,0.35)',
              boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
            }}
          />
        ))}
      </div>
    </div>
  );
};

const PairScene: React.FC<{pair: Pair; index: number}> = ({pair, index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const hold = sec(FINALE.beforeHold);
  const wipe = sec(FINALE.wipe);
  const total = pairFrames();
  const afterLen = total - hold;

  const reveal = interpolate(frame, [hold, hold + wipe], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const enter = spring({frame, fps, config: {damping: 18, stiffness: 180}});
  const beforeZoom = (pair.zoomBefore ?? 1) * interpolate(frame, [0, hold + wipe], [1.06, 1.0]) + (1 - enter) * 0.08;
  const afterZoom = interpolate(frame, [hold, total], [1.0, 1.06], {extrapolateLeft: 'clamp'});

  const beforeLabelIn = spring({frame: frame - 2, fps, config: {damping: 15, stiffness: 190}});
  const beforeLabelOut = interpolate(frame, [hold, hold + wipe * 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const afterLabelIn = spring({frame: frame - (hold + Math.round(wipe * 0.6)), fps, config: {damping: 13, stiffness: 190}});

  const dividerX = reveal * 1080;
  const dividerOpacity = reveal > 0 && reveal < 1 ? 1 : 0;

  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {/* BEFORE */}
      <AbsoluteFill style={{transform: `scale(${beforeZoom})`}}>
        <OffthreadVideo
          src={staticFile(FINALE.video)}
          trimBefore={sec(pair.before)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
      {/* subtle desaturation on BEFORE for contrast */}
      <AbsoluteFill style={{background: 'rgba(30,25,35,0.12)', mixBlendMode: 'multiply'}} />

      {/* AFTER revealed by slider */}
      <Sequence from={hold} durationInFrames={afterLen} layout="none">
        <AbsoluteFill style={{clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`}}>
          <AbsoluteFill style={{transform: `scale(${afterZoom})`}}>
            <OffthreadVideo
              src={staticFile(FINALE.video)}
              trimBefore={sec(pair.after)}
              playbackRate={FINALE.afterRate}
              muted
              style={{width: '100%', height: '100%', objectFit: 'cover'}}
            />
          </AbsoluteFill>
        </AbsoluteFill>
      </Sequence>

      {/* divider + handle */}
      <div
        style={{
          position: 'absolute',
          left: dividerX - 3,
          top: 0,
          width: 6,
          height: 1920,
          background: COLORS.white,
          opacity: dividerOpacity,
          boxShadow: '0 0 24px rgba(255,255,255,0.9)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: dividerX - 40,
          top: 960 - 40,
          width: 80,
          height: 80,
          borderRadius: 40,
          background: COLORS.white,
          opacity: dividerOpacity,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: DISPLAY,
          fontWeight: 900,
          fontSize: 30,
          color: COLORS.pinkDeep,
          boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
        }}
      >
        ‹ ›
      </div>

      {/* readability gradient behind bottom labels */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />

      <Counter index={index} />
      <Label kind="before" text={FINALE.beforeLine} progress={beforeLabelIn} exit={beforeLabelOut} />
      {frame >= hold ? <Label kind="after" text={pair.line} progress={afterLabelIn} exit={0} /> : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* CTA: photo wall of all participants + message                       */
/* ------------------------------------------------------------------ */
const CTA: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const card = spring({frame: frame - 14, fps, config: {damping: 12, stiffness: 160}});
  const btn = spring({frame: frame - 24, fps, config: {damping: 8, stiffness: 220}});
  const pulse = 1 + Math.max(0, Math.sin((frame - 30) / 4)) * 0.05;
  const fadeAll = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cols = 4;
  const gap = 12;
  const tileW = (SAFE_BOX.width - gap * (cols - 1)) / cols;
  const tileH = tileW * (4 / 3);

  return (
    <AbsoluteFill style={{opacity: fadeAll, background: `radial-gradient(circle at 50% 30%, ${COLORS.cream} 0%, #FFD1E6 45%, ${COLORS.pink} 100%)`}}>
      <div
        style={{
          position: 'absolute',
          left: SAFE_BOX.x,
          top: SAFE.top + 20,
          width: SAFE_BOX.width,
          display: 'flex',
          flexWrap: 'wrap',
          gap,
        }}
      >
        {FINALE.pairs.map((_, i) => {
          const s = spring({frame: frame - i * 1.5, fps, config: {damping: 11, stiffness: 200}});
          const rot = (random(`r${i}`) - 0.5) * 7;
          return (
            <div
              key={i}
              style={{
                width: tileW,
                height: tileH,
                borderRadius: 14,
                overflow: 'hidden',
                border: '5px solid white',
                boxSizing: 'border-box',
                boxShadow: '0 10px 22px rgba(27,18,32,0.3)',
                transform: `scale(${s}) rotate(${rot * s}deg)`,
              }}
            >
              <Img src={stillSrc(i)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 - 0.08 * (frame / durationInFrames)})`}} />
            </div>
          );
        })}
      </div>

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
          padding: '26px 26px 28px',
          textAlign: 'center',
        }}
      >
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 48, color: COLORS.ink, lineHeight: 1.1}}>
          Tahniah semua peserta! <span style={{fontFamily: EMOJI}}>🎉</span>
        </div>
        <div
          style={{
            display: 'inline-block',
            marginTop: 20,
            fontFamily: DISPLAY,
            fontWeight: 900,
            fontSize: 54,
            lineHeight: 1.1,
            color: COLORS.white,
            background: `linear-gradient(90deg, ${COLORS.pinkDeep}, ${COLORS.pink})`,
            padding: '16px 34px 18px',
            borderRadius: 999,
            transform: `scale(${btn * pulse})`,
            boxShadow: '0 8px 0 rgba(0,0,0,0.25)',
          }}
        >
          Semoga terus konsisten <span style={{fontFamily: EMOJI}}>✨</span>
        </div>
        <div style={{marginTop: 18, fontFamily: BODY, fontWeight: 700, fontSize: 36, color: COLORS.pinkDeep}}>
          Glow up bermula hari ini <span style={{fontFamily: EMOJI}}>💖</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
export const Finale: React.FC = () => {
  const total = finaleFrames();
  const opener = sec(FINALE.openerSeconds);
  const cta = sec(FINALE.ctaSeconds);
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {FINALE.pairs.map((p, i) => (
        <Sequence key={i} from={pairStart(i)} durationInFrames={pairFrames()} name={`pair-${i + 1}`}>
          <PairScene pair={p} index={i} />
        </Sequence>
      ))}
      <Sequence durationInFrames={opener} name="opener">
        <Opener durationInFrames={opener} />
      </Sequence>
      <Sequence from={total - cta} durationInFrames={cta} name="cta">
        <CTA durationInFrames={cta} />
      </Sequence>
      <Sparkles count={14} />
      {/* Montage music runs continuously under the recut */}
      <Audio
        src={staticFile(FINALE.audio)}
        volume={(f) => interpolate(f, [0, 6, total - sec(1.5), total], [0, 0.9, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
      />
    </AbsoluteFill>
  );
};
