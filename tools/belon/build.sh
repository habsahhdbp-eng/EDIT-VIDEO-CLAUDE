#!/bin/bash
# Jalankan dalam folder kerja yang ada src/<klip>.mp4, src/9432.wav, words.json, map.json
set -e
H=$(cd "$(dirname "$0")"; pwd); PY=${PY:-python3}; export PYTHONPATH=$H
$PY $H/data.py $H/../../preview-belon/data.js
$PY $H/audio.py $H/../audio.py
$PY $H/cut.py ${1:-1080} ${2:-24} $H/../../preview-belon/${3:-cut.mp4}
