# Kelas Makeup — Reel TikTok / IG (Remotion)

Video menegak 1080×1920, 30fps, ~63 saat, disunting dengan [Remotion](https://www.remotion.dev/) daripada 7 klip RAW dalam Google Drive.

## Struktur suntingan

| # | Segmen | Klip | Motion graphics | SFX |
|---|--------|------|-----------------|-----|
| 1 | **Hook**: "Saya terpaksa masukkan KPI tu… pucat lesi… memang kena!" | IMG_8155 | Tajuk "BILA KELAS MAKEUP MASUK KPI 😂", caption, sticker 💄 | impact, whoosh, pop |
| 2 | Suasana kelas | IMG_8156 | Badge "HARI INI · Kelas Makeup 📚", sticker ✨💅 | whoosh, pop |
| 3 | Demo teknik brush | IMG_8166 | Badge STEP 1, tip card "Sapu perlahan — jangan tarik!", jump cut | ding, click |
| 4 | Powder | IMG_8188 | Badge STEP 2, caption "BANYAK SANGAT ⚠️", tip card | ding, click |
| 5 | Final touch "Nampak senang!" | IMG_8203 | Badge STEP 3 | pop |
| 6 | Peserta praktikal | IMG_8162 | Badge "GILIRAN · Peserta pula! 💋" | pop |
| 7 | **Hasil akhir** (montaj) + CTA | copy_91809E01 | Tajuk shimmer, sparkle, CTA "Comment NAK 💬 / Follow" | riser, impact, sparkle, ding |

- **Caption**: gaya TikTok, perkataan demi perkataan, diambil dari transcript Whisper `large-v3` (Bahasa Melayu) — lihat [`transcript/transcript.md`](transcript/transcript.md).
- **Audio**: suara dibersihkan (denoise + compressor + loudness −16 LUFS), muzik latar ringan + SFX semuanya **dijana sendiri** (`scripts/make_sfx.py`) — tiada isu hak cipta. Segmen akhir guna audio asal klip montaj.
- **Safe zone**: semua teks dalam kawasan selamat gabungan TikTok + IG Reels (`src/safezone.ts`):
  atas 260px, bawah 480px, kanan 170px (butang like/comment/share), kiri 70px.

## Fail penting

- `src/edit.ts` — **senarai suntingan** (potongan klip, caption, badge, tip, sticker). Edit teks caption di sini.
- `src/KelasMakeup.tsx` — komposisi utama + susunan SFX & muzik.
- `src/components/` — Captions, StepBadge, TipCard, HookTitle, Finale/CTA, SafeZoneOverlay.

## Cara guna

```bash
npm install
bash scripts/prepare_media.sh          # muat turun RAW dari Drive + buat proxy/audio
python3 scripts/make_sfx.py public/sfx # (sudah ada dalam repo) jana semula SFX/muzik
npm run studio                         # preview & ubah dalam Remotion Studio
npm run render                         # -> out/kelas-makeup.mp4
```

Composition `KelasMakeupSafeZone` memaparkan overlay UI TikTok/IG untuk semak penempatan teks (tidak dirender dalam video akhir).

Transcribe semula (pilihan): `pip install faster-whisper` kemudian `python3 scripts/transcribe.py large-v3 <folder_wav>`.
