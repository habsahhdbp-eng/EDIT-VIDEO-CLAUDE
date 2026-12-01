import sys, json, glob, os
from faster_whisper import WhisperModel
import wave, numpy as np
def load(f):
    w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
m = WhisperModel(sys.argv[1], device="cpu", compute_type="int8", cpu_threads=4)
out = {}
for f in sorted(glob.glob(os.path.join(sys.argv[2] if len(sys.argv) > 2 else "audio", "*.wav"))):
    segs, info = m.transcribe(load(f), language="ms", word_timestamps=True, vad_filter=True, beam_size=5)
    segs = list(segs)
    name = os.path.basename(f)[:-4]
    out[name] = [{"start": s.start, "end": s.end, "text": s.text.strip(),
                  "words": [{"w": w.word.strip(), "s": w.start, "e": w.end, "p": w.probability} for w in s.words]} for s in segs]
    print("==", name)
    for s in segs: print(f"  [{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}")
    sys.stdout.flush()
json.dump(out, open(f"transcript_{sys.argv[1]}.json", "w"), ensure_ascii=False, indent=1)
