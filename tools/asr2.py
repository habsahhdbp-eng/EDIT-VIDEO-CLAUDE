import whisper,json,torch
torch.set_num_threads(4)
m=whisper.load_model("turbo.pt",device="cpu")
r=m.transcribe("a16.wav",language="ms",word_timestamps=True,condition_on_previous_text=False,fp16=False,temperature=0,
 initial_prompt="JRMT Customer Privilege Week 2026, welcome gift, Kopi Ratu, Kopi Romagella, teh tarik, JRM Holistik, Rumah Hutan, merchandise, spin and win, mystery gift, Anis.")
o=[]
for s in r["segments"]:
    print(f"[{s['start']:.2f}-{s['end']:.2f}] {s['text']}")
    for w in s["words"]: o.append([round(float(w["start"]),2),round(float(w["end"]),2),w["word"].strip()])
json.dump(o,open("words.json","w"),ensure_ascii=False)
print(" ".join(f"{c}@{a}-{b}" for a,b,c in o))
