# python -I finds_line.py <find-part-take.wav> <game>/assets/voice/finds <vi|en>   Puts one line of a report, recorded again (finds.py vi 3 hull:0), in the place of the old one. All the other clips of the find stay as they are.
import sys, os, json, struct
wav, out, L = sys.argv[1:4]; name, part = os.path.basename(wav)[:-4].split('-')[:2]; sys.argv[1:] = ['', out, L]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, finds_pack as P
from finds_pack import R
assert part != 't', 'the first part begins with the call: finds_pack.py'
b = open(f'{out}/{L}-{name}.bin', 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; idx = json.loads(b[8:8 + n])[name]; d = b[8 + n:]; clips = {k: d[c[0]:c[0] + c[1]] for k, c in idx.items()}
v = P.voice(name, part, wav); lead = np.zeros(int(0.03 * R)); x = np.tanh(np.concatenate([lead, v, np.zeros(int(0.1 * R))]) * 1.4) / 1.4; clips[part] = P.mp3(x / max(1, np.abs(x).max() / 0.89)); at = 0
idx[part][2:] = [round(len(x) / R, 2), round(len(lead) / R, 2), round(len(v) / R, 2)]
for k, c in idx.items(): c[0] = at; c[1] = len(clips[k]); at += c[1]
P.write(name, {name: idx}, clips.values()); print(L, name, part, idx[part], flush=True)
