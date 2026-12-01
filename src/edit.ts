/**
 * EDIT DECISION LIST
 * ------------------
 * Semua masa dalam SAAT, ikut masa asal klip (source time).
 * Caption diambil daripada transcript Whisper (large-v3, bahasa Melayu),
 * lihat transcript/transcript.json. Ubah teks di sini jika ada perkataan
 * yang tersalah dengar — timing akan dipetakan automatik ke timeline.
 */

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Overlap between segments (frames). 0 = hard cut, masked by flash + zoom + whoosh. */
export const TRANSITION_FRAMES = 0;

export type Word = {w: string; s: number; e: number; hl?: boolean};
export type CaptionPage = {words: Word[]; emoji?: string};

export type Cut = {from: number; to: number};

export type Sticker = {emoji: string; at: number; x: number; y: number; size?: number; rotate?: number};

export type Segment = {
  id: string;
  video: string; // public/clips/*.mp4 (muted video proxy)
  audio: string; // public/audio/*.wav (denoised + loudness-normalized)
  cuts: Cut[];
  badge?: {kicker: string; title: string};
  tip?: {text: string; at: number; dur: number; low?: boolean}; // `at` in source seconds; low = caption position
  captions: CaptionPage[];
  stickers?: Sticker[];
  audioVolume?: number;
  musicBed?: boolean;
};

const w = (word: string, s: number, e: number, hl = false): Word => ({w: word, s, e, hl});

export const SEGMENTS: Segment[] = [
  // 1) HOOK — penganjur cerita kenapa kelas makeup masuk KPI
  {
    id: 'hook',
    video: 'clips/IMG_8155.mp4',
    audio: 'audio/IMG_8155.wav',
    cuts: [{from: 0.8, to: 10.7}],
    musicBed: true,
    captions: [
      {words: [w('Saya', 0.86, 1.34), w('terpaksa', 1.34, 2.36)]},
      {words: [w('masukkan', 2.36, 3.1), w('KPI', 3.1, 3.52, true), w('tu', 3.52, 3.76)]},
      {words: [w('sekali', 3.76, 4.08), w('sebab', 4.08, 4.48), w('saya', 4.48, 4.68), w('tanggung', 4.68, 5.24)]},
      {words: [w('Kita', 5.24, 6.06), w('ni', 6.06, 6.32), w('macam', 6.32, 6.54), w('orang', 6.54, 7.02)]},
      {words: [w('PUCAT', 7.02, 7.3, true), w('LESI', 7.3, 8.6, true)], emoji: '😳'},
      {words: [w('Memang', 9.0, 10.02), w('kena!', 10.02, 10.7, true)], emoji: '😂'},
    ],
    stickers: [{emoji: '💄', at: 9.1, x: 760, y: 980, size: 150, rotate: 14}],
  },
  // 2) Suasana kelas
  {
    id: 'kelas',
    video: 'clips/IMG_8156.mp4',
    audio: 'audio/IMG_8156.wav',
    cuts: [{from: 1.0, to: 5.0}],
    audioVolume: 0.35,
    musicBed: true,
    badge: {kicker: 'HARI INI', title: 'Kelas Makeup 📚'},
    captions: [],
    stickers: [
      {emoji: '✨', at: 2.0, x: 690, y: 820, size: 110, rotate: -10},
      {emoji: '💅', at: 2.6, x: 160, y: 1060, size: 110, rotate: 12},
    ],
  },
  // 3) Demo teknik brush
  {
    id: 'brush',
    video: 'clips/IMG_8166.mp4',
    audio: 'audio/IMG_8166.wav',
    cuts: [
      {from: 0.0, to: 1.6},
      {from: 4.6, to: 7.35},
      {from: 9.95, to: 11.9},
    ],
    musicBed: true,
    badge: {kicker: 'DEMO', title: 'Teknik Brush 🖌️'},
    tip: {text: 'Sapu perlahan — jangan tarik!', at: 4.7, dur: 2.6},
    captions: [
      {words: [w('Jangan', 0.05, 0.82), w('tarik', 0.82, 1.6, true)], emoji: '🙅‍♀️'},
      {words: [w('Nak', 5.92, 6.12), w('sabar-sabar', 6.12, 6.88, true), w('sikit', 6.88, 7.08), w('tu', 7.08, 7.35)]},
      {words: [w('Faham', 10.08, 10.58, true), w('tak?', 10.58, 11.0)]},
      {words: [w('Faham?', 11.18, 11.9, true)], emoji: '🤔'},
    ],
  },
  // 4) Powder
  {
    id: 'powder',
    video: 'clips/IMG_8188.mp4',
    audio: 'audio/IMG_8188.wav',
    cuts: [
      {from: 9.3, to: 12.1},
      {from: 21.9, to: 26.0},
      {from: 27.0, to: 30.6},
    ],
    musicBed: true,
    badge: {kicker: 'TIPS', title: 'Set dengan Powder ✨'},
    tip: {text: 'Powder nipis je, jangan tebal', at: 27.1, dur: 3.3, low: true},
    captions: [
      {words: [w('Lepas', 9.46, 9.9), w('tu,', 9.9, 10.2)]},
      {words: [w('kita', 10.2, 10.44), w('ambil', 10.44, 10.78), w('powder', 10.78, 11.04, true), w('balik', 11.04, 12.1)]},
      {words: [w('Powder', 22.06, 22.5, true), w('ni', 22.5, 22.78), w('jangan...', 22.78, 23.3)]},
      {words: [w('tak', 23.3, 23.54), w('patut', 23.54, 23.84), w('buat', 23.84, 24.1)]},
      {words: [w('BANYAK', 24.1, 24.28, true), w('SANGAT', 24.28, 25.2, true)], emoji: '⚠️'},
    ],
  },
  // 5) Final touch
  {
    id: 'senang',
    video: 'clips/IMG_8203.mp4',
    audio: 'audio/IMG_8203.wav',
    cuts: [
      {from: 3.2, to: 5.4},
      {from: 8.95, to: 11.35},
    ],
    musicBed: true,
    badge: {kicker: 'TENGOK NI', title: 'Senang je! 👌'},
    captions: [
      {words: [w('Buat', 3.35, 3.85), w('segi', 3.85, 4.07), w('ni', 4.07, 4.15)]},
      {words: [w('ke', 4.15, 4.27), w('gini', 4.27, 4.53, true), w('je', 4.53, 4.65)]},
      {words: [w('Nampak', 4.65, 5.0), w('tak?', 5.0, 5.4)]},
      {words: [w('Kejap', 9.18, 9.68), w('je', 9.68, 9.72), w('kan?', 9.72, 9.92)]},
      {words: [w('Nampak', 9.92, 10.42), w('SENANG!', 10.42, 11.35, true)], emoji: '🥰'},
    ],
  },
  // 6) Peserta praktikal
  {
    id: 'peserta',
    video: 'clips/IMG_8162.mp4',
    audio: 'audio/IMG_8162.wav',
    cuts: [{from: 0.0, to: 4.4}],
    musicBed: true,
    badge: {kicker: 'GILIRAN', title: 'Peserta pula! 💋'},
    captions: [
      {words: [w('1,', 0.0, 0.18), w('2,', 0.18, 0.28), w('3...', 0.28, 1.4)]},
      {words: [w('Tunjuk', 1.94, 2.48, true), w('lah', 2.48, 2.64), w('tunjuk!', 2.64, 3.6, true)], emoji: '🤳'},
    ],
    stickers: [{emoji: '💋', at: 2.2, x: 720, y: 900, size: 130, rotate: 12}],
  },
];

