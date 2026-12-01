import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {cutFrames, Segment, sec, segmentFrames, sourceToSegmentFrame} from '../edit';
import {Captions} from './Captions';
import {EmojiSticker, StepBadge, TipCard} from './Graphics';

const CutClip: React.FC<{segment: Segment; from: number; to: number; index: number; isFirstCut: boolean}> = ({
  segment,
  from,
  to,
  index,
  isFirstCut,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const len = sec(to) - sec(from);
  // Jump-cut punch-in: alternate framing on every cut, plus a slow push-in.
  const base = index % 2 === 1 ? 1.12 : 1.0;
  const push = interpolate(frame, [0, len], [0, 0.05]);
  // Segment entrance: zoom from 1.18 + blur.
  const enter = isFirstCut ? spring({frame, fps, config: {damping: 16, stiffness: 140}}) : 1;
  const enterScale = interpolate(enter, [0, 1], [0.18, 0]);
  const blur = isFirstCut ? interpolate(frame, [0, 6], [12, 0], {extrapolateRight: 'clamp'}) : 0;
  // Small punch on a jump cut.
  const punch = !isFirstCut ? interpolate(frame, [0, 4], [0.04, 0], {extrapolateRight: 'clamp'}) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: 'black'}}>
      <AbsoluteFill style={{transform: `scale(${base + push + enterScale + punch})`, filter: blur ? `blur(${blur}px)` : undefined}}>
        <OffthreadVideo
          src={staticFile(segment.video)}
          trimBefore={sec(from)}
          trimAfter={sec(to)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
      <Audio
        src={staticFile(segment.audio)}
        trimBefore={sec(from)}
        trimAfter={sec(to)}
        volume={(f) =>
          (segment.audioVolume ?? 1) *
          interpolate(f, [0, 2, len - 2, len], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
        }
      />
    </AbsoluteFill>
  );
};

export const SegmentView: React.FC<{segment: Segment}> = ({segment}) => {
  const total = segmentFrames(segment);
  let offset = 0;
  const cuts = segment.cuts.map((c, i) => {
    const node = (
      <Sequence key={i} from={offset} durationInFrames={cutFrames(c)} layout="none">
        <CutClip segment={segment} from={c.from} to={c.to} index={i} isFirstCut={i === 0} />
      </Sequence>
    );
    offset += cutFrames(c);
    return node;
  });

  const tipStart = segment.tip ? sourceToSegmentFrame(segment, segment.tip.at) : null;

  return (
    <AbsoluteFill>
      {cuts}
      {segment.stickers?.map((st, i) => {
        const at = sourceToSegmentFrame(segment, st.at);
        if (at === null) return null;
        return (
          <Sequence key={`st${i}`} from={at} durationInFrames={Math.max(1, total - at)} layout="none">
            <EmojiSticker {...st} durationInFrames={Math.max(1, total - at)} />
          </Sequence>
        );
      })}
      {segment.badge ? (
        <Sequence durationInFrames={total} layout="none">
          <StepBadge kicker={segment.badge.kicker} title={segment.badge.title} durationInFrames={total} />
        </Sequence>
      ) : null}
      {segment.tip && tipStart !== null ? (
        <Sequence from={tipStart} durationInFrames={sec(segment.tip.dur)} layout="none">
          <TipCard text={segment.tip.text} low={segment.tip.low} durationInFrames={sec(segment.tip.dur)} />
        </Sequence>
      ) : null}
      <Captions segment={segment} />
    </AbsoluteFill>
  );
};
