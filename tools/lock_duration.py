"""Time-stretch the locally generated narration to the exact 70-second delivery clock."""
import json, subprocess, sys
from pathlib import Path

p = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
target = 70.0
audio = p / 'data/narration.wav'
lines_path = p / 'data/lines.json'
words_path = p / 'data/words.json'
doc = json.loads(lines_path.read_text())
old = float(doc['duration'])
if old <= 0 or not (56 <= old <= 84):
    raise SystemExit(f'voice duration {old:.3f}s is outside the safe 56–84s time-stretch range')
speed = old / target
if abs(speed - 1) > 0.22:
    raise SystemExit(f'required time-stretch {speed:.3f}x exceeds 22%; edit narration instead')
tmp = audio.with_name('narration.stretched.wav')
subprocess.run(['ffmpeg','-v','error','-y','-i',str(audio),'-filter:a',f'atempo={speed:.8f},apad=pad_dur=70,atrim=duration=70','-ar','24000','-ac','1',str(tmp)],check=True)
tmp.replace(audio)
scale = target / old
for row in doc['lines']:
    row['start'] = round(float(row['start']) * scale, 3)
    row['end'] = round(float(row['end']) * scale, 3)
doc['duration'] = target
doc['stretch_factor'] = round(speed, 6)
lines_path.write_text(json.dumps(doc,indent=1)+'\n')
words = json.loads(words_path.read_text())
for word in words:
    word['s'] = round(float(word['s']) * scale, 3)
    word['e'] = round(float(word['e']) * scale, 3)
words_path.write_text(json.dumps(words,indent=1)+'\n')
print(f'Exact narration clock: {old:.3f}s → {target:.3f}s ({speed:.4f}x); rescaled line and word timings')
