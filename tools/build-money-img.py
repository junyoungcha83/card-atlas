#!/usr/bin/env python3
"""화폐 사진 만들기: assets/money.js 의 img 파일(위키미디어 공용)을 내려받아 assets/money/<키>.jpg 로 저장.

- 지폐는 화폐 도안 이용 규칙에 따라 표시를 새겨 넣는다.
  · 한국은행권(1950~): '보기' — 초상이 없는 왼쪽에, 불투명한 빨간 글씨(한국은행 화폐도안 이용기준 4-①-나).
  · 그 밖의 지폐: 'SPECIMEN' 을 대각선으로(유로 지폐 규칙과 같은 방식).
  · stamp:false 인 옛 지폐(1950년 이전)는 표시하지 않는다.
- 동전은 표시하지 않는다(한국은행 이용기준 4-④ 등).
- 저작자·라이선스는 assets/money-photo.js 의 MONEY_PHOTO 에 기록 → 화면 사진 아래 표기.
- 이미 받은 파일은 건너뛴다(--force 로 다시 받기).

필요: Pillow (pip install pillow), node(자료 읽기용).
실행: python3 tools/build-money-img.py
"""
import html, io, json, os, re, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets', 'money')
PHOTO_JS = os.path.join(ROOT, 'assets', 'money-photo.js')
UA = 'card-atlas-money/1.0 (personal educational app)'
FORCE = '--force' in sys.argv
FORCE_MARK = next((a.split('=')[1] for a in sys.argv if a.startswith('--force-mark=')), None)   # 예: --force-mark=en → SPECIMEN 지폐만 다시
KO_FONT = '/System/Library/Fonts/AppleSDGothicNeo.ttc'
EN_FONT = '/System/Library/Fonts/Supplemental/Arial Bold.ttf'

# money.js 에서 (키, 공용 파일, 종류, 표시 방식) 목록을 뽑는다
JS = r"""
const fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);
vm.runInContext(fs.readFileSync(process.argv[1],'utf8').replace(/^const /gm,'var '),c);
const out=[];
const push=(it,cc,stampDefault)=>{
  const st = it.k!=='n' ? 'none' : (it.stamp===false ? 'none' : stampDefault);
  (it.img||[]).forEach((f,i)=>f&&out.push({key:it.id+(i?'-b':'-f'),file:f,kind:it.k,stamp:st}));
  (it.hist||[]).forEach((h,j)=>(h.img||[]).forEach((f,i)=>out.push({key:it.id+'-h'+j+(i?'-b':'-f'),file:f,kind:it.k,stamp:st})));
};
c.MONEY_KR_NOW.notes.concat(c.MONEY_KR_NOW.coins).forEach(it=>push(it,'kr','ko'));
c.MONEY_KR_ERAS.forEach(e=>e.items.forEach(it=>push(it,'kr', ['won45','hwan','won62'].includes(e.id)?'ko':'none')));
c.MONEY_WORLD.forEach(w=>w.notes.concat(w.coins).forEach(it=>push(it,w.id,'en')));
console.log(JSON.stringify(out));
"""

def jobs():
    r = subprocess.run(['node', '-e', JS, os.path.join(ROOT, 'assets', 'money.js')], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)

def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for i in range(5):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            return json.load(urllib.request.urlopen(req, timeout=40))
        except Exception as e:
            time.sleep(2 + i * 2)
    raise RuntimeError('API 실패: ' + url)

def fetch(url):
    """이미지 바이트(실패하면 None). 요청이 많으면 위키미디어가 429/HTML 을 주므로 쉬었다가 다시."""
    for i in range(6):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            r = urllib.request.urlopen(req, timeout=60)
            if not r.headers.get('Content-Type', '').startswith('image/'): raise ValueError('not image')
            return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500: return None
            ra = e.headers.get('Retry-After', '')
            wait = int(ra) if ra.isdigit() else 30 + i * 30
            print(f'  {e.code} — {wait}초 쉼', flush=True)
            time.sleep(min(wait, 660))   # 429(요청 과다)면 서버가 알려 준 만큼 쉬었다가
        except Exception:
            time.sleep(30 + i * 30)
    return None

def strip(s):
    s = re.sub(r'<[^>]+>', '', s or '')
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()

NONFREE = re.compile(r'fair use|non-free|copyrighted', re.I)

def info(files, width):
    """파일 이름 → {thumb, page, by, lic, licUrl} (없거나 자유 라이선스가 아니면 빠짐)"""
    res = {}
    for i in range(0, len(files), 40):
        chunk = files[i:i + 40]
        d = api({'action': 'query', 'format': 'json', 'formatversion': 2, 'prop': 'imageinfo',
                 'iiprop': 'url|extmetadata', 'iiurlwidth': width,
                 'titles': '|'.join('File:' + f for f in chunk)})
        norm = {n['to']: n['from'] for n in d['query'].get('normalized', [])}
        for p in d['query']['pages']:
            if p.get('missing') or 'imageinfo' not in p: continue
            ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
            lic = strip(m.get('LicenseShortName', {}).get('value', ''))
            if not lic or NONFREE.search(lic): continue
            name = norm.get(p['title'], p['title'])[5:]
            res[name] = {'thumb': ii.get('thumburl') or ii['url'], 'page': ii['descriptionurl'],
                         'by': strip(m.get('Artist', {}).get('value', '')) or '작자 미상',
                         'lic': lic, 'licUrl': strip(m.get('LicenseUrl', {}).get('value', '')) or ii['descriptionurl']}
        time.sleep(0.5)
    return res

