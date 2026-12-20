#!/usr/bin/env bash
# Usage: render.sh preview|final OUTFILE
set -euo pipefail
S="$(cd "$(dirname "$0")" && pwd)"
SRC="/root/.claude/uploads/7bd48041-6357-5b30-a6bb-816deccb5304/d2ea4dc3-ScreenRecording_12-20-2026_11-05-37_1.mp4"
MODE="${1:-preview}"; OUT="${2:-$S/preview.mp4}"

START=1.0      # buang 1 saat senyap di awal
END=62.5       # sebelum skrin editor CapCut muncul
MAIN=$(python3 -c "print($END-$START)")
ENDCARD=3.0

# Zoom per segmen (masa output = masa asal - START)
Z=$(python3 - <<EOF
segs=[(5.8,1.10),(11.5,1.0),(16.6,1.12),(20.4,1.0),(23.7,1.12),(30.5,1.0),(32.5,1.10),
      (37.4,1.18),(41.5,1.0),(46.6,1.10),(52.7,1.0),(54.8,1.12),(57.6,1.0)]
st=$START
# punch-in pada hook: 1.25 -> 1.0 dalam 0.5s (ease-out)
expr="if(lt(t,0.5),1+0.25*pow(1-t/0.5,2),%s)"
inner="1.0"
for s,z in reversed(segs):
    pass
# bina dari belakang: segmen terakhir = push-in perlahan pada CTA
last=segs[-1][0]-st
inner=f"1+0.06*(t-{last:.2f})/{($END-segs[-1][0]):.2f}"
for i in range(len(segs)-2,-1,-1):
    s,z=segs[i]; nxt=segs[i+1][0]-st
    inner=f"if(lt(t,{nxt:.2f}),{z},{inner})"
first=segs[0][0]-st
inner=f"if(lt(t,{first:.2f}),1.0,{inner})"
print(expr % inner)
EOF
)

if [ "$MODE" = final ]; then
  POST="null"; ENC=(-c:v libx264 -preset slow -crf 18 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 192k)
else
  POST="scale=540:960,drawtext=fontfile=/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf:text='PREVIEW':fontsize=22:fontcolor=white@0.55:x=w-tw-16:y=16"
  ENC=(-c:v libx264 -preset veryfast -crf 26 -pix_fmt yuv420p -c:a aac -b:a 128k)
fi

ffmpeg -v error -stats -y \
  -ss $START -to $END -i "$SRC" \
  -framerate 30 -i "$S/hook/h_%03d.png" \
  -framerate 30 -i "$S/end/e_%03d.png" \
  -filter_complex "
[0:v]fps=30,crop=572:1016:8:137,
 scale=w='trunc(1080*($Z)/2)*2':h='trunc(1920*($Z)/2)*2':eval=frame:flags=lanczos,
 crop=1080:1920:(iw-1080)/2:(ih-1920)/2,setsar=1,
 eq=contrast=1.07:saturation=1.22:brightness=0.02:gamma=1.02,
 unsharp=5:5:0.8:3:3:0,
 eq=brightness='if(lt(t,0.15),0.55*(1-t/0.15),0)':eval=frame,
 tpad=stop_mode=clone:stop_duration=$ENDCARD,split[a][b];
[b]boxblur=28:2,eq=brightness=-0.20:saturation=0.85[bl];
[a][bl]overlay=enable='gte(t,$MAIN)'[v1];
[v1][1:v]overlay=0:0:eof_action=pass[v2];
[2:v]setpts=PTS-STARTPTS+$MAIN/TB[ec];
[v2][ec]overlay=0:0:eof_action=pass,format=yuv420p,$POST[vout];
[0:a]asetpts=PTS-STARTPTS,afade=t=in:d=0.05,apad=pad_dur=$ENDCARD,
 loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]" \
  -map "[vout]" -map "[aout]" -t $(python3 -c "print($MAIN+$ENDCARD)") \
  "${ENC[@]}" -movflags +faststart "$OUT"
echo "done: $OUT"
