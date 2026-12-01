import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Finale} from './components/Finale';
import {FlashTransition, HookTitle} from './components/Graphics';
import {SafeZoneOverlay} from './components/SafeZoneOverlay';
import {SegmentView} from './components/SegmentView';
import {FINALE, pairStart, SEGMENTS, sec, segmentFrames, sourceToSegmentFrame, timeline} from './edit';

type Sfx = {at: number; file: string; volume: number};

/** Build the sound-effect cue list from the edit (master-timeline frames). */
const buildSfx = (): Sfx[] => {
  const {starts, finaleStart, total} = timeline();
  const cues: Sfx[] = [
    {at: 0, file: 'impact.wav', volume: 0.55},
    {at: 0, file: 'whoosh.wav', volume: 0.45},
    {at: 6, file: 'pop.wav', volume: 0.4},
    {at: 12, file: 'pop-high.wav', volume: 0.4},
  ];
  SEGMENTS.forEach((seg, i) => {
    const start = starts[i];
    if (i > 0) cues.push({at: Math.max(0, start - 6), file: 'whoosh.wav', volume: 0.5});
    if (seg.badge) cues.push({at: start + 6, file: 'pop.wav', volume: 0.45});
    if (seg.tip) {
      const f = sourceToSegmentFrame(seg, seg.tip.at);
      if (f !== null) cues.push({at: start + f, file: 'ding.wav', volume: 0.35});
    }
    seg.stickers?.forEach((st) => {
      const f = sourceToSegmentFrame(seg, st.at);
      if (f !== null) cues.push({at: start + f, file: 'pop-high.wav', volume: 0.35});
    });
    seg.captions.forEach((p) => {
      if (!p.emoji) return;
      const f = sourceToSegmentFrame(seg, p.words[0].s);
      if (f !== null) cues.push({at: start + f + 3, file: 'click.wav', volume: 0.35});
    });
    // subtle click on jump cuts inside a segment
    let off = 0;
    seg.cuts.forEach((c, ci) => {
      if (ci > 0) cues.push({at: start + off, file: 'click.wav', volume: 0.18});
      off += sec(c.to) - sec(c.from);
    });
  });
  cues.push({at: finaleStart - sec(1.0), file: 'riser.wav', volume: 0.4});
  cues.push({at: finaleStart, file: 'impact.wav', volume: 0.5});
  cues.push({at: finaleStart + 2, file: 'sparkle.wav', volume: 0.45});
  // Before/after scenes: soft click on each new participant, whoosh on the slider, pop on SELEPAS
  FINALE.pairs.forEach((_, i) => {
    const ps = finaleStart + pairStart(i);
    cues.push({at: ps, file: i === 0 ? 'whoosh.wav' : 'click.wav', volume: i === 0 ? 0.35 : 0.22});
    cues.push({at: ps + sec(FINALE.beforeHold) - 2, file: 'whoosh.wav', volume: 0.22});
    cues.push({at: ps + sec(FINALE.beforeHold) + sec(FINALE.wipe) - 2, file: 'pop-high.wav', volume: 0.22});
  });
  const ctaAt = total - sec(FINALE.ctaSeconds);
  cues.push({at: ctaAt, file: 'whoosh-down.wav', volume: 0.4});
  cues.push({at: ctaAt + 10, file: 'pop.wav', volume: 0.45});
  cues.push({at: ctaAt + 12, file: 'ding.wav', volume: 0.3});
  return cues;
};

export const KelasMakeup: React.FC<{showSafeZone?: boolean}> = ({showSafeZone = false}) => {
  const {starts, finaleStart, total} = timeline();
  const sfx = buildSfx();
  const bedEnd = finaleStart + 12;
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {SEGMENTS.map((seg, i) => (
        <Sequence key={seg.id} from={starts[i]} durationInFrames={segmentFrames(seg)} name={seg.id}>
          <SegmentView segment={seg} />
        </Sequence>
      ))}

      <Sequence from={finaleStart} durationInFrames={total - finaleStart} name="finale">
        <Finale />
      </Sequence>

      {/* Hook headline over the first segment */}
      <Sequence durationInFrames={sec(3.6)} name="hook-title">
        <HookTitle durationInFrames={sec(3.6)} />
      </Sequence>

      {/* Flash on every segment change */}
      {[...starts.slice(1), finaleStart].map((s, i) => (
        <Sequence key={`fl${i}`} from={s} durationInFrames={10} name="flash">
          <FlashTransition />
        </Sequence>
      ))}

      {/* Background music bed (original, synthesized) under the talking parts */}
      <Sequence durationInFrames={bedEnd} name="music-bed">
        <Audio
          src={staticFile('sfx/music-bed.wav')}
          volume={(f) => interpolate(f, [0, 15, bedEnd - 20, bedEnd], [0, 0.13, 0.13, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      </Sequence>

      {sfx.map((c, i) => (
        <Sequence key={`sfx${i}`} from={c.at} durationInFrames={sec(2)} name={`sfx:${c.file}`}>
          <Audio src={staticFile(`sfx/${c.file}`)} volume={c.volume} />
        </Sequence>
      ))}

      {showSafeZone ? <SafeZoneOverlay /> : null}
    </AbsoluteFill>
  );
};
