import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CaptionPage, Segment, sec, sourceToSegmentFrame} from '../edit';
import {SAFE, SAFE_BOX} from '../safezone';
import {BODY, COLORS, EMOJI} from '../theme';

type TimedWord = {w: string; start: number; end: number; hl?: boolean};
type TimedPage = {words: TimedWord[]; start: number; end: number; emoji?: string};

const toTimed = (seg: Segment, pages: CaptionPage[]): TimedPage[] => {
  const out: TimedPage[] = [];
  for (const p of pages) {
    const words: TimedWord[] = [];
    for (const wd of p.words) {
      const start = sourceToSegmentFrame(seg, wd.s);
      if (start === null) continue;
      const endSrc = sourceToSegmentFrame(seg, Math.max(wd.s, wd.e - 0.001));
      const end = endSrc === null ? start + sec(wd.e - wd.s) : endSrc + 1;
      words.push({w: wd.w, start, end, hl: wd.hl});
    }
    if (words.length === 0) continue;
    out.push({words, start: words[0].start, end: words[words.length - 1].end, emoji: p.emoji});
  }
  // Keep each page on screen until the next one starts (max 0.6s hold).
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1];
    const hold = out[i].end + sec(0.6);
    out[i].end = next ? Math.min(next.start, hold) : hold;
  }
  return out;
};

/**
 * TikTok-style word-by-word captions. Placed in the lower part of the
 * combined TikTok/IG safe zone (above bottom UI, left of the action column).
 */
export const Captions: React.FC<{segment: Segment}> = ({segment}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pages = toTimed(segment, segment.captions);
  const page = pages.find((p) => frame >= p.start && frame < p.end);
  if (!page) return null;

  const local = frame - page.start;
  const enter = spring({frame: local, fps, config: {damping: 14, stiffness: 220, mass: 0.6}});
  const scale = interpolate(enter, [0, 1], [0.7, 1]);
  const y = interpolate(enter, [0, 1], [40, 0]);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: SAFE_BOX.x,
          width: SAFE_BOX.width,
          bottom: SAFE.bottom + 70,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `translateY(${y}px) scale(${scale})`,
          opacity: enter,
        }}
      >
        {page.emoji ? (
          <div
            style={{
              fontFamily: EMOJI,
              fontSize: 96,
              marginBottom: 6,
              transform: `scale(${spring({frame: local - 3, fps, config: {damping: 8, stiffness: 260}})}) rotate(${Math.sin(frame / 5) * 8}deg)`,
            }}
          >
            {page.emoji}
          </div>
        ) : null}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0 22px',
            textAlign: 'center',
            maxWidth: SAFE_BOX.width,
          }}
        >
          {page.words.map((wd, i) => {
            const active = frame >= wd.start && frame < wd.end;
            const spoken = frame >= wd.start;
            const pop = spring({frame: frame - wd.start, fps, config: {damping: 10, stiffness: 300, mass: 0.5}});
            const s = active ? interpolate(pop, [0, 1], [1.0, 1.12]) : 1;
            const color = wd.hl ? COLORS.gold : active ? COLORS.white : spoken ? COLORS.white : 'rgba(255,255,255,0.88)';
            return (
              <span
                key={i}
                style={{
                  fontFamily: BODY,
                  fontWeight: 800,
                  fontSize: wd.hl ? 92 : 80,
                  lineHeight: 1.15,
                  color,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                  display: 'inline-block',
                  transform: `scale(${s})`,
                  WebkitTextStroke: `10px ${COLORS.ink}`,
                  paintOrder: 'stroke fill',
                  textShadow: '0 8px 18px rgba(0,0,0,0.45)',
                  padding: '0 4px',
                  borderRadius: 16,
                  background: active && !wd.hl ? COLORS.pink : 'transparent',
                  boxShadow: active && !wd.hl ? '0 6px 0 rgba(0,0,0,0.25)' : undefined,
                }}
              >
                {wd.w}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