def font(path, size):
    try: return ImageFont.truetype(path, size)
    except Exception: return ImageFont.load_default()

# 원본에 이미 표시가 있는 지금 한국은행권(한국은행이 낸 견본 그림)
#   앞면: 왼쪽 위에 한국은행의 '보기' 가 이미 있어 덧찍지 않는다.
#   뒷면: 가운데에 'SPECIMEN' 이 크게 있어 '보기' 를 그 아래(왼쪽 아래)로 옮긴다.
KO_SRC_MARKED = {'kr-n1000-f', 'kr-n5000-f', 'kr-n10000-f', 'kr-n50000-f'}
KO_LOW = {'kr-n1000-b', 'kr-n5000-b', 'kr-n10000-b', 'kr-n50000-b'}

def stamp_ko(im, side, key=''):
    """'보기' — 앞면은 왼쪽(초상은 오른쪽), 뒷면은 가운데 왼쪽. 불투명 빨강 + 흰 테두리."""
    if key in KO_SRC_MARKED: return im
    w, h = im.size
    d = ImageDraw.Draw(im)
    f = font(KO_FONT, int(h * (0.16 if key in KO_LOW else 0.20)))
    x = int(w * (0.10 if side == 'f' else 0.30)); y = int(h * (0.66 if key in KO_LOW else 0.38))
    d.text((x, y), '보기', font=f, fill=(210, 20, 30), stroke_width=max(2, h // 90), stroke_fill=(255, 255, 255))
    return im

def stamp_en(im):
    """'SPECIMEN' — 작게, 가로로, 아래쪽 가운데(도안 한가운데를 가리지 않게)."""
    w, h = im.size
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    size = int(h * 0.11)
    while True:
        f = font(EN_FONT, size)
        bb = d.textbbox((0, 0), 'SPECIMEN', font=f, stroke_width=2)
        if bb[2] - bb[0] <= w * 0.5 or size <= 10: break
        size -= 1
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    x = (w - tw) // 2 - bb[0]; y = int(h * 0.86) - th // 2 - bb[1]
    d.text((x, y), 'SPECIMEN', font=f, fill=(210, 20, 30, 235), stroke_width=2, stroke_fill=(255, 255, 255, 235))
    return Image.alpha_composite(im.convert('RGBA'), layer).convert('RGB')

def save(photo):
    with open(PHOTO_JS, 'w', encoding='utf8') as fp:
        fp.write('// tools/build-money-img.py 가 만든 파일 — 직접 고치지 말 것. 키 = <화폐 id>[-h<지난 도안 번호>]-f|-b\n')
        fp.write('const MONEY_PHOTO = ' + json.dumps(photo, ensure_ascii=False, indent=0, sort_keys=True) + ';\n')

def main():
    os.makedirs(OUT, exist_ok=True)
    todo = jobs()
    old = {}
    if os.path.exists(PHOTO_JS):
        m = re.search(r'=\s*(\{.*\});', open(PHOTO_JS, encoding='utf8').read(), re.S)
        if m: old = json.loads(m.group(1))
    notes = sorted({j['file'] for j in todo if j['kind'] == 'n'})
    coins = sorted({j['file'] for j in todo if j['kind'] == 'c'})
    meta = {**info(notes, 640), **info(coins, 360)}
    photo, miss = {}, []
    for j in todo:
        key, fn = j['key'], j['file']
        path = os.path.join(OUT, key + '.jpg')
        if fn not in meta:
            miss.append(f'{key}  ← {fn}'); continue
        mi = meta[fn]
        if FORCE or FORCE_MARK == j['stamp'] or not os.path.exists(path):
            raw = fetch(mi['thumb'])
            if raw is None:
                miss.append(f'{key}  ← {fn} (내려받기 실패 — 다시 실행)'); continue
            im = Image.open(io.BytesIO(raw))
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA'); bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[-1]); im = bg
            else:
                im = im.convert('RGB')
            cap = 640 if j['kind'] == 'n' else 360
            if max(im.size) > cap: im.thumbnail((cap, cap), Image.LANCZOS)
            if j['stamp'] == 'ko': im = stamp_ko(im, key[-1], key)
            elif j['stamp'] == 'en': im = stamp_en(im)
            im.save(path, 'JPEG', quality=82, optimize=True, progressive=True)
            print('  받음', key, flush=True)
            time.sleep(5)
        photo[key] = {'by': mi['by'][:120], 'lic': mi['lic'], 'licUrl': mi['licUrl'], 'page': mi['page'],
                      **({'mark': j['stamp']} if j['stamp'] != 'none' else {})}
        if len(photo) % 10 == 0: save({**old, **photo})   # 중간에 끊겨도 받은 만큼은 기록
    # 더 이상 쓰지 않는 파일 정리
    keep = {k + '.jpg' for k in photo}
    for f in os.listdir(OUT):
        if f.endswith('.jpg') and f not in keep: os.remove(os.path.join(OUT, f))
    save(photo)
    print(f'사진 {len(photo)}장 저장, 못 찾음 {len(miss)}장')
    for m in miss: print('  -', m)

if __name__ == '__main__':
    main()
