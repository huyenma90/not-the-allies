# python finds.py vi|en [takes] [find,find:part]   Reads the finds of the commander's file (js/clues.js) aloud. Takes go to finds/<lang>/. hull:0 is one line of a find: finds_line.py puts it in.
# Run it in a scratch folder outside the game, with the same installs as narrate.py. Afterwards: python -I finds_pack.py finds/<lang>/pick <game>/assets/voice/finds <lang>
# File names: <find>-<part>-<take>.wav, and report-0-<take>.wav, the call with which every report begins. Parts: t = what it is and where it was found, h = the heading, 0, 1, 2… = the lines, f = the foot, n = what the commander writes beside it.
import sys, json, subprocess, os, re, soundfile as sf, numpy as np
L = sys.argv[1]; takes = int(sys.argv[2]) if len(sys.argv) > 2 else 3; only = sys.argv[3].split(',') if len(sys.argv) > 3 else None; x = 0 if L == 'vi' else 1
C = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const { CLUES } = await import('" + os.path.abspath(os.path.join(os.path.dirname(__file__), '../../js/clues.js')) + "'); console.log(JSON.stringify(CLUES))"]))
# A sergeant reports every document to his commander, loud and clear: of all the voices the ones that pronounce best. What the commander writes beside it, and the last page, which is his own, he says himself: the man who tells the films.
# Only Dr Vogt (`voice` in js/clues.js) speaks off his own tape: narrate.py
SGT, CDR = (('Minh Đức', 'Đức Trí'), ('bm_daniel', 'bm_lewis'))[x]; who = lambda c, k: CDR if k == 'n' or c == 'last' else SGT; GAP = {SGT: 0.3, CDR: 0.42}
N = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai']
def vi(n):
    n = int(n)
    if n < 13: return N[n]
    if n < 20: return 'mười ' + ('lăm' if n == 15 else N[n - 10])
    if n < 100: return N[n // 10] + ' mươi' + ('' if n % 10 == 0 else ' mốt' if n % 10 == 1 else ' lăm' if n % 10 == 5 else ' ' + N[n % 10])
    return N[n // 100] + ' trăm' + ('' if n % 100 == 0 else (' lẻ ' if n % 100 < 10 else ' ') + vi(n % 100))
ONE = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
en = lambda n: ('oh ' if n[0] == '0' and n[1] == '5' else '') + (ONE[int(n)] if int(n) < 20 else ['twenty', 'thirty', 'forty', 'fifty'][int(n) // 10 - 2] + ('-' + ONE[int(n) % 10] if int(n) % 10 else ''))
MON = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
def said(t):
    """The words as they are spoken, where the page writes them another way."""
    t = re.sub('[“”]', '', t)
    if L == 'vi':
        for a, b in {'Nr. 9. 1 Stück. ': '', 'BERLIN.': 'Béc-lin.', 'Berlin': 'Béc-lin', 'Anselm Vogt': 'An-xem Phốc', 'Vogt': 'Phốc', 'Weber': 'Vê-bơ', 'gen của': 'gien của', 'Mathilde Auvray': 'Ma-tin Ô-vrê', 'Auvray': 'Ô-vrê', 'Leviathan': 'Lê-vi-a-than'}.items(): t = t.replace(a, b)
        t = re.sub(r'\b19(\d\d)\b', lambda m: 'một nghìn chín trăm ' + vi(m[1]).replace('mươi bốn', 'mươi tư'), t); t = re.sub(r'\b(\d\d)/(\d)(\d)\b', lambda m: f'Tháng {vi(m[1])}, năm {vi(m[2])} {"tư" if m[3] == "4" else vi(m[3])}', t); t = re.sub(r'\b(\d\d):(\d\d)\b', lambda m: f'{vi(m[1])} giờ {vi(m[2])} phút'.capitalize(), t); t = re.sub(r'^(\d)\. ', lambda m: f'Điều {vi(m[1])}. ', t); return re.sub(r'\d+', lambda m: vi(m[0]), t)
    for a, b in {'Nr. 9. 1 Stück. ': '', 'Weber': 'Vayber', 'BERLIN.': 'Berlin.', '2 June.': 'The second of June.', '212': 'two hundred and twelve', 'Batch 21': 'Batch twenty-one', 'Rows 16 to 20': 'Rows sixteen to twenty', 'Number 9': 'Number nine'}.items(): t = t.replace(a, b)
    t = re.sub(r'\b19(\d\d)\b', lambda m: 'nineteen ' + en(m[1]), t); t = t.replace(', 79,', ', seventy-nine,').replace('25 June', 'The twenty-fifth of June,'); t = re.sub(r'\b(\d\d)/(\d\d)\b', lambda m: f'{MON[int(m[1])]}, forty-{ {"43": "three", "44": "four"}[m[2]] }', t); t = re.sub(r'\b(\d\d):(\d\d)\b', lambda m: f'{en(m[1])} {en(m[2])}'.capitalize(), t); return re.sub(r'^(\d)\. ', lambda m: ['', 'One', 'Two', 'Three', 'Four'][int(m[1])] + '. ', t)
def parts(t):
    """A sentence at a time, with a short silence after each."""
    out = ['']
    for s in re.findall(r'[^.?!]+[.?!]+\s*', t if re.search(r'[.?!]$', t) else t + '.'): out[-1:] = [out[-1] + s] if len(out[-1]) < 22 else [out[-1], s]
    if len(out) > 1 and len(out[-1]) < 22: out[-2:] = [out[-2] + out[-1]]
    return [s.strip() for s in out]
jobs = [['report', 0, ('Báo cáo thiếu úy!', 'Reporting, sir!')[x]]]
for c in C:
    if only and not any(o.split(':')[0] == c['id'] for o in only): continue
    add = lambda k, t: jobs.append((c['id'], k, said(t))) if not only or c['id'] in only or f"{c['id']}:{k}" in only else None
    add('t', c['title'][x] + '. ' + c['from'][x])
    if not c.get('voice'):
        if c.get('head'): add('h', c['head'][x])
        for i, l in enumerate(c['lines']): m, p = (l[0], l[1]) if isinstance(l[1], list) else ('', l); add(i, (m + ('' if m.endswith('.') or not m else '.') + ' ' if m else '') + p[x])
        if c.get('foot'): add('f', c['foot'][x])
    add('n', c['note'][x])
d = f'finds/{L}'; os.makedirs(d, exist_ok=True); json.dump(jobs, open(f'{d}/jobs.json', 'w'), ensure_ascii=False, indent=0); print(len(jobs), 'parts', flush=True)
if '--list' in sys.argv: [print(*j, sep=' | ') for j in jobs]; sys.exit()
if L == 'vi':
    from vieneu import Vieneu; tts = Vieneu(); SR = 48000; say = lambda t, k, v: tts.infer(t, voice=v, temperature=[0.8, 0.95, 0.7, 1.0][k % 4], max_new_frames=600)
else:
    from kokoro_onnx import Kokoro; np.savez('kk/finds.npz', **{v: np.fromfile(f'kk/voices/{v}.bin', dtype=np.float32).reshape(-1, 1, 256) for v in (SGT, CDR)}); K = Kokoro('kk/onnx/model.onnx', 'kk/finds.npz'); SR = 24000; say = lambda t, k, v: K.create(t, voice=v, speed=[1.0, 1.05, 0.95][k % 3] * (1 if v == SGT else 0.9), lang='en-gb')[0]
def trim(a):
    e = np.abs(a) > np.abs(a).max() * 0.02; i = np.flatnonzero(e); return a[max(0, i[0] - SR // 50):i[-1] + SR // 12] if len(i) else a
for n, (c, k, t) in enumerate(jobs):
    for q in range(takes):
        f = f'{d}/{c}-{k}-{q}.wav'
        if not os.path.exists(f): sf.write(f, np.concatenate([y for s in parts(t) for y in (trim(np.asarray(say(s, q, who(c, k)), dtype=np.float32).reshape(-1)), np.zeros(int(SR * GAP[who(c, k)]), np.float32))][:-1]), SR)
    print(n, c, k, flush=True)
print('done', flush=True)
