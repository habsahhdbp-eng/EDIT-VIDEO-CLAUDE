for s in ${@:-A B C1 C2 D E F G H}; do echo $s; done | xargs -P4 -I{} venv/bin/python prep.py {} 2>&1 | grep -E "caption|Error"
for s in A B C1 C2 D E F G H; do ffmpeg -v error -y -ss 2.2 -i seg_$s.mp4 -frames:v 1 -vf scale=900:-1 f/s_$s.png; done
ffmpeg -v error -y -pattern_type glob -i 'f/s_*.png' -vf "tile=5x2,scale=2200:-1" segs.png
echo ALLDONE