/**
 * FINALE — Sebelum & Selepas.
 * The source montage alternates BEFORE / AFTER shots every 2s (12 participants),
 * with morph dissolves around each 2s boundary. We take the clean middle of each
 * shot (~1.2s) and rebuild it as short before -> slider-wipe -> after scenes.
 */
export type Pair = {before: number; after: number; line: string; zoomBefore?: number};

const AFTER_LINES = [
  'Berseri & penuh yakin',
  'Natural glam yang menawan',
  'Kulit nampak lebih sekata',
  'Senyuman makin menyerlah',
  'Lembut & elegan',
  'Segar sepanjang hari',
  'Mata lebih menyerlah',
  'Ringkas tapi memukau',
  'Kemas & profesional',
  'Glow semula jadi',
  'Anggun ke pejabat',
  'Cantik dengan gaya sendiri',
];

export const FINALE = {
  video: 'clips/finale.mp4',
  audio: 'audio/finale.wav',
  openerSeconds: 1.4,
  beforeHold: 0.9, // before shown alone
  wipe: 0.3, // slider reveal
  afterHold: 1.3, // after shown alone
  afterRate: 0.75, // gentle slow-mo on the after shot (1.2s clean source -> 1.6s)
  ctaSeconds: 4.5,
  beforeLine: 'Wajah asal',
  pairs: AFTER_LINES.map(
    (line, i): Pair => ({
      before: i === 0 ? 0.3 : 4 * i + 0.45,
      after: 4 * i + 2.45,
      line,
      zoomBefore: i === 0 ? 1.28 : 1, // first shot is pillar-boxed in the source
    }),
  ),
};

export const sec = (s: number) => Math.round(s * FPS);

export const cutFrames = (c: Cut) => sec(c.to) - sec(c.from);

export const segmentFrames = (seg: Segment) => seg.cuts.reduce((a, c) => a + cutFrames(c), 0);

/** Map a source timestamp to a frame offset inside its segment (or null if cut out). */
export const sourceToSegmentFrame = (seg: Segment, t: number): number | null => {
  let offset = 0;
  for (const c of seg.cuts) {
    if (t >= c.from && t < c.to) {
      return offset + sec(t) - sec(c.from);
    }
    offset += cutFrames(c);
  }
  return null;
};

export const pairFrames = () => sec(FINALE.beforeHold) + sec(FINALE.wipe) + sec(FINALE.afterHold);
/** Frame (relative to finale start) where pair i begins. */
export const pairStart = (i: number) => sec(FINALE.openerSeconds) + i * pairFrames();
export const finaleFrames = () => pairStart(FINALE.pairs.length) + sec(FINALE.ctaSeconds);

/** Segment start frames on the master timeline (segments overlap by TRANSITION_FRAMES). */
export const timeline = () => {
  const starts: number[] = [];
  let cursor = 0;
  for (const seg of SEGMENTS) {
    starts.push(cursor);
    cursor += segmentFrames(seg) - TRANSITION_FRAMES;
  }
  const finaleStart = cursor;
  const total = finaleStart + finaleFrames();
  return {starts, finaleStart, total};
};
