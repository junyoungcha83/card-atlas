// 카드 도감 — 홈/덱, flip(책장 넘김)·slide(다음 카드), 딥링크(#world=3.1)
const BUILD = 'v71';   // 화면 표시 버전 — sw.js CACHE 번호와 같이 올릴 것
const APP = document.getElementById('app');
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ── 이미지 업로드(R2 클라우드) · 편집 모드 ──
const IMG_API = 'https://card-atlas-img-api.junyoung-cha83.workers.dev';
let IMG_SET = new Set();       // 업로드된 slot 집합(서버 정본)
let EDIT = false;              // 편집 모드(+버튼 노출)
let _bust = Date.now();        // 캐시버스트(업로드/삭제 후 갱신)
const editToken = () => localStorage.getItem('ca-edit') || '';
// override 있으면 R2 URL, 없으면 기존 코드 경로(fallback)
function imgURL(slot, fallback){ return IMG_SET.has(slot) ? `${IMG_API}/api/img/${slot}?v=${_bust}` : (fallback||''); }
function loadImgSet(){ return fetch(IMG_API+'/api/img',{cache:'no-store'}).then(r=>r.json())
  .then(d=>{ IMG_SET = new Set((d.items||[]).map(x=>x.slot)); }).catch(()=>{}); }
function toggleEdit(){
  if(!EDIT){
    if(!editToken()){ const p=prompt('편집 비밀번호를 입력하세요 (사진 업로드용)'); if(!p) return; localStorage.setItem('ca-edit', p.trim()); }
    EDIT=true;
  } else EDIT=false;
  route();
}
// 슬라이드 렌더 후 [data-upslot] 요소에 +버튼(편집 모드) 부착
// sel: 편집 모드가 아니어도 +를 붙일 칸(현재 사용처 없음 — 술 사진도 편집 모드에서만)
function decorateUploads(root, sel){
  if(!root || (!EDIT && !sel)) return;
  root.querySelectorAll(EDIT ? '[data-upslot]' : sel).forEach(el=>{
    if(el.querySelector(':scope > .up-ov')) return;
    const slot=el.dataset.upslot;
    el.classList.add('up-host');
    const ov=document.createElement('div'); ov.className='up-ov';
    ov.innerHTML=`<button class="up-add" title="사진 업로드">＋</button>`+(IMG_SET.has(slot)?`<button class="up-del" title="삭제">×</button>`:'');
    ov.querySelector('.up-add').onclick=e=>{ e.stopPropagation(); e.preventDefault(); pickUpload(slot); };
    const del=ov.querySelector('.up-del'); if(del) del.onclick=e=>{ e.stopPropagation(); e.preventDefault(); removeUpload(slot); };
    el.appendChild(ov);
  });
}
let _pendingSlot=null, _fileInput=null;
function fileInput(){
  if(_fileInput) return _fileInput;
  _fileInput=document.createElement('input'); _fileInput.type='file'; _fileInput.accept='image/*'; _fileInput.style.display='none';
  _fileInput.onchange=()=>{ const f=_fileInput.files[0]; _fileInput.value=''; if(f&&_pendingSlot) uploadImage(_pendingSlot,f); };
  document.body.appendChild(_fileInput); return _fileInput;
}
function pickUpload(slot){
  // 편집 모드를 거치지 않고 +를 누른 경우 — 비밀번호가 없으면 여기서 한 번 묻는다
  if(!editToken()){ const p=prompt('사진을 올리려면 편집 비밀번호를 입력하세요'); if(!p) return; localStorage.setItem('ca-edit', p.trim()); }
  _pendingSlot=slot; fileInput().click(); }
// 큰 사진은 캔버스로 축소(최대 변 1600px, JPEG) 후 업로드
function downscale(file, maxSide, q){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{ URL.revokeObjectURL(url);
      let w=img.naturalWidth, h=img.naturalHeight; const m=Math.max(w,h);
      if(m<=maxSide && file.size<=1.5*1024*1024){ res(file); return; }   // 이미 작으면 원본
      const sc=Math.min(1,maxSide/m); w=Math.round(w*sc); h=Math.round(h*sc);
      const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      cv.toBlob(b=>b?res(b):rej(new Error('blob')), 'image/jpeg', q);
    };
    img.onerror=()=>{ URL.revokeObjectURL(url); rej(new Error('img')); };
    img.src=url;
  });
}
async function uploadImage(slot,file){
  const tok=editToken(); if(!tok){ alert('편집 비밀번호가 필요해요.'); return; }
  let blob=file; try{ blob=await downscale(file,1600,0.85); }catch(_){}
  try{
    const res=await fetch(`${IMG_API}/api/img/${slot}`,{method:'PUT',
      headers:{'Content-Type':blob.type||'image/jpeg','X-Edit-Token':tok}, body:blob});
    if(res.status===401){ alert('편집 비밀번호가 틀렸어요. 다시 켜서 입력해 주세요.'); localStorage.removeItem('ca-edit'); EDIT=false; route(); return; }
    if(res.status===413){ alert('사진 용량이 너무 커요 (8MB 초과).'); return; }
    if(!res.ok){ alert('업로드 실패 ('+res.status+')'); return; }
    IMG_SET.add(slot); _bust=Date.now(); route(); afterImgChange();
  }catch(e){ alert('업로드 실패 — 네트워크 오류'); }
}
async function removeUpload(slot){
  if(!confirm('이 사진을 삭제하고 기본 이미지로 되돌릴까요?')) return;
  const tok=editToken();
  try{ await fetch(`${IMG_API}/api/img/${slot}`,{method:'DELETE',headers:{'X-Edit-Token':tok}}); }catch(_){}
  IMG_SET.delete(slot); _bust=Date.now(); route(); afterImgChange();
}
// 업로드/삭제 뒤 한 번만 실행되는 후처리(모달처럼 route()로 다시 그려지지 않는 화면 갱신용)
let _afterImgChange=null;
function afterImgChange(){ const f=_afterImgChange; _afterImgChange=null; if(f) f(); }

let KIND=null, LIST=[], PAGE=0, FLAT=false;   // FLAT=단면 덱(위인전): 1인 1장, 플립 없음
const item = () => FLAT ? PAGE : PAGE>>1;      // 일반: item=PAGE>>1, side=PAGE&1
const side = () => FLAT ? 0 : (PAGE&1);
const pageCount = () => FLAT ? LIST.length : LIST.length*2;

// ── 카드 면(HTML) ──
function infoRow(k,v){ return `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`; }

// 역사카드 워터마크(대표 이미지/상징을 밝은 톤으로 중첩) 배치 스폿
const WM_SPOTS=[{t:'-4%',l:'-6%',s:155,r:-8},{t:'33%',l:'60%',s:175,r:9},{t:'62%',l:'-5%',s:150,r:-6},
  {t:'4%',l:'63%',s:120,r:7},{t:'70%',l:'54%',s:140,r:5},{t:'42%',l:'22%',s:195,r:-3}];
function watermark(c){
  const items = c.imgs ? c.imgs.map(v=>({img:v})) : (c.icons||[]).map(v=>({emoji:v}));
  return items.slice(0,WM_SPOTS.length).map((it,i)=>{ const s=WM_SPOTS[i];
    const pos=`top:${s.t};left:${s.l};transform:rotate(${s.r}deg)`;
    return it.img
      ? `<img class="wmi" src="${it.img}" style="${pos};width:${s.s}px" alt="" onerror="this.remove()">`
      : `<span class="wmi emoji" style="${pos};font-size:${s.s}px">${it.emoji}</span>`;
  }).join('');
}
// 등거리(2:1) 세계지도 위 위치 핀 좌표(%)
function pinStyle(c){ const x=((c.lng+180)/360*100).toFixed(1), y=((90-c.lat)/180*100).toFixed(1); return `left:${x}%;top:${y}%`; }

function faceCountry(c, s){
  if(!s){
    return `<div class="cardface">
      <div class="c-head">
        <img class="c-flag" src="https://flagcdn.com/w320/${c.flag}.png" alt="${esc(c.name)} 국기" onerror="this.style.visibility='hidden'">
        <div class="c-title"><h2>${esc(c.name)}</h2><span class="c-en">${esc(c.en)}</span></div>
      </div>
      <div class="map-duo">
        <div class="mapbox">${c.map?`<img class="c-map" src="assets/maps/${c.map}.svg" alt="${esc(c.name)} 지도" onerror="this.style.display='none'">`:''}<span class="mlabel">${esc(c.name)}</span></div>
        <div class="mapbox worldbox"><img class="c-world" src="assets/world.jpg" alt="세계 위치"><span class="pin" style="${pinStyle(c)}"></span><span class="mlabel">${esc(c.region.split(' · ')[0])}</span></div>
      </div>
      <div class="info-grid">
        ${infoRow('위치',c.region)}${infoRow('면적',c.area)}${infoRow('인구',c.pop)}
        ${infoRow('통화',c.currency)}${infoRow('종교',c.religion)}${infoRow('국가원수',c.gov)}
      </div>
      <div class="c-sec"><h3>🌿 자연환경</h3><p>${esc(c.nature)}</p></div>
      <div class="c-sec"><h3>🇰🇷 우리나라와의 관계</h3><p>${esc(c.korea)}</p></div>
      <div class="pageno">앞면 1/2 · 넘기면 역사 →</div>
    </div>`;
  }
  return `<div class="cardface backface">
    <div class="wm">${watermark(c)}</div>
    <div class="hbody">
      <div class="c-head sm">
        <img class="c-flag sm" src="https://flagcdn.com/w320/${c.flag}.png" alt="" onerror="this.style.visibility='hidden'">
        <h2>${esc(c.name)} <small>역사</small></h2>
      </div>
      <ol class="timeline">${c.history.map(h=>`<li>${esc(h)}</li>`).join('')}</ol>
      <div class="pageno">뒷면 2/2 · 넘기면 다음 나라 →</div>
    </div>
  </div>`;
}

function faceKbo(t, s){
  const style=`--tc:${t.c1};--tc2:${t.c2}`;
  if(!s){
    // 마스코트 이름 = 파일명 '_' 뒤 글자 (m_철웅이 → 철웅이)
    const mascotName=(t.mascotImg||'').split('/').pop().replace(/\.[^.]+$/,'').split('_')[1]||'';
    // 유니폼 좌/우 라벨 — 기본 왼쪽 홈·오른쪽 원정, 키움·한화는 반대
    const uniSwap=(t.key==='kiwoom'||t.key==='hanwha');
    const uniL=uniSwap?'원정':'홈', uniR=uniSwap?'홈':'원정';
    const embSlot='kbo-'+t.key+'-emblem', mascotSlot='kbo-'+t.key+'-mascot', uniSlot='kbo-'+t.key+'-uni', stadiumSlot='kbo-'+t.key+'-stadium';
    const embSrc=imgURL(embSlot, t.emblemImg);
    return `<div class="cardface" style="${style}">
      <div class="k-head" data-upslot="${embSlot}">
        ${embSrc?`<img class="k-emb-img" src="${embSrc}" alt="${esc(t.name)} 엠블렘">`:`<span class="k-emb">${t.emb}</span>`}
        <div class="c-title"><h2>${esc(t.name)}</h2><span class="c-en">${esc(t.city)} 연고</span></div>
        ${t.logoImg?`<img class="k-logo-img" src="${t.logoImg}" alt="${esc(t.name)} 로고">`:''}
      </div>
      <div class="info-grid k-info">
        ${infoRow('연고지',t.city)}${infoRow('홈구장',t.stadium)}${infoRow('수용인원',t.capacity)}
      </div>
      <div class="c-sec"><div class="k-duo">
        <div class="k-col" data-upslot="${stadiumSlot}">
          ${(function(){const src=imgURL(stadiumSlot,t.stadiumImg); return src?`<img class="k-col-img cover" src="${src}" alt="${esc(t.stadium)}" onerror="this.style.display='none';this.parentNode.insertAdjacentHTML('beforeend','<div class=\\'k-ph\\'>🏟️</div>')">`:`<div class="k-ph">🏟️</div>`;})()}
        </div>
        <div class="k-col" data-upslot="${mascotSlot}">
          ${(function(){const src=imgURL(mascotSlot,t.mascotImg); return src?`<img class="k-col-img contain" src="${src}" alt="${esc(mascotName)}" onerror="this.style.display='none'">`:`<div class="k-ph">${t.emb}</div>`;})()}
          <div class="k-name">${esc(mascotName)}</div>
        </div>
      </div></div>
      <div class="c-sec kb-uni" data-upslot="${uniSlot}">
        <img class="kb-uni-img" src="${imgURL(uniSlot,'assets/kbo/u_'+t.key+'.jpg')}" alt="${esc(t.name)} 유니폼" onerror="this.style.display='none';this.closest('.kb-uni').classList.add('empty')">
        <div class="kb-uni-labels"><span>${uniL}</span><span>${uniR}</span></div>
      </div>
      <div class="pageno">앞면 1/2 · 넘기면 역사 →</div>
    </div>`;
  }
  const embSrcB=imgURL('kbo-'+t.key+'-emblem', t.emblemImg);
  return `<div class="cardface backface" style="${style}">
    <div class="k-head sm">${embSrcB?`<img class="k-emb-img sm" src="${embSrcB}" alt="">`:`<span class="k-emb sm">${t.emb}</span>`}<h2>${esc(t.name)} <small>역사</small></h2>${t.logoImg?`<img class="k-logo-img sm" src="${t.logoImg}" alt="">`:''}</div>
    <div class="c-sec"><h3>🏆 우승</h3><p>${esc(t.titles)}</p></div>
    <div class="c-sec"><h3>🎖️ 수상·명장면</h3><ul class="bul">${t.awards.map(a=>`<li>${esc(a)}</li>`).join('')}</ul></div>
    <div class="c-sec"><h3>⭐ 대표 레전드</h3><div class="chips">${t.legends.map(l=>`<span>${esc(l)}</span>`).join('')}</div></div>
    <div class="c-sec"><h3>📖 구단의 역사</h3><ol class="timeline emb-tl">${(t.teamHistory||[]).map(e=>`<li>${esc(e)}</li>`).join('')}</ol></div>
    <div class="c-sec" data-upslot="kbo-${t.key}-emblemhist"><h3>🏷️ 구단 로고의 역사</h3>
      <img class="kb-eh-img" src="${imgURL('kbo-'+t.key+'-emblemhist','assets/kbo/eh_'+t.key+'.jpg')}" alt="${esc(t.name)} 엠블럼 변천사" onerror="this.style.display='none';var f=this.nextElementSibling;if(f)f.style.display='block'">
      <ol class="timeline emb-tl" style="display:none">${(t.emblems||[]).map(e=>`<li>${esc(e)}</li>`).join('')}</ol></div>
    <div class="pageno">뒷면 2/2 · 넘기면 다음 구단 →</div>
  </div>`;
}

// 대륙별 지도 crop(viewBox) — worldmap.svg(1000x507, 로빈슨) 기준
const CONTI = {
  eu:{ name:'유럽',       vb:'400 20 185 155' },
  as:{ name:'아시아',     vb:'560 40 335 215' },
  af:{ name:'아프리카',   vb:'430 150 210 270' },
  sa:{ name:'남아메리카', vb:'235 205 200 285' },
  na:{ name:'북·중미',    vb:'70 20 320 240' },
  oc:{ name:'오세아니아', vb:'760 250 200 175' },
};
function faceFoot(t, s){
  if(!s){
    return `<div class="cardface foot">
      <div class="c-head">
        <img class="c-flag" src="https://flagcdn.com/w320/${t.flag}.png" alt="${esc(t.n)} 국기" onerror="this.style.visibility='hidden'">
        <div class="c-title"><h2>${esc(t.n)}</h2><span class="c-en">${esc(t.conf)}</span></div>
        ${t.cf?`<img class="conf-emb" src="assets/conf/${t.cf}.png" alt="${esc(t.conf)} 연맹" onerror="this.style.display='none'">`:''}
        <img class="nat-emb" src="assets/nat/${t.flag}.png" alt="${esc(t.n)} 축구협회" onerror="this.remove()">
      </div>
      <div class="fmap" data-iso="${t.iso}" data-vb="${CONTI[t.cont].vb}"><span class="fmap-label">${CONTI[t.cont].name}</span></div>
      <div class="info-grid">
        ${infoRow('소속 연맹', t.conf)}${infoRow('월드컵 출전', t.apps)}
      </div>
      <div class="c-sec"><h3>🏆 최고 성적</h3><p>${esc(t.best)}</p></div>
      <div class="c-sec"><h3>📊 역대 월드컵 성적</h3>
        <div class="wc-results">${(t.wc||[]).map(r=>`<span class="${/우승|준우승|3위|4위/.test(r)?'hi':''}">${esc(r)}</span>`).join('')||'<span class="wc-none">본선 기록 없음</span>'}</div>
      </div>
      <div class="pageno">앞면 1/2 · 넘기면 레전드 선수 →</div>
    </div>`;
  }
  return `<div class="cardface backface foot">
    <div class="c-head sm"><img class="c-flag sm" src="https://flagcdn.com/w320/${t.flag}.png" alt="" onerror="this.style.visibility='hidden'"><h2>${esc(t.n)} <small>레전드</small></h2></div>
    <div class="c-sec"><h3>⭐ 레전드 선수</h3>
      <div class="legend-list">${t.legends.map(l=>`<div class="legend-row"><button class="legend-item${legendCustom(l)?' mine':''}" data-q="${esc(l)}"><span>${esc(l)}</span><i>${legendCustom(l)?'✎ 직접 등록':'ⓘ 사진·이력'}</i></button>${EDIT?`<button class="legend-add" data-edit="${esc(l)}" type="button" title="사진·내용 직접 고치기">＋</button>`:''}</div>`).join('')}</div>
      <p class="legend-hint">선수를 누르면 사진과 이력을 볼 수 있어요 (출처: 위키백과)<br>${EDIT?'✎ 편집중 — ＋ 를 누르면 사진·이름·이력을 직접 고칠 수 있어요.':'✎ 편집 을 켜면 ＋ 로 사진·이력을 직접 고칠 수 있어요.'}</p>
    </div>
    <div class="pageno">뒷면 2/2 · 넘기면 다음 나라 →</div>
  </div>`;
}

// 월드컵 역사 카드(덱 첫 장): 1930~2022 전 대회 우승·준우승·한국 성적
function faceWcHistory(s){
  if(!s){
    return `<div class="cardface foot wchist">
      <div class="c-head"><img class="wch-emo-img" src="assets/wc-trophy.svg" alt="FIFA 월드컵 트로피"><div class="c-title"><h2>월드컵 역사</h2><span class="c-en">1930 → 2022 · 22개 대회</span></div></div>
      <ol class="wc-toc">${WORLD_CUPS.map(w=>`
        <li>
          <div class="toc-l"><span class="no">${String(w.no).padStart(2,'0')}회</span> <span class="ti">${w.yr}년 ${esc(w.host)} 월드컵</span></div>
          <div class="re">🥇 ${esc(w.win)} · 🥈 ${esc(w.run)} · <span class="kor ${/위|16강|8강/.test(w.kor)?'good':''}">🇰🇷 ${esc(w.kor)}</span></div>
        </li>`).join('')}</ol>
      <div class="pageno">앞면 1/2 · 넘기면 기록 요약 →</div>
    </div>`;
  }
  return `<div class="cardface backface foot wchist">
    <div class="c-head sm"><img class="wch-emo-img" src="assets/wc-trophy.svg" alt="FIFA 월드컵 트로피"><h2>월드컵 <small>기록</small></h2></div>
    <div class="c-sec"><h3>👑 최다 우승국</h3><div class="chips">${['브라질 5회','독일 4회','이탈리아 4회','아르헨티나 3회','우루과이 2회','프랑스 2회','잉글랜드 1회','스페인 1회'].map(x=>`<span>${x}</span>`).join('')}</div></div>
    <div class="c-sec"><h3>🇰🇷 대한민국</h3><p>1954년 첫 출전 · 통산 11회 출전 · 최고 성적 <b>4위(2002)</b> · 원정 첫 16강(2010)</p></div>
    <div class="c-sec"><h3>ℹ️ 참고</h3><p>서독은 통일 전 독일(1954·1974·1990 우승)이에요. 2002년은 대한민국·일본 공동 개최였어요.</p></div>
    <div class="pageno">뒷면 2/2 · 넘기면 아르헨티나 →</div>
  </div>`;
}

// ── KBO 덱 첫 장(순위 카드) — 탭: 순위 / 나의팀 ──
// '순위' 탭: 프로 원년(1982)~작년(2025) 한국시리즈 우승·준우승 (나의 팀은 강조)
const KBO_MY_RE = /한화|롯데|NC|KT/;   // 나의 팀 이름 매칭(한화·롯데·NC·KT)
function kbsRankHTML(){
  const rows = KBO_CHAMPS.map(([yr,win,run])=>{
    const w=KBO_MY_RE.test(win)?' my':'', r=KBO_MY_RE.test(run)?' my':'';
    return `<tr><td class="yr">${yr}</td><td class="win${w}">🥇 ${esc(win)}</td><td class="run${r}">🥈 ${esc(run)}</td></tr>`;
  }).join('');
  return `<table class="kbs-table rank"><thead><tr><th>연도</th><th>우승</th><th>준우승</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="kbs-note">노란색 = 나의 팀(한화·롯데·NC·KT)이 우승/준우승한 해</p>`;
}
// '나의팀' 탭: 한화·NC·KT·롯데의 연도별 정규시즌 순위 (창단 전 '-')
function kbsMyteamHTML(){
  const order=['한화','NC','KT','롯데'], cols=KBO_MYTEAM.cols;
  const idx=order.map(n=>cols.indexOf(n));   // 표시 순서 → row 내 위치(연도 다음)
  const head=order.map(n=>`<th>${esc(n)}</th>`).join('');
  const body=KBO_MYTEAM.rows.map(r=>{
    const tds=idx.map(i=>{ const v=r[1+i]; const c=v==='-'?' na':(v==='1'?' first':''); return `<td class="${c.trim()}">${esc(v)}</td>`; }).join('');
    return `<tr><td class="yr">${r[0]}</td>${tds}</tr>`;
  }).join('');
  return `<table class="kbs-table myteam"><thead><tr><th>연도</th>${head}</tr></thead><tbody>${body}</tbody></table>
    <p class="kbs-note">숫자 = 정규시즌 순위 · <b>1</b> = 정규시즌 1위 · '-' = 창단(1군) 전<br>롯데 1982~ · 한화 1986~ · NC 2013~ · KT 2015~</p>`;
}
function faceKboStand(s){
  if(!s){
    return `<div class="cardface kbs">
      <div class="c-head"><span class="k-emb">⚾</span><div class="c-title"><h2>KBO 순위</h2><span class="c-en">프로 원년 1982 → 2025</span></div></div>
      <div class="kbs-tabs" role="tablist">
        <button class="kbs-tab on" type="button" data-tab="rank">순위</button>
        <button class="kbs-tab" type="button" data-tab="myteam">나의팀</button>
      </div>
      <div class="kbs-body" id="kbsBody" data-cur="rank">${kbsRankHTML()}</div>
      <div class="pageno">앞면 1/2 · 넘기면 통산 우승 →</div>
    </div>`;
  }
  return `<div class="cardface backface kbs">
    <div class="c-head sm"><span class="k-emb sm">🏆</span><h2>KBO <small>통산 우승</small></h2></div>
    <div class="c-sec"><h3>👑 통산 한국시리즈 우승 (연고 승계 포함)</h3>
      <ol class="kbs-titles">${KBO_TITLE_COUNT.map(([n,c])=>`<li><span class="tn">${esc(n)}</span><span class="tc">${c}회</span></li>`).join('')}</ol></div>
    <div class="c-sec"><h3>ℹ️ 나의 팀</h3><p>한화 이글스 · NC 다이노스 · KT 위즈 · 롯데 자이언츠 — 앞면 '나의팀' 탭에서 연도별 정규시즌 순위를 볼 수 있어요.</p></div>
    <div class="pageno">뒷면 2/2 · 넘기면 두산 베어스 →</div>
  </div>`;
}

// worldmap.svg 로드 후 .fmap에 대륙(회색)+해당국(초록) 지도 주입
let MAP_SVG = null;
fetch('assets/worldmap.svg').then(r=>r.text()).then(txt=>{
  const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
  MAP_SVG = doc.querySelector('svg'); hydrateMaps();
}).catch(()=>{});
function hydrateMaps(){
  if(!MAP_SVG) return;
  document.querySelectorAll('.fmap').forEach(box=>{
    if(box.querySelector('svg')) return;
    const svg = MAP_SVG.cloneNode(true);
    const vb = box.dataset.vb; svg.setAttribute('viewBox', vb);
    svg.removeAttribute('width'); svg.removeAttribute('height');
    const p = vb.split(' ').map(Number), vbAR = p[2]/p[3];
    const boxAR = (box.clientWidth||440)/(box.clientHeight||190);
    if(vbAR >= boxAR){ svg.style.width='100%'; svg.style.height='auto'; }   // viewBox 비율에 맞춰 요소 크기 → 밖 영역 렌더 방지
    else { svg.style.height='100%'; svg.style.width='auto'; }
    let el; try { el = svg.getElementById(box.dataset.iso); } catch(_){}
    if(el) el.classList.add('on');
    box.insertBefore(svg, box.firstChild);
  });
}

// ── 한국위인전 카드 ──
// 이름 옆 역할 아이콘: 👑왕/군주 · ⚔️장군·무장 · 🔫독립운동가·의사 · 📖문인·시인·학자·문화
const ROLE_SETS = {
  '👑':[1,2,3,4,5,6,7,8,9,10,11,12,17,18,22,25,26,33,36,39,41,42,43,44,53,55],
  '⚔️':[13,14,20,24,30,48,51,52,68,70],
  '🔫':[59,60,61,62,65,66,67,69,71,72,73],
  '📖':[15,16,19,21,23,27,28,29,31,32,34,35,37,38,40,45,46,47,49,50,54,56,57,58,63,64,74],
};
function heroRole(h){ for(const ic in ROLE_SETS){ if(ROLE_SETS[ic].includes(h.id)) return ic; } return '📖'; }
// 사진: assets/heroes/{id}.jpg(.png). 없으면 '준비중' 빈칸 프레임.
function heroPhoto(h){
  const slot='hero-'+h.id;
  return `<div class="h-photo" data-upslot="${slot}">`+
    `<img src="${imgURL(slot,'assets/heroes/'+h.id+'.jpg')}" alt="${esc(h.n)}" `+
      `onerror="if(!this.dataset.p){this.dataset.p=1;this.src='assets/heroes/${h.id}.png'}else{this.style.display='none';this.nextElementSibling.style.display='flex'}">`+
    `<span class="h-photo-ph" style="display:none">📷<small>사진 준비중</small></span></div>`;
}
// 첫 장: 시대별 인물 목차(시간순) — 이름 클릭 시 해당 카드로 이동
function faceHeroesToc(){
  const groups={};
  HEROES.forEach((h,j)=>{ (groups[h.k]=groups[h.k]||[]).push({h,i:j+1}); });  // i = LIST 인덱스(목차가 0번)
  const secs = Object.keys(HERO_ERAS).filter(k=>groups[k]).map(k=>{
    const era=HERO_ERAS[k];
    const names = groups[k].map(({h,i})=>
      `<button class="toc-name" data-i="${i}" style="--tc:${era.c}"><span class="tn-no">${String(h.id).padStart(2,'0')}</span>${esc(h.n)}</button>`
    ).join('');
    return `<div class="toc-sec">
      <div class="toc-era"><span class="toc-dot" style="background:${era.c}"></span>${esc(era.label)}<span class="toc-cnt">${groups[k].length}명</span></div>
      <div class="toc-list">${names}</div>
    </div>`;
  }).join('');
  return `<div class="cardface toc">
    <div class="c-head"><span class="k-emb">👑</span><div class="c-title"><h2>한국위인전</h2><span class="c-en">고조선 → 일제강점기 · 74인</span></div></div>
    <p class="toc-hint">이름을 누르면 그 인물 카드로 바로 이동해요. (옆으로 넘겨도 돼요)</p>
    ${secs}
    <div class="pageno">넘기면 첫 인물 →</div>
  </div>`;
}
// 인물 카드: 1인 1장 — 프레임(사진+시대·나라·생몰) / 아래 업적·평가·한눈에
function faceHeroes(h){
  if(h && h.toc) return faceHeroesToc();
  const era = HERO_ERAS[h.k] || {label:'', c:'#556'};
  const no = 'No.'+String(h.id).padStart(2,'0');
  return `<div class="cardface hero" style="--tc:${era.c}">
    <div class="h-frame">
      <span class="h-icon">${heroRole(h)}</span>
      <span class="h-nm">${esc(h.n)}</span>
      <span class="h-no">${no}</span>
    </div>
    <div class="h-body-top">
      ${heroPhoto(h)}
      <div class="h-facts">
        <div class="fact"><span class="fl">시대</span><span class="fv">${esc(era.label)}</span></div>
        <div class="fact"><span class="fl">나라</span><span class="fv">${esc(h.nat)}</span></div>
        <div class="fact"><span class="fl">생몰</span><span class="fv">${esc(h.b)} ~ ${esc(h.d)}</span></div>
      </div>
    </div>
    <div class="c-sec"><h3>주요 업적 · 대표작</h3><p>${esc(h.a)}</p></div>
    <div class="c-sec"><h3>후대의 평가</h3><p>${esc(h.v)}</p></div>
    <div class="pageno">${no} · 옆으로 넘기면 다음 인물 →</div>
  </div>`;
}

const faces = (data,s) => KIND==='world' ? faceCountry(data,s)
  : KIND==='kbo' ? (data && data.stand ? faceKboStand(s) : faceKbo(data,s))
  : KIND==='heroes' ? faceHeroes(data,s)
  : KIND==='past' ? facePastCity(data)
  : (data && data.hist) ? faceWcHistory(s) : faceFoot(data,s);

// 과거도시 카드(단면)
function facePastCity(c){
  const T={ '통합':['🔗','통합'], '개명':['✏️','이름 바뀜'], '개명·통합':['✏️','개명·통합'], '승격':['⬆️','승격'], '편입':['➡️','편입'] };
  const [emo,lab]=T[c.type]||['🏚️',c.type];
  return `<div class="cardface past">
    <div class="c-head"><span class="past-emo">${emo}</span><div class="c-title"><h2>${esc(c.old)}</h2><span class="c-en">${esc(c.region)}</span></div></div>
    <div class="past-badge">${esc(lab)}${c.year&&c.year!=='—'?` · ${esc(c.year)}년`:''}</div>
    <div class="c-sec"><p>${esc(c.story)}</p></div>
    <div class="past-now">📍 지금은 <b>${esc(c.now)}</b></div>
    <div class="pageno">옆으로 넘기면 다음 도시 →</div>
  </div>`;
}

// ── 덱 렌더 ──
function buildCard(){
  const data=LIST[item()];
  const slide=document.getElementById('slide');
  slide.innerHTML=`<div class="card3d${side()?' flipped':''}">
    <div class="face front">${faces(data,0)}</div>
    <div class="face back">${faces(data,1)}</div>
  </div>`;
  hydrateMaps();
  decorateUploads(slide);
  bindPhotoZoom(slide);
}
// 카드 사진 클릭 → 전체화면 팝업(가로 긴 사진도 전체가 보이도록 contain)
function bindPhotoZoom(root){
  root.querySelectorAll('.h-photo img, .k-col-img, .kb-uni-img, .kb-eh-img').forEach(img=>{
    img.classList.add('zoomable');
    img.addEventListener('click', e=>{ e.stopPropagation(); openPhoto(img.currentSrc||img.getAttribute('src'), img.alt); });
  });
}
let _photoOpen=false;
function ensurePhotoViewer(){
  let v=document.getElementById('photoViewer');
  if(v) return v;
  v=document.createElement('div'); v.id='photoViewer'; v.className='photo-viewer hidden';
  v.innerHTML='<button class="pv-close" aria-label="닫기">✕</button><img alt="">';
  document.body.appendChild(v);
  v.addEventListener('click', e=>{ if(e.target===v || e.target.classList.contains('pv-close')) closePhotoBack(); });
  return v;
}
function openPhoto(src, alt){
  if(!src) return;
  const v=ensurePhotoViewer(), img=v.querySelector('img');
  img.src=src; img.alt=alt||'';
  v.classList.remove('hidden'); _photoOpen=true;
  history.pushState({photo:1},'');   // 뒤로가기/닫기로 팝업만 닫히도록
}
function closePhoto(){ if(!_photoOpen) return; _photoOpen=false; const v=document.getElementById('photoViewer'); if(v) v.classList.add('hidden'); }
function closePhotoBack(){ if(_photoOpen) history.back(); }
window.addEventListener('popstate', ()=>{ if(_photoOpen) closePhoto(); });
window.addEventListener('keydown', e=>{ if(e.key==='Escape') closePhotoBack(); });
const curCard = () => { const s=document.getElementById('slide'); return s?s.firstElementChild:null; };

function flip(toBack){ const c=curCard(); if(c) c.classList.toggle('flipped', toBack); }
function slideTo(dir){
  const s=document.getElementById('slide');
  s.style.transition='transform .26s ease, opacity .26s';
  s.style.transform=`translateX(${-dir*38}%)`; s.style.opacity='0';
  setTimeout(()=>{
    buildCard();
    s.style.transition='none'; s.style.transform=`translateX(${dir*38}%)`; s.style.opacity='0';
    void s.offsetWidth;                                  // reflow
    s.style.transition='transform .26s ease, opacity .26s';
    s.style.transform='translateX(0)'; s.style.opacity='1';
  },260);
}

function go(dir){
  const np=PAGE+dir;
  if(np<0||np>=pageCount()) return;
  if(FLAT){ PAGE=np; slideTo(dir); }         // 단면: 항상 다음 카드로 슬라이드
  else { const same=(np>>1)===item(); PAGE=np; if(same) flip(side()===1); else slideTo(dir); }
  updateMeta(); hideHint();
}

function updateMeta(){
  const cnt=document.getElementById('count'); if(cnt) cnt.textContent=`${item()+1} / ${LIST.length}`;
  const p=document.getElementById('prev'), n=document.getElementById('next');
  if(p) p.disabled = PAGE<=0;
  if(n) n.disabled = PAGE>=pageCount()-1;
  const dots=document.getElementById('dots');
  if(dots) [...dots.children].forEach((d,i)=>d.classList.toggle('on', i===item()));
  history.replaceState(null,'',`#${KIND}=${KIND==='world'&&WORLD_CONT?WORLD_CONT+'.':''}${item()}.${side()}`);
}
function hideHint(){ const h=document.getElementById('hint'); if(h) h.classList.add('gone'); }

function renderDeck(){
  APP.innerHTML=`
    <div class="bar">
      <button class="bar-btn" id="home">${KIND==='world'?'‹ 목록':'‹ 홈'}</button>
      <div class="bar-title">${KIND==='world'?(c=>c?`${c.emoji} ${esc(c.name)}`:'🌍 세계 국가')(CONTINENTS.find(x=>x.id===WORLD_CONT)):KIND==='kbo'?'⚾ KBO 구단':KIND==='heroes'?'👑 한국위인전':KIND==='past'?'🏚️ 과거도시':'<img class="bar-emb" src="assets/wc-trophy.svg" alt=""> 월드컵'}</div>
      ${(KIND==='kbo'||KIND==='heroes'||KIND==='foot')?`<button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="사진·이력 편집">${EDIT?'✎ 편집중':'✎ 편집'}</button>`:''}
      <div class="bar-count" id="count"></div>
    </div>
    <div class="deck" id="deck"><div class="slide" id="slide"></div></div>
    <div class="nav">
      <button class="nav-btn" id="prev">‹</button>
      <div class="dots" id="dots">${LIST.map((_,i)=>`<i${i===item()?' class="on"':''}></i>`).join('')}</div>
      <button class="nav-btn" id="next">›</button>
    </div>
    <div class="hint" id="hint">${KIND==='past'?'👉 옆으로 넘기면 <b>다음 도시</b>':FLAT?'👉 옆으로 넘기면 <b>다음 인물</b> · 첫 장에서 <b>이름</b>을 누르면 바로 이동':`👉 옆으로 넘기면 <b>뒷면</b>, 한 번 더 넘기면 <b>다음 ${KIND==='kbo'?'구단':'나라'}</b>`}</div>`;
  document.getElementById('home').onclick=()=>history.back();
  const eb=document.getElementById('editBtn'); if(eb) eb.onclick=toggleEdit;
  document.getElementById('prev').onclick=()=>go(-1);
  document.getElementById('next').onclick=()=>go(1);
  const deck=document.getElementById('deck');
  deck.querySelectorAll('.dots i').forEach((d,i)=>d.onclick=()=>{ PAGE=FLAT?i:i*2; buildCard(); updateMeta(); hideHint(); });
  // 스와이프
  let sx=0, sy=0, tracking=false;
  deck.addEventListener('pointerdown', e=>{ sx=e.clientX; sy=e.clientY; tracking=true; });
  deck.addEventListener('pointerup', e=>{ if(!tracking) return; tracking=false;
    const dx=e.clientX-sx, dy=e.clientY-sy;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)) go(dx<0?1:-1);
  });
  buildCard(); updateMeta();
}

function renderHome(){
  KIND=null;
  APP.innerHTML=`
    <div class="home">
      <h1>📚 카드 도감 <sup class="ver">${BUILD}</sup></h1>
      <p class="home-sub">카드를 옆으로 넘기면 뒷면(역사)이 나오고,<br>한 번 더 넘기면 다음 카드로 넘어가요.</p>
      <div class="home-grid">
        <button class="home-card" data-k="world"><span class="hc-emo">🌍</span><b>세계 국가</b><small>${COUNTRIES.length}개국 · 기본정보 · 자연 · 역사</small></button>
        <button class="home-card" data-k="kbo"><span class="hc-emo">⚾</span><b>KBO 구단</b><small>10개 구단 · 정보 · 레전드 · 역사</small></button>
        <button class="home-card" data-k="foot"><img class="hc-emo hc-emo-img" src="assets/wc-trophy.svg" alt="월드컵 트로피"><b>월드컵</b><small>48개국 · 월드컵 기록 · 레전드 · 위치</small></button>
        <button class="home-card" data-k="heroes"><span class="hc-emo">👑</span><b>한국위인전</b><small>인물 · 시대 · 주요 업적</small></button>
        <button class="home-card" data-k="korhist"><span class="hc-emo">🇰🇷</span><b>한국역사</b><small>단군부터 대한민국까지</small></button>
        <button class="home-card" data-k="worldhist"><img class="hc-emo hc-emo-img" src="assets/parthenon.svg" alt="파르테논 신전"><b>역사연표</b><small>우리 역사와 나란히 비교</small></button>
        <button class="home-card" data-k="religion"><span class="hc-emo">🙏</span><b>세계종교</b><small>우리나라 · 세계 종교의 흐름</small></button>
        <button class="home-card" data-k="geo"><img class="hc-emo hc-emo-img" src="assets/maps/kr.svg" alt="한반도"><b>한국지리</b><small>전국 도·시·군·구 · 과거도시</small></button>
        <button class="home-card" data-k="liq"><span class="hc-emo">🍺</span><b>술의 역사</b><small>${LIQUORS.length}종 · 원료·제조법·숙성·향미</small></button>
        <button class="home-card" data-k="hoe"><span class="hc-emo">🐟</span><b>제철 회</b><small>${HOE_FISH.length}종 · 계절별 · 지역별 지도</small></button>
        <button class="home-card" data-k="money"><span class="hc-emo">💰</span><b>화폐</b><small>${mnCount()}종 · 한국 옛날 돈 · 세계 ${MONEY_WORLD.length}개국</small></button>
        <button class="home-card" data-k="zodiac"><span class="hc-emo">🐉</span><b>띠와 별자리</b><small>12지 · 황도 12궁 · 나의 띠/별자리</small></button>
      </div>
    </div>`;
  APP.querySelectorAll('.home-card').forEach(b=> b.onclick=()=>nav(b.dataset.k));
}

const DECKS = { world:1, kbo:1, foot:1, heroes:1, past:1 };
const SOON_TITLE = { korhist:'🇰🇷 한국역사', geo:'🗺️ 한국지리' };
function comingSoon(kind){
  KIND=null;
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 홈</button><div class="bar-title">${SOON_TITLE[kind]||''}</div></div>
    <div class="soon"><div class="soon-emo">🚧</div><h2>준비 중입니다</h2><p>곧 채워질 예정이에요.</p></div>`;
  document.getElementById('home').onclick=()=>history.back();
  history.replaceState(null,'','#'+kind);
}

// ── 나의 도시 (한국지리 > 나의 도시) ──
// svgMaps: 이미 생성된 지도(assets/maps/geo/*.svg). oldSlot: 옛 지도 이미지 업로드(R2) 슬롯.
const MY_CITIES = {
  masan: {
    emoji:'⚓', title:'마산시', tileSub:'옛 마산 (합포·회원)',
    sub:'통합 전 옛 마산시', badge:'2010 창원 통합',
    svgMaps:[{src:'38113_only.svg',label:'마산합포구'},{src:'38114_only.svg',label:'마산회원구'}],
    oldSlot:'mycity-masan-old',
    info:[['옛 행정구역','마산시 (2010 폐지)'],['현재','창원시 마산합포구·마산회원구'],['통합','2010년 창원·마산·진해'],['상징','3·15 의거 · 마산항']],
    history:['개항장 마산은 경남을 대표하던 항구·공업 도시였어요.','옛 마산은 3·15 의거(1960)가 일어난 민주화의 도시예요.','2010년 창원·마산·진해가 합쳐 통합 창원시가 되며 마산시는 사라졌어요.','지금은 마산합포구·마산회원구로 이름이 남아 있어요.'],
  },
  cheongju: {
    emoji:'🖨️', title:'청주시', tileSub:'통합 청주 (흥덕 포함)',
    sub:'청원군과 통합한 청주', badge:'2014 청원 통합',
    svgMaps:[{src:'cheongju_only.svg',label:'청주시'},{src:'cheongju_up.svg',label:'충북 안에서'},{src:'33043_only.svg',label:'흥덕구'}],
    oldSlot:'mycity-cheongju-old',
    info:[['행정구역','청주시 (충북)'],['구','상당 · 서원 · 흥덕 · 청원'],['통합','2014년 청주시 + 청원군'],['상징','직지 · 고인쇄']],
    history:['세계에서 가장 오래된 금속활자 「직지」를 만든 인쇄의 도시예요.','2014년 청주시와 청원군이 하나로 통합됐어요.','흥덕구는 오송 바이오단지가 있는 인구 최다 구예요.','청주국제공항이 있어요.'],
  },
  icheon: {
    emoji:'🌾', title:'이천시', tileSub:'경기 남동부',
    sub:'구 없는 쌀·도자기의 고장', badge:'경기도',
    svgMaps:[{src:'icheon_only.svg',label:'이천시'},{src:'icheon_up.svg',label:'경기 안에서'}],
    oldSlot:'mycity-icheon-old',
    info:[['행정구역','이천시 (경기)'],['유형','시 (구 없음)'],['청 소재지','중리동'],['상징','이천쌀 · 도자기']],
    history:['질 좋은 "이천쌀"로 유명한 고장이에요.','도자기 축제로도 잘 알려져 있어요.','구가 없이 읍·면·동으로 이뤄져 있어요.'],
  },
  yongsan: {
    emoji:'🚆', title:'용산구', tileSub:'서울특별시',
    sub:'서울 한복판, 교통·군사 요지', badge:'서울특별시',
    svgMaps:[{src:'11_only.svg',label:'서울특별시'}],
    oldSlot:'mycity-yongsan-old',
    info:[['행정구역','서울특별시 용산구'],['상징','용산역 · 이태원'],['특징','한강 ~ 남산 사이']],
    history:['서울역·용산역이 있는 교통의 중심이에요.','이태원 등 국제적인 동네가 있어요.','옛 미군기지 터가 용산공원으로 바뀌고 있어요.'],
  },
  mapo: {
    emoji:'🌉', title:'마포구', tileSub:'서울특별시',
    sub:'한강·홍대의 문화 중심', badge:'서울특별시',
    svgMaps:[{src:'11_only.svg',label:'서울특별시'}],
    oldSlot:'mycity-mapo-old',
    info:[['행정구역','서울특별시 마포구'],['상징','홍대 · 상암 DMC'],['특징','한강 북서쪽']],
    history:['옛 마포나루가 있던 한강 포구 지역이에요.','홍대 앞은 젊음과 예술의 거리예요.','상암 DMC에 방송·미디어 기업이 모여 있어요.'],
  },
};
const MY_CITY_ORDER = ['masan','cheongju','icheon','yongsan','mapo'];

// ── 세계 국가: 대륙 선택 → 나라 목록 → 국가 카드(그 대륙 나라끼리 넘김) ──
// 대륙은 region 앞부분으로 정한다. 두 대륙에 걸친 나라는 CONT_OVERRIDE로 한 대륙에만 넣는다.
const CONTINENTS = [
  { id:'asia', name:'아시아',     emoji:'<img class="cont-ico" src="assets/seokguram.svg" alt="석굴암 본존불">', key:'아시아' },
  { id:'eu',   name:'유럽',       emoji:'🏰', key:'유럽' },
  { id:'af',   name:'아프리카',   emoji:'🦁', key:'아프리카' },
  { id:'na',   name:'북아메리카', emoji:'🗽', key:'북아메리카' },
  { id:'sa',   name:'남아메리카', emoji:'<img class="cont-ico" src="assets/machupicchu.svg" alt="마추픽추">', key:'남아메리카' },
  { id:'oc',   name:'오세아니아', emoji:'🦘', key:'오세아니아' },
];
const CONT_OVERRIDE = { '러시아':'eu', '튀르키예':'asia' };
const contCountries = id => { const ct=CONTINENTS.find(x=>x.id===id); if(!ct) return [];
  return COUNTRIES.filter(c=>CONT_OVERRIDE[c.name] ? CONT_OVERRIDE[c.name]===id : c.region.split(' · ')[0].includes(ct.key)); };
const isEurasian = c => /유럽\s*·\s*아시아/.test(c.region);
let WORLD_CONT='';                       // 지금 덱의 대륙(빈 값=48개국 전체, 옛 딥링크용)

function renderWorldIndex(){
  KIND=null;
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 홈</button><div class="bar-title">🌍 세계 국가</div><div class="bar-count">${COUNTRIES.length}개국</div></div>
    <div class="geo-index">
      <div class="geo-grp"><h3>대륙을 고르세요</h3><div class="geo-grid cont-grid">${
        CONTINENTS.map(ct=>{ const list=contCountries(ct.id);
          return `<button class="geo-tile cont-tile" data-cont="${ct.id}">
            <span class="tile-emo">${ct.emoji}</span><b>${esc(ct.name)}</b><small>${list.length}개국</small>
            <span class="cont-flags">${list.slice(0,5).map(c=>`<img src="https://flagcdn.com/w40/${c.flag}.png" alt="" loading="lazy">`).join('')}</span></button>`; }).join('')
      }</div></div>
    </div>
    <div class="hint">👉 대륙을 누르면 <b>그 대륙의 나라</b>가 나와요</div>`;
  document.getElementById('home').onclick=()=>history.back();
  APP.querySelectorAll('.cont-tile').forEach(b=>b.onclick=()=>nav('worldc='+b.dataset.cont));
}
function renderWorldCont(id){
  const ct=CONTINENTS.find(x=>x.id===id); if(!ct){ renderWorldIndex(); return; }
  KIND=null;
  const list=contCountries(id);
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 대륙</button><div class="bar-title">${ct.emoji} ${esc(ct.name)}</div><div class="bar-count">${list.length}개국</div></div>
    <div class="geo-index"><div class="geo-grid">${
      list.map((c,i)=>`<button class="geo-tile ctry-tile" data-i="${i}">
        <img class="ctry-flag" src="https://flagcdn.com/w160/${c.flag}.png" alt="${esc(c.name)} 국기" loading="lazy">
        <b>${esc(c.name)}</b><small>${isEurasian(c)?'유럽·아시아':esc(c.region.split(' · ')[1]||c.en)}</small></button>`).join('')
    }</div></div>
    <div class="hint">👉 나라를 누르면 <b>국가 카드</b>가 열려요</div>`;
  document.getElementById('home').onclick=()=>history.back();
  APP.querySelectorAll('.ctry-tile').forEach(b=>b.onclick=()=>nav(`world=${id}.${b.dataset.i}.0`));
}

// ── 한국지리 (계층 드릴다운) ──
function renderGeoIndex(){
  KIND='geo';
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 홈</button><div class="bar-title">🗺️ 한국지리</div><div class="bar-count">17개 시·도</div></div>
    <div class="geo-index">
      ${GEO_GROUPS.map(g=>`<div class="geo-grp"><h3>${esc(g.label)}</h3><div class="geo-grid">${
        g.codes.map(code=>{ const r=GEO_SIDO[code]; return `<button class="geo-tile" data-code="${code}">
          <img src="assets/maps/geo/${code}_only.svg" alt="" loading="lazy">
          <b>${esc(r.name)}</b><small>${esc(r.type)}</small></button>`; }).join('')
      }</div></div>`).join('')}
      <div class="geo-grp"><h3>📍 나의 도시</h3><div class="geo-grid">${
        MY_CITY_ORDER.map(id=>{ const c=MY_CITIES[id]; return `<button class="geo-tile" data-mycity="${id}">
          <span class="tile-emo">${c.emoji||'📍'}</span><b>${esc(c.title)}</b><small>${esc(c.tileSub||'')}</small></button>`; }).join('')
      }</div></div>
      <div class="geo-grp"><h3>그 밖에</h3><div class="geo-grid">
        <button class="geo-tile" id="geoPast"><span class="tile-emo">🏚️</span><b>과거도시</b><small>사라진·통합·개명</small></button>
      </div></div>
    </div>
    <div class="hint">👉 지역을 누르면 <b>지도·인구·역사</b>가 나와요</div>`;
  document.getElementById('home').onclick=()=>history.back();
  APP.querySelectorAll('.geo-tile[data-code]').forEach(b=>b.onclick=()=>nav('geo='+b.dataset.code));
  APP.querySelectorAll('.geo-tile[data-mycity]').forEach(b=>b.onclick=()=>nav('mycity='+b.dataset.mycity));
  const gp=document.getElementById('geoPast'); if(gp) gp.onclick=()=>nav('past');
}
function renderGeoRegion(code){
  const r=GEO_SIDO[code]; if(!r){ renderGeoIndex(); return; }
  KIND='geo';
  const people=(r.people&&r.people.length)?`<div class="c-sec"><h3>🧑 주요 인물</h3><div class="chips">${r.people.map(p=>`<span>${esc(p)}</span>`).join('')}</div></div>`:'';
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ 목록</button><div class="bar-title">🗺️ ${esc(r.full)}</div></div>
    <div class="geo-detail">
      <div class="geo-maps">
        <div class="mapbox"><img class="c-map" src="assets/maps/geo/${code}_only.svg" alt="${esc(r.name)} 지도"><span class="mlabel">${esc(r.name)}</span></div>
        <div class="mapbox"><img class="c-map" src="assets/maps/geo/${code}_kr.svg" alt="전국에서 ${esc(r.name)} 위치"><span class="mlabel">전국 위치</span></div>
      </div>
      <div class="info-grid">
        ${infoRow('행정구역',r.full)}${infoRow('유형',r.type)}${infoRow('청 소재지',r.seat)}
        ${infoRow('넓이',r.area)}${infoRow('인구',r.pop)}${infoRow('위치',r.region)}
      </div>
      <div class="c-sec"><h3>📖 역사 · 이슈</h3><ol class="timeline">${r.history.map(h=>`<li>${esc(h)}</li>`).join('')}</ol></div>
      ${people}
      ${(r.cities&&r.cities.length)
        ? `<div class="c-sec"><h3>🏙️ 시 · 군</h3><div class="geo-grid sub">${r.cities.map(cs=>{const c=GEO_CITY[cs];return `<button class="geo-tile" data-city="${cs}"><img src="assets/maps/geo/${cs}_only.svg" alt="" loading="lazy"><b>${esc(c.name)}</b><small>${esc(c.type)}</small></button>`;}).join('')}</div><div class="geo-more" style="margin-top:8px">그 외 시·군은 다음 업데이트에서 추가돼요.</div></div>`
        : `<div class="geo-more">🏙️ 시·군·구 상세 소개는 다음 업데이트에서 추가돼요.</div>`}
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  APP.querySelectorAll('.geo-tile[data-city]').forEach(b=>b.onclick=()=>nav('geo='+b.dataset.city));
  window.scrollTo(0,0);
}
function renderGeoCity(slug){
  const c=GEO_CITY[slug]; if(!c){ renderGeoIndex(); return; }
  KIND='geo';
  const parent=GEO_SIDO[c.parent];
  const people=(c.people&&c.people.length)?`<div class="c-sec"><h3>🧑 주요 인물</h3><div class="chips">${c.people.map(p=>`<span>${esc(p)}</span>`).join('')}</div></div>`:'';
  const gus=(c.gus&&c.gus.length)?`<div class="c-sec"><h3>🏘️ 구</h3><div class="geo-grid sub">${c.gus.map(g=>{const gg=GEO_GU[g];return `<button class="geo-tile" data-gu="${g}"><img src="assets/maps/geo/${g}_only.svg" alt="" loading="lazy"><b>${esc(gg.name)}</b><small>${esc(gg.type)}</small></button>`;}).join('')}</div></div>`:'';
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ ${esc(parent.name)}</button><div class="bar-title">🏙️ ${esc(c.full)}</div></div>
    <div class="geo-detail">
      <div class="geo-maps">
        <div class="mapbox"><img class="c-map" src="assets/maps/geo/${slug}_only.svg" alt="${esc(c.name)} 지도"><span class="mlabel">${esc(c.name)}</span></div>
        <div class="mapbox"><img class="c-map" src="assets/maps/geo/${slug}_up.svg" alt="${esc(parent.name)}에서 ${esc(c.name)} 위치"><span class="mlabel">${esc(parent.name)} 안에서</span></div>
      </div>
      <div class="info-grid">
        ${infoRow('행정구역',c.full)}${infoRow('유형',c.type)}${infoRow('청 소재지',c.seat)}
        ${infoRow('넓이',c.area)}${infoRow('인구',c.pop)}${infoRow('위치',c.region)}
      </div>
      <div class="c-sec"><h3>📖 역사 · 이슈</h3><ol class="timeline">${c.history.map(h=>`<li>${esc(h)}</li>`).join('')}</ol></div>
      ${people}
      ${gus || (c.type.includes('구 없음')?'<div class="geo-more">이천시는 구가 없이 읍·면·동으로 이뤄져 있어요.</div>':'')}
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  APP.querySelectorAll('.geo-tile[data-gu]').forEach(b=>b.onclick=()=>nav('geo='+b.dataset.gu));
  window.scrollTo(0,0);
}
function renderGeoGu(code){
  const g=GEO_GU[code]; if(!g){ renderGeoIndex(); return; }
  KIND='geo';
  const city=GEO_CITY[g.parent];
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ ${esc(city.name)}</button><div class="bar-title">🏘️ ${esc(g.full)}</div></div>
    <div class="geo-detail">
      <div class="geo-maps">
        <div class="mapbox"><img class="c-map" src="assets/maps/geo/${code}_only.svg" alt="${esc(g.name)} 지도"><span class="mlabel">${esc(g.name)}</span></div>
        <div class="mapbox"><img class="c-map" src="assets/maps/geo/${code}_up.svg" alt="${esc(city.name)}에서 ${esc(g.name)} 위치"><span class="mlabel">${esc(city.name)} 안에서</span></div>
      </div>
      <div class="info-grid">
        ${infoRow('행정구역',g.full)}${infoRow('유형',g.type)}${infoRow('넓이',g.area)}${infoRow('인구',g.pop)}
      </div>
      <div class="c-sec"><h3>📖 특징</h3><ol class="timeline">${g.history.map(h=>`<li>${esc(h)}</li>`).join('')}</ol></div>
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  window.scrollTo(0,0);
}

// ── 나의 도시 상세 ──
// 나의 도시 — 수기 메모(R2 클라우드 동기화 + 로컬 캐시). 이미지 API에 JSON 슬롯으로 저장.
const NOTES_SLOT='mycity_notes';
let CITY_NOTES={};
function loadCityNotes(){
  try{ CITY_NOTES = JSON.parse(localStorage.getItem('ca-mycity-notes')||'{}')||{}; }catch(_){ CITY_NOTES={}; }
  return fetch(`${IMG_API}/api/img/${NOTES_SLOT}?v=${Date.now()}`,{cache:'no-store'})
    .then(r=> r.ok ? r.json() : null)
    .then(o=>{ if(o && typeof o==='object' && !Array.isArray(o)){ CITY_NOTES={...CITY_NOTES, ...o};
      try{ localStorage.setItem('ca-mycity-notes', JSON.stringify(CITY_NOTES)); }catch(_){} } })
    .catch(()=>{});
}
function saveCityNotes(){
  try{ localStorage.setItem('ca-mycity-notes', JSON.stringify(CITY_NOTES)); }catch(_){}
  const tok=editToken(); if(!tok){ alert('편집 비밀번호가 필요해요 (✎ 편집 켜기).'); return; }
  fetch(`${IMG_API}/api/img/${NOTES_SLOT}`,{method:'PUT',
    headers:{'Content-Type':'application/json','X-Edit-Token':tok}, body:JSON.stringify(CITY_NOTES)})
    .then(res=>{ if(res.status===401){ alert('편집 비밀번호가 틀렸어요. 다시 켜서 입력해 주세요.'); localStorage.removeItem('ca-edit'); EDIT=false; route(); } })
    .catch(()=>alert('메모 저장 실패 — 네트워크 오류'));
}
function renderMyCity(id){
  const c=MY_CITIES[id]; if(!c){ renderGeoIndex(); return; }
  KIND='geo';
  const notes=CITY_NOTES[id]||[];
  const notesSec=`<div class="c-sec"><h3>📝 나의 메모${EDIT?` <button class="mc-add" id="mcAdd" type="button">＋ 내용 추가</button>`:''}</h3>`
    +(notes.length
      ? `<ol class="timeline mc-notes">${notes.map((t,i)=>`<li>${esc(t)}${EDIT?` <button class="mc-del" data-i="${i}" type="button" title="삭제">×</button>`:''}</li>`).join('')}</ol>`
      : `<div class="geo-more">${EDIT?'＋ 내용 추가 로 나만의 설명을 적어 보세요.':'✎ 편집 을 켜면 나만의 설명을 추가할 수 있어요.'}</div>`)
    +`</div>`;
  const svgCells=(c.svgMaps||[]).map(m=>
    `<div class="mapbox"><img class="c-map" src="assets/maps/geo/${m.src}" alt="${esc(m.label)} 지도" loading="lazy"><span class="mlabel">${esc(m.label)}</span></div>`).join('');
  const oldHas=IMG_SET.has(c.oldSlot);
  const oldCell=`<div class="mapbox oldmap" data-upslot="${esc(c.oldSlot)}">
      ${oldHas
        ? `<img class="c-map" src="${imgURL(c.oldSlot,'')}" alt="${esc(c.title)} 옛 지도">`
        : `<div class="oldmap-ph"><span class="oh-emo">🗺️</span><b>옛 지도</b><small>✎ 편집 켜고 ＋로 추가</small></div>`}
      <span class="mlabel">옛 지도</span></div>`;
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ 한국지리</button><div class="bar-title">${c.emoji||'📍'} ${esc(c.title)}</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="옛 지도 편집">${EDIT?'✎ 편집중':'✎ 편집'}</button></div>
    <div class="geo-detail">
      ${c.sub?`<div class="mycity-sub">${esc(c.sub)}${c.badge?`<span class="mc-badge">${esc(c.badge)}</span>`:''}</div>`:''}
      <div class="geo-maps">${svgCells}${oldCell}</div>
      <div class="info-grid">${(c.info||[]).map(kv=>infoRow(kv[0],kv[1])).join('')}</div>
      <div class="c-sec"><h3>📖 이야기</h3><ol class="timeline">${(c.history||[]).map(h=>`<li>${esc(h)}</li>`).join('')}</ol></div>
      ${notesSec}
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  const eb=document.getElementById('editBtn'); if(eb) eb.onclick=toggleEdit;
  decorateUploads(APP);
  const addBtn=document.getElementById('mcAdd');
  if(addBtn) addBtn.onclick=()=>{ const t=prompt('추가할 내용을 입력하세요'); if(t&&t.trim()){ (CITY_NOTES[id]=CITY_NOTES[id]||[]).push(t.trim()); saveCityNotes(); renderMyCity(id); } };
  APP.querySelectorAll('.mc-del').forEach(b=>b.onclick=()=>{ const arr=CITY_NOTES[id]; if(arr){ arr.splice(+b.dataset.i,1); if(!arr.length) delete CITY_NOTES[id]; saveCityNotes(); renderMyCity(id); } });
  window.scrollTo(0,0);
}

// ── 한국역사 (① 시대별 역사 · ② 왕 계보) ──
// 시대 카드 — 나라가 여럿인 시대는 나라별 칸(색 띠)으로, 한 나라 시대는 주제별 칸으로 나눈다. 출처는 맨 아래
function khEraHTML(){
  const body=e=>{
    const secs=e.sections ? e.sections.map(s=>`
      <section class="era-sec sec-${esc(s.c||'old')}">
        <h4>${esc(s.t)}${s.s?`<small>${esc(s.s)}</small>`:''}</h4>
        <ol class="timeline">${s.pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>
      </section>`).join('') : `<ol class="timeline">${(e.points||[]).map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`;
    const src=(e.src||[]).length?`<div class="era-src">출처: 한국민족문화대백과사전 ${e.src.map((id,i)=>`<a href="https://encykorea.aks.ac.kr/Article/${esc(id)}" target="_blank" rel="noopener">[${i+1}]</a>`).join(' ')}</div>`:'';
    return secs+((e.keywords&&e.keywords.length)?`<div class="chips">${e.keywords.map(k=>`<span>${esc(k)}</span>`).join('')}</div>`:'')+src;
  };
  return `<div class="era-list">${KH_ERAS.map(e=>`
    <div class="era-card">
      <button class="era-head" type="button">
        <span class="era-emo">${e.emoji}</span>
        <span class="era-tt"><b>${esc(e.name)}</b><small>${esc(e.period)}</small></span>
        <span class="era-caret">▾</span>
      </button>
      <div class="era-sum">${esc(e.summary)}</div>
      <div class="era-body">${body(e)}</div>
    </div>`).join('')}</div>`;
}
function khDynHTML(){
  return `<div class="geo-grid">${KH_DYN_ORDER.map(id=>{ const d=KH_DYN[id]; return `
    <button class="geo-tile" data-dyn="${id}"><span class="tile-emo">${d.emoji}</span><b>${esc(d.name)}</b><small>${esc(d.period)}</small></button>`; }).join('')}</div>
    <div class="hint">👉 나라를 누르면 <b>대수·이름·재위연도</b> 계보가 나와요<br>🇰🇷 대한민국은 <b>역대 대통령</b>이 사진과 함께 나와요</div>`;
}
// 대통령 사진: assets/pres/{pid}.jpg(.png) 또는 R2 업로드(slot pres-{pid}). 없으면 빈 프레임.
function presPhoto(p){
  const slot='pres-'+p.pid;
  return `<div class="p-photo" data-upslot="${slot}">`+
    `<img src="${imgURL(slot,'assets/pres/'+p.pid+'.jpg')}" alt="${esc(p.name)}" loading="lazy" `+
      `onerror="if(!this.dataset.p){this.dataset.p=1;this.src='assets/pres/${p.pid}.png'}else{this.style.display='none';this.nextElementSibling.style.display='flex'}">`+
    `<span class="p-photo-ph" style="display:none">📷<small>사진 준비중</small></span></div>`;
}
// 대통령 계보 — 묶음(임시정부/정부) 제목 + 사진·업적 카드
function khPresHTML(d){
  let html='', g='';
  d.kings.forEach(p=>{
    if(p.g!==g){ g=p.g; html+=`<div class="pres-group">${esc(g)}</div>`; }
    html+=`<div class="pres-card">
      ${presPhoto(p)}
      <div class="pres-body">
        <div class="pres-top"><span class="king-n">${esc(p.n)}</span><b class="pres-name">${esc(p.name)}</b></div>
        <div class="pres-reign">${esc(p.reign)}</div>
        ${p.note?`<div class="pres-tag">${esc(p.note)}</div>`:''}
        <ul class="pres-pts">${(p.points||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
      </div>
    </div>`;
  });
  return `<div class="pres-list">${html}</div>`;
}
function renderKorHist(tab){
  KIND='korhist';
  tab = (tab==='dyn') ? 'dyn' : 'era';
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 홈</button><div class="bar-title">🇰🇷 한국역사</div></div>
    <div class="kh-wrap">
      <div class="kbs-tabs" role="tablist">
        <button class="kbs-tab ${tab==='era'?'on':''}" type="button" data-khtab="era">📖 시대별 역사</button>
        <button class="kbs-tab ${tab==='dyn'?'on':''}" type="button" data-khtab="dyn">👑 왕·대통령 계보</button>
      </div>
      <div class="kh-body" id="khBody">${tab==='era'?khEraHTML():khDynHTML()}</div>
    </div>`;
  document.getElementById('home').onclick=()=>history.back();
  function wireBody(){
    APP.querySelectorAll('.era-card .era-head').forEach(h=>h.onclick=()=>h.parentElement.classList.toggle('open'));
    APP.querySelectorAll('.geo-tile[data-dyn]').forEach(b=>b.onclick=()=>nav('khking='+b.dataset.dyn));
  }
  APP.querySelectorAll('.kbs-tab').forEach(t=>t.onclick=()=>{
    const which=t.dataset.khtab;
    APP.querySelectorAll('.kbs-tab').forEach(x=>x.classList.toggle('on',x===t));
    document.getElementById('khBody').innerHTML = which==='era'?khEraHTML():khDynHTML();
    history.replaceState(null,'','#korhist'+(which==='dyn'?'=dyn':''));
    wireBody();
  });
  wireBody();
  window.scrollTo(0,0);
}
// 왕 계보 목록 — {h:구분 제목, sub, fold(접어 두기)} 줄로 묶고, tag 가 있으면 기록/설화/논란/위서 이름표
const KING_TAG={record:['기록','tg-rec'],myth:['설화','tg-myth'],debate:['논란','tg-deb'],pseudo:['위서','tg-ps']};
function khKingsHTML(d){
  const row=k=>`<li class="king-row">
      <span class="king-n">${k.n?k.n+'대':'·'}</span>
      <span class="king-name">${k.tag?`<i class="king-tag ${KING_TAG[k.tag][1]}">${KING_TAG[k.tag][0]}</i>`:''}${esc(k.name)}</span>
      <span class="king-reign">${esc(k.reign||'')}</span>
      ${k.note?`<span class="king-note">${esc(k.note)}</span>`:''}
    </li>`;
  if(!d.kings.some(k=>k.h)) return `<ol class="king-list">${d.kings.map(row).join('')}</ol>`;
  const groups=[]; d.kings.forEach(k=>{ if(k.h) groups.push({...k,items:[]}); else { if(!groups.length) groups.push({h:'',items:[]}); groups[groups.length-1].items.push(k); } });
  const legend=d.legend?`<div class="king-legend">${Object.values(KING_TAG).map(([t,c])=>`<i class="king-tag ${c}">${t}</i>`).join('')}<span>기록 = 옛 역사책에 이름이 전함 · 설화 = 건국 이야기 · 논란 = 학계가 인정하지 않는 설 · 위서 = 가짜로 판정된 책</span></div>`:'';
  return legend+groups.map(g=>{
    const head=`<div class="king-sec"><b>${esc(g.h)}</b>${g.sub?`<small>${esc(g.sub)}</small>`:''}</div>`;
    const list=`<ol class="king-list">${g.items.map(row).join('')}</ol>`;
    return g.fold?`<details class="king-fold"><summary>${head}</summary>${list}</details>`:head+list;
  }).join('');
}
function renderKorDynasty(id){
  const d=KH_DYN[id]; if(!d){ renderKorHist('dyn'); return; }
  KIND='korhist';
  const isPres = d.type==='pres';   // 대한민국 = 대통령(사진+업적), 그 외 = 왕 계보 목록
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ 왕 계보</button><div class="bar-title">${d.emoji} ${esc(d.name)}</div>
      ${isPres
        ? `<button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="대통령 사진 편집">${EDIT?'✎ 편집중':'✎ 편집'}</button>`
        : `<div class="bar-count">${d.countLabel||d.kings.length+'대'}</div>`}</div>
    <div class="geo-detail">
      <div class="kh-sub">${esc(d.period)}${d.note?` · ${esc(d.note)}`:''}</div>
      ${isPres ? khPresHTML(d) : khKingsHTML(d)}
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  const eb=document.getElementById('editBtn'); if(eb) eb.onclick=toggleEdit;
  decorateUploads(APP);
  window.scrollTo(0,0);
}

// ── 비교 타임라인 엔진 (세계역사·세계종교가 함께 쓴다) ──
// 두 화면이 구조가 같아서 렌더 코드를 한 벌만 두고 데이터셋만 갈아 끼운다.
// 데이터는 스크립트 로드 순서를 타지 않도록 함수로 늦게 꺼낸다.
const TL_DS = {
  worldhist: {
    title:'<img class="bar-ico" src="assets/parthenon.svg" alt=""> 역사연표', backTitle:'역사연표',
    hint:'지역을 고르면 여러 나라의 역사를 <b>같은 시간축 위에</b> 나란히 놓고 볼 수 있어요.',
    blkHint:'👉 나라 블록을 누르면 <b>주요 사건</b>이 나와요. 가로로 같은 줄에 있으면 <b>같은 시대</b>예요.',
    secRoute:'wh', stRoute:'whst', slot:'wh-', defW:165,
    sections:()=>WH_SECTIONS, items:()=>WH_COUNTRIES, index:()=>WH_STATE_INDEX,
    y:y=>whY(y), ticks:()=>WH_TICKS, H:()=>WH_SCALE[WH_SCALE.length-1][1],
  },
  religion: {
    title:'🙏 세계종교', backTitle:'세계종교',
    hint:'우리나라와 세계의 종교가 <b>언제 생기고 어떻게 퍼졌는지</b> 같은 시간축 위에서 볼 수 있어요.',
    blkHint:'👉 블록을 누르면 <b>주요 사건</b>과 <b>믿는 나라</b>가 나와요. 가로로 같은 줄이면 같은 시대예요.',
    secRoute:'rel', stRoute:'relst', slot:'rel-', defW:140,
    sections:()=>REL_SECTIONS, items:()=>REL_ITEMS, index:()=>REL_STATE_INDEX,
    y:y=>relY(y), ticks:()=>REL_TICKS, H:()=>REL_SCALE[REL_SCALE.length-1][1],
  },
};

function renderTLIndex(dsk){
  const D=TL_DS[dsk]; KIND=dsk;
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 홈</button><div class="bar-title">${D.title}</div></div>
    <div class="geo-detail">
      <div class="kh-sub">${D.hint}</div>
      <div class="geo-grid">${D.sections().map(s=>{
        const ready = s.countries.length>0;
        return `<button class="geo-tile${ready?'':' wh-soon'}" data-tlsec="${s.id}"${ready?'':' disabled'}>
          <span class="tile-emo">${s.emoji}</span><b>${esc(s.name)}</b>
          <small>${ready?esc(s.sub):'준비 중'}</small></button>`;
      }).join('')}</div>
    </div>`;
  document.getElementById('home').onclick=()=>history.back();
  APP.querySelectorAll('.geo-tile[data-tlsec]:not([disabled])').forEach(b=>b.onclick=()=>nav(D.secRoute+'='+b.dataset.tlsec));
  window.scrollTo(0,0);
}
const renderWorldHist = ()=>renderTLIndex('worldhist');

// 비교 타임라인 — 세로축이 시간, 항목이 가로 열. 같은 높이면 같은 시대다.
function renderTLSection(dsk, sid){
  const D=TL_DS[dsk];
  const sec = D.sections().find(s=>s.id===sid);
  if(!sec || !sec.countries.length){ renderTLIndex(dsk); return; }
  KIND=dsk;
  const ITEMS=D.items(), H=D.H(), NOW=2026;

  const ticks = D.ticks().map(([y,lab])=>
    `<div class="wh-tick" style="top:${D.y(y)}px"><span>${esc(lab)}</span></div>`).join('');

  const colW = sec.colW || D.defW;   // 항목이 많은 섹션(유럽 7개국)은 열을 좁힌다
  const cols = sec.countries.map(ck=>{
    const c = ITEMS[ck]; if(!c) return '';
    const blocks = c.states.map(st=>{
      const top = D.y(st.from);
      const end = (st.to==null) ? NOW : st.to;
      const real = D.y(end) - top;
      const h   = Math.max(real, 22);               // 너무 짧은 왕조도 글자가 보이게 최소 높이
      // 늘어난 블록은 다음 블록 위를 조금 침범한다. 짧을수록 위로 올려 라벨이 가려지지 않게 한다.
      const z   = real < 22 ? 3 : 1;
      // 2줄(이름+연도)이 안 들어가는 높이면 한 줄짜리 compact 모양으로 바꾼다.
      // 그냥 두면 두 번째 줄(연도)이 통째로 잘려 안 보인다.
      // 32px 기준: 2줄(이름+연도)에 약 29px 필요하므로 그 아래만 한 줄 모드로 내린다.
      const isShort = real < 32;
      // 한 줄 모드는 폭이 빠듯해서 물결표 양옆 공백까지 뺀다(1573 ~ 1603 → 1573~1603).
      const txt = (st.short || st.label).replace(isShort ? / ~ /g : /(?!)/g, '~');
      return `<button class="wh-blk${isShort?' short':''}" data-whst="${st.id}" style="top:${top}px;height:${h}px;z-index:${z};--c:${c.color}">
        <span class="wh-blk-emo">${st.emoji}</span>
        <span class="wh-blk-tt"><b>${esc(st.tlName || st.name)}</b>${st.tlTag && !isShort ? `<small class="wh-blk-tag">${esc(st.tlTag)}</small>` : ''}<small>${esc(txt)}</small></span>
      </button>`;
    }).join('');
    return `<div class="wh-col" style="flex-basis:${colW}px">
      <div class="wh-col-head"><span>${c.emoji}</span><b>${esc(c.name)}</b></div>
      <div class="wh-col-body" style="height:${H}px">${blocks}</div>
    </div>`;
  }).join('');

  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ ${esc(D.backTitle)}</button><div class="bar-title">${sec.emoji} ${esc(sec.name)}</div></div>
    <div class="wh-wrap">
      <div class="kh-sub">${D.blkHint}
        <span class="tl-rotate-tip">📱 폰을 <b>가로로 돌리면</b> 더 많은 칸이 한눈에 보여요.</span></div>
      <div class="wh-scroll">
        <div class="wh-axis-col">
          <div class="wh-corner"></div>
          <div class="wh-axis" style="height:${H}px">${ticks}</div>
        </div>
        <div class="wh-cols">${cols}</div>
      </div>
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  APP.querySelectorAll('.wh-blk').forEach(b=>b.onclick=()=>nav(D.stRoute+'='+b.dataset.whst));
  document.body.classList.add('tl-wide');   // 가로보기에서 폭 제한을 푼다(세로는 그대로)
  window.scrollTo(0,0);
}
const renderWorldSection = sid=>renderTLSection('worldhist', sid);

// 상세 — 주요 사건. 그림은 R2 업로드 슬롯(편집 모드에서 채움).
function renderTLState(dsk, stid){
  const D=TL_DS[dsk];
  const hit = D.index()[stid];
  if(!hit){ renderTLIndex(dsk); return; }
  KIND=dsk;
  const c = D.items()[hit.ck], st = hit.s;
  const sec = D.sections().find(s=>s.countries.indexOf(hit.ck)>=0);
  const slot = D.slot+st.id.replace(/[^A-Za-z0-9_-]/g,'');
  const where = st.where || c.where;   // 믿는 나라 — 블록에 없으면 종교 전체 값을 쓴다

  APP.innerHTML=`
    <div class="bar">
      <button class="bar-btn" id="back">‹ ${esc(sec?sec.name:D.backTitle)}</button>
      <div class="bar-title">${st.emoji} ${esc(st.name)}</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="그림 편집">${EDIT?'✎ 편집중':'✎ 편집'}</button>
    </div>
    <div class="geo-detail">
      <div class="wh-head">
        <span class="wh-head-flag">${c.emoji}</span>
        <div><b>${esc(c.name)}</b><small>${esc(st.label)}</small></div>
      </div>
      ${c.note?`<div class="wh-note" style="margin:0 0 10px">🗺️ ${esc(c.note)}</div>`:''}
      <div class="wh-pic" data-upslot="${slot}">
        <img src="${imgURL(slot,'')}" alt="" loading="lazy"
             onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
             ${IMG_SET.has(slot)?'':'style="display:none"'}>
        <span class="wh-pic-ph" ${IMG_SET.has(slot)?'style="display:none"':''}>${st.emoji}<small>그림 준비중</small></span>
      </div>
      <div class="wh-sum">${esc(st.summary)}</div>
      ${where?`<div class="wh-where"><span>🌐 믿는 나라</span><b>${esc(where)}</b></div>`:''}
      ${st.note?`<div class="wh-note">💡 ${esc(st.note)}</div>`:''}
      <h3 class="wh-h3">주요 사건</h3>
      <ol class="wh-events">${st.events.map(([y,t])=>`
        <li>${y?`<span class="wh-ev-y">${esc(y)}</span>`:'<span class="wh-ev-y dim">·</span>'}<span class="wh-ev-t">${esc(t)}</span></li>`).join('')}</ol>
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  const eb=document.getElementById('editBtn'); if(eb) eb.onclick=toggleEdit;
  decorateUploads(APP);
  window.scrollTo(0,0);
}
const renderWorldState = stid=>renderTLState('worldhist', stid);

// 앞으로 이동: 히스토리에 새 항목을 쌓고 해당 화면 렌더(뒤로가기로 이전 단계 복귀)
// ── 세계의 술 (분류 사전 liquor-tax.js · 데이터 liquor.js) ──
// 필터: 같은 항목 안에서는 하나라도 맞으면(OR), 항목끼리는 모두 맞아야(AND). 상세에서 돌아와도 유지되게 sessionStorage 에 둔다.
const LQ_FKEYS = ['region','kinds','methods','materials','styles','aging','flavors','uses'];
function lqEmptyFilter(){ const f={q:'',abvMin:'',abvMax:''}; LQ_FKEYS.forEach(k=>f[k]=[]); return f; }
let LQF = (()=>{ try{ const s=JSON.parse(sessionStorage.getItem('ca-lq-filter')); if(s) return Object.assign(lqEmptyFilter(), s); }catch(_){} return lqEmptyFilter(); })();
let LQ_PANEL = false;
function lqSave(){ try{ sessionStorage.setItem('ca-lq-filter', JSON.stringify(LQF)); }catch(_){} }
const lqStyleGroup = id => LQ_STYLES.find(g=>g.id===id);
const lqMatGroup = id => LQ_MATERIALS.find(g=>g.id===id);
function lqLabel(key, v){
  switch(key){
    case 'region': { const r=LQ_REGIONS.find(x=>x.id===v); if(r) return r.name; const c=LQ_COUNTRY[v]; return c?`${c.flag} ${c.name}`:v; }
    case 'kinds': return LQ_KINDS[v]||v;
    case 'methods': return LQ_METHODS[v]||v;
    case 'materials': { const g=lqMatGroup(v); if(g) return g.name+'(전체)'; return (LQ_MATERIAL[v]||{}).name||v; }
    case 'styles': { const g=lqStyleGroup(v); if(g) return g.emoji+' '+g.name+'(전체)'; return LQ_STYLE_NAMES[v]||v; }
    case 'aging': return LQ_AGING[v]||v;
    case 'flavors': return LQ_FLAVORS[v]||v;
    case 'uses': return LQ_USES[v]||v;
  }
  return v;
}
// 세부 종류 — parent 로 이어진 별도 카드(B)와 detail.subtypes 의 글 목록(A)을 한 목록으로 보여 준다
const lqParent = d => d.parent ? LIQUORS.find(x=>x.id===d.parent) : null;
const lqChildren = id => LIQUORS.filter(x=>x.parent===id);
const lqSubHeads = d => [...((d.detail||{}).subtypes||[]).map(t=>t.split(' — ')[0]), ...((d.detail||{}).subNative||[])];   // 원어로도 찾을 수 있게
function lqMatch(d, f){
  const has = (arr, v) => (arr||[]).includes(v);
  const ok = {
    region: v => { if(LQ_REGIONS.some(r=>r.id===v)) return (d.origin.countries||[]).some(c=>LQ_CONTINENT_OF[c]===v); return has(d.origin.countries, v); },
    kinds: v => d.kind===v,
    methods: v => has(d.methods, v),
    materials: v => { const g=lqMatGroup(v); return g ? (d.materials||[]).some(m=>LQ_MATERIAL[m] && LQ_MATERIAL[m].group===v) : has(d.materials, v); },
    styles: v => { const g=lqStyleGroup(v); return g ? (d.styles||[]).some(s=>g.items.includes(s)) : has(d.styles, v); },
    aging: v => has(d.aging && d.aging.methods, v),
    flavors: v => has(d.flavors, v),
    uses: v => has(d.uses, v),
  };
  for(const k of LQ_FKEYS){ if(f[k].length && !f[k].some(v=>ok[k](v))) return false; }   // 항목끼리 AND, 항목 안 OR
  // 도수: 확인된 범위가 조건 안에 '다' 들어올 때만 보여 준다. 법정 최소만 아는 술(와인 8.5% 이상 등)은
  // 위쪽을 모르므로 '○% 이하' 조건에서 빠진다 — 모르는 값을 짐작해 넣지 않기 위해서다.
  if(f.abvMin!=='' || f.abvMax!==''){
    if(!d.abv) return false;
    if(f.abvMin!=='' && !(d.abv.min!=null && d.abv.min >= +f.abvMin)) return false;
    if(f.abvMax!=='' && !(d.abv.max!=null && d.abv.max <= +f.abvMax)) return false;
  }
  const q=f.q.trim().toLowerCase();
  if(q){
    // 설명 문장은 검색하지 않는다 — '쌀' 로 찾을 때 '쌉쌀하다' 가 걸리는 식의 오검색을 막는다. 세부 유형은 이름 부분만 본다
    const hay=[d.name,d.local,d.en,...(d.styles||[]).map(s=>LQ_STYLE_NAMES[s]),...(d.origin.countries||[]).map(c=>(LQ_COUNTRY[c]||{}).name),...(d.materials||[]).map(m=>(LQ_MATERIAL[m]||{}).name),...lqSubHeads(d)].join(' ').toLowerCase();
    if(!hay.includes(q)) return false;
  }
  return true;
}
function lqAbvText(d){
  if(!d.abv) return d.kind==='cocktail' ? '재료·분량에 따라 다름' : '정보 확인 필요';
  const a=d.abv, n=x=>(+x).toString();
  const v = a.min!=null && a.max!=null ? (a.min===a.max?`${n(a.min)}%`:`${n(a.min)}~${n(a.max)}%`) : a.min!=null ? `${n(a.min)}% 이상` : `${n(a.max)}% ${a.maxText||'이하'}`;
  return v + ({law:' (법정 기준)',style:' (스타일 범위)',product:' (제품 표기)',typical:' (공식 자료의 일반값)',measured:' (연구 측정값)'}[a.basis]||'');
}
const lqCountries = d => (d.origin.countries||[]).length ? d.origin.countries.map(c=>{ const x=LQ_COUNTRY[c]; return x?`${x.flag} ${x.name}`:c; }).join(' · ') : (d.origin.note||'정보 확인 필요');
const lqSlot = d => 'lq-'+d.id.replace(/[^A-Za-z0-9_-]/g,'');
function lqPic(d, cls){
  const slot=lqSlot(d), up=IMG_SET.has(slot);
  return `<div class="${cls}" data-upslot="${slot}">
    <img src="${imgURL(slot,'')}" alt="" loading="lazy" ${up?'':'style="display:none"'} onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
    <span class="lq-ph" ${up?'style="display:none"':''}>${d.emoji||'🍶'}</span></div>`;
}

// ── 세부 유형 병 그림 — 원어 이름을 라벨에 적은 일러스트(사진이 올라오면 사진이 우선) ──
const LQ_VESSEL = {
  bin:['sake','shochu','awamori','baijiu'],
  wine:['wine','port','sherry','madeira','vdn','mead'],
  spark:['champagne','prosecco'],
  beer:['beer'],
};
const lqVessel = id => Object.keys(LQ_VESSEL).find(k=>LQ_VESSEL[k].includes(id)) || 'spirit';
// 이름에 색이 드러나는 종류만 색을 바꾸고(레드·로제·토니·그린…), 나머지는 술 갈래의 대표색
const LQ_TINT_BY_NAME = [[/레드|루비/,'#7a1426'],[/로제/,'#e48aa0'],[/화이트/,'#ead98f'],[/토니/,'#a8642a'],[/그린/,'#5fa83a'],[/옐로/,'#e0bf3a'],
  [/블랑코|블랑슈/,'#dfe9f2'],[/레포사도/,'#d9a441'],[/아녜호|XO|VSOP|오르 다주|엔벨례시다|스트레이트/,'#a85f1c']];
const LQ_TINT_BY_CARD = { sake:'#e9eef4', shochu:'#e9eef4', awamori:'#e9eef4', baijiu:'#e9eef4', gin:'#e9eef4', ouzo:'#e9eef4', pisco:'#e9eef4',
  fruit_spirit:'#e9eef4', mezcal:'#e9eef4', cachaca:'#e9eef4', feni:'#e9eef4', tequila:'#e9eef4', chartreuse:'#5fa83a',
  champagne:'#ecd98c', prosecco:'#ecd98c', mead:'#e2b44a', sherry:'#c99a4a', madeira:'#9a5a26', port:'#6e1a2a', vdn:'#b0602a', wine:'#7a1426', beer:'#d29a3a' };
function lqTint(cardId, head){
  for(const [re,c] of LQ_TINT_BY_NAME) if(re.test(head)) return c;
  return LQ_TINT_BY_CARD[cardId] || '#b4732a';
}
function lqBottle(cardId, native, ko){
  const v=lqVessel(cardId), tint=lqTint(cardId, ko);
  const body = {
    bin:   'M42 8h16v10c0 6 12 14 12 30v100a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V48c0-16 12-24 12-30z',
    wine:  'M44 6h12v40c0 8 14 14 14 30v74a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V76c0-16 14-22 14-30z',
    spark: 'M44 6h12v40c0 8 15 14 15 30v74a6 6 0 0 1-6 6H35a6 6 0 0 1-6-6V76c0-16 15-22 15-30z',
    spirit:'M42 14h16v22h12a4 4 0 0 1 4 4v110a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V40a4 4 0 0 1 4-4h12z',
    beer:  'M44 10h12v34c0 8 10 12 10 26v80a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6V70c0-14 10-18 10-26z',
  }[v];
  const top = v==='spark' ? '<rect x="42" y="2" width="16" height="30" rx="3" fill="#d4af37"/>'
    : v==='beer' ? '<rect x="42" y="6" width="16" height="7" rx="2" fill="#c0c7d4"/>'
    : v==='spirit' ? '<rect x="44" y="4" width="12" height="12" rx="2" fill="#8a5a33"/>'
    : '<rect x="42" y="3" width="16" height="8" rx="2" fill="#c0c7d4"/>';
  // 한자·가나는 일본·중국 병처럼 세로 라벨, 그 밖에는 가로 라벨(' · ' 기준 두 줄)
  const label=String(native||ko);
  const cjk=/[\u3040-\u30ff\u3400-\u9fff]/.test(label) && !label.includes(' · ');
  let lab;
  if(cjk){
    const ch=[...label.replace(/[（(].*$/,'')], fs=Math.min(13, Math.floor(62/ch.length));
    const h=ch.length*(fs+1)+10, y0=Math.max(64, 112-h/2);
    lab=`<rect x="${50-fs/2-6}" y="${y0}" width="${fs+12}" height="${h}" rx="3" fill="#fbf7ec" stroke="#b9a77a" stroke-width=".8"/>`
      + ch.map((c,i)=>`<text x="50" y="${y0+6+fs*0.88+i*(fs+1)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#1b2235">${esc(c)}</text>`).join('');
  } else {
    const parts=label.split(' · ');
    const lines = parts.length>1 ? [parts[0], parts.slice(1).join(' · ')] : [parts[0]];
    const longest=Math.max(...lines.map(t=>[...t].length));
    const w = v==='beer'?34:44, fs=Math.max(6, Math.min(14, Math.floor(w*1.75/Math.max(1,longest))));
    const h = lines.length*(fs+2)+8, y0=112-h/2;
    lab=`<rect x="${50-w/2-2}" y="${y0}" width="${w+4}" height="${h}" rx="3" fill="#fbf7ec" stroke="#b9a77a" stroke-width=".8"/>`
      + lines.map((t,i)=>`<text x="50" y="${y0+4+fs*0.9+i*(fs+2)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#1b2235" textLength="${[...t].length*fs*0.6>w?w:''}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text>`).join('').replace(/ textLength=""/g,'');
  }
  return `<svg class="lq-bottle" viewBox="0 0 100 160" role="img" aria-label="${esc(ko)} ${esc(native)}">
    <path d="${body}" fill="${tint}" fill-opacity=".85" stroke="#cdd6ea" stroke-opacity=".7" stroke-width="1.5"/>
    <path d="${body}" fill="url(#lqShine)" opacity=".35"/>
    ${top}
    ${lab}
    <defs><linearGradient id="lqShine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".25" stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  </svg>`;
}
// 세부 유형 한 칸 — 사진 슬롯은 이름(한글 머리말)으로 고정 id 를 만든다(순서가 바뀌어도 유지)
function lqHash(s){ let h=5381; for(const ch of String(s)) h=((h*33)^ch.codePointAt(0))>>>0; return h.toString(36); }
function lqSubTile(d, text, native){
  const [head, ...rest] = String(text).split(' — ');
  const desc = rest.join(' — ');
  const slot = (lqSlot(d)+'-s'+lqHash(head)).slice(0,64), up=IMG_SET.has(slot);
  return `<div class="lq-stile">
    <div class="lq-subpic" data-upslot="${slot}">
      ${up?`<img src="${imgURL(slot,'')}" alt="" loading="lazy">`:lqBottle(d.id, native, head)}
    </div>
    <div class="lq-subtxt">
      ${native?`<div class="lq-native">${esc(native)}</div>`:''}
      <div class="lq-subko">${esc(head)}</div>
      ${desc?`<small>${esc(desc)}</small>`:''}
    </div></div>`;
}

// 목록 카드(앞면) — 전체 목록과 기준별 목록이 같이 쓴다
function lqCard(d){
  return `<button class="lq-card" data-id="${d.id}">
      ${lqPic(d,'lq-pic')}
      <div class="lq-cbody">
        <div class="lq-ctop"><b>${esc(d.name)}</b>${d.kind!=='type'?`<span class="lq-kind">${esc(LQ_KINDS[d.kind])}</span>`:''}</div>
        <small class="lq-local">${esc(d.local)}</small>
        ${lqParent(d)?`<div class="lq-meta lq-par">↳ ${esc(lqParent(d).name)}의 한 종류</div>`:''}
        <div class="lq-meta">${esc(lqCountries(d))}</div>
        <div class="lq-tags">${(d.styles||[]).slice(0,3).map(s=>`<span>${esc(LQ_STYLE_NAMES[s])}</span>`).join('')}</div>
        <div class="lq-meta">🌾 ${esc((d.materials||[]).map(m=>(LQ_MATERIAL[m]||{}).name).join(', ')||'정보 확인 필요')} · 🌡️ ${esc(lqAbvText(d))}</div>
        <p class="lq-sum">${esc(d.summary)}</p>
      </div></button>`;
}
// 기준별 보기용 작은 카드 — 한 화면에 많이 보이도록 이름·나라·도수만(자세한 건 누르면 상세)
function lqMini(d){
  const c=(d.origin.countries||[]).map(x=>LQ_COUNTRY[x]).filter(Boolean);
  const where = c.length ? c.map(x=>`${x.flag} ${x.name}`).join(' · ') : (d.origin.note||'');
  return `<button class="lq-card lq-mini" data-id="${d.id}">
      ${lqPic(d,'lq-pic')}
      <div class="lq-cbody"><b>${esc(d.name)}</b>${d.kind!=='type'?`<span class="lq-kind">${esc(LQ_KINDS[d.kind])}</span>`:''}
        <small class="lq-meta">${esc(where)}</small>
        <small class="lq-meta">🌡️ ${esc(d.abv?lqAbvText(d).replace(/ \(.*\)$/,''):(d.kind==='cocktail'?'레시피별':'미확인'))}</small></div></button>`;
}
function lqBindCards(){ APP.querySelectorAll('.lq-card').forEach(b=>b.onclick=e=>{ if(e.target.closest('.up-ov')) return; nav('liqd='+b.dataset.id); }); }

// ── 기준별 보기 — 원본 데이터는 그대로, 고른 기준으로 카드를 다시 모아 보여 준다(여러 묶음에 같은 술이 나올 수 있음) ──
const LQ_AXES = [
  { id:'styles',    name:'주종',      emoji:'🍶', desc:'와인·맥주·증류주·전통주…' },
  { id:'methods',   name:'제조 방식', emoji:'🧪', desc:'발효주·증류주·강화주·리큐르…' },
  { id:'materials', name:'원료',      emoji:'🌾', desc:'곡물·과일·당질·식물·유제품' },
  { id:'region',    name:'나라',      emoji:'🌍', desc:'대륙 → 나라' },
  { id:'aging',     name:'숙성 방식', emoji:'🛢️', desc:'오크통·솔레라·가열 숙성…' },
  { id:'flavors',   name:'향미',      emoji:'👃', desc:'과일·꽃·허브·오크·쓴맛…' },
  { id:'era',       name:'시대',      emoji:'⏳', desc:'처음 기록된 때 — 연도순' },
  { id:'all',       name:'전체',      emoji:'📚', desc:'모든 술·세부 유형 — 가나다순' },
];
// 전체(가나다순) — 술 카드와 카드 안 세부 유형을 한 줄씩. 사진 슬롯·상세 화면은 원래 카드와 같은 것을 쓴다(연계)
const LQ_CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const LQ_CHO_BASE = {ㄲ:'ㄱ',ㄸ:'ㄷ',ㅃ:'ㅂ',ㅆ:'ㅅ',ㅉ:'ㅈ'};
function lqCho(name){ const c=String(name).trim().codePointAt(0)||0;
  if(c<0xAC00||c>0xD7A3) return '기타'; const ch=LQ_CHO[Math.floor((c-0xAC00)/588)]; return LQ_CHO_BASE[ch]||ch; }
function lqAllItems(){
  const out=[];
  LIQUORS.forEach(d=>{
    out.push({ key:d.id, name:d.name, d });
    const x=d.detail||{};
    (x.subtypes||[]).forEach((t,i)=>{ const [head,...rest]=String(t).split(' — ');
      out.push({ key:d.id+'|'+i, name:head, d, sub:{ text:t, head, desc:rest.join(' — '), native:(x.subNative||[])[i]||'' } }); });
  });
  return out.sort((a,b)=>a.name.localeCompare(b.name,'ko'));
}
function lqARow(it){
  const d=it.d;
  if(!it.sub){
    const par=lqParent(d);
    return `<button class="lq-card lq-arow" data-id="${d.id}">
      ${lqPic(d,'lq-pic lq-apic')}
      <div class="lq-cbody">
        <div class="lq-ctop"><b>${esc(d.name)}</b>${d.kind!=='type'?`<span class="lq-kind">${esc(LQ_KINDS[d.kind])}</span>`:''}</div>
        <small class="lq-local">${esc(d.local)}</small>
        <div class="lq-meta">${esc(lqCountries(d))}${par?` · ↳ ${esc(par.name)}의 한 종류`:''}</div>
        <p class="lq-sum">${esc(d.summary)}</p>
      </div></button>`;
  }
  const s=it.sub, slot=(lqSlot(d)+'-s'+lqHash(s.head)).slice(0,64), up=IMG_SET.has(slot);
  return `<button class="lq-card lq-arow" data-id="${d.id}">
    <div class="lq-pic lq-apic lq-asub" data-upslot="${slot}">${up?`<img src="${imgURL(slot,'')}" alt="" loading="lazy">`:lqBottle(d.id, s.native, s.head)}</div>
    <div class="lq-cbody">
      <div class="lq-ctop"><b>${esc(s.head)}</b><span class="lq-kind lq-subk">세부 유형</span></div>
      ${s.native?`<small class="lq-local">${esc(s.native)}</small>`:''}
      <div class="lq-meta lq-par">↳ ${esc(d.emoji||'')} ${esc(d.name)}의 세부 유형</div>
      ${s.desc?`<p class="lq-sum">${esc(s.desc)}</p>`:''}
    </div></button>`;
}
// 시대 — era.period 가 있으면 그대로, 없으면 연도로 구간을 정한다
const lqEra = d => !d.era ? null : (d.era.period || (LQ_ERAS.find(e=>d.era.year<=e.to)||{}).id);
const lqEraText = d => !d.era ? '' : `${d.era.year!=null?d.era.year+'년':(LQ_ERAS.find(e=>e.id===d.era.period)||{}).name}${d.era.note?' — '+d.era.note:''}`;
// 기준 → [{key,title,subs:[{title,items}]}]. 해당 정보가 없는 술은 맨 끝 '정보 확인 필요' 묶음으로.
function lqGroups(axis){
  const L=LIQUORS, groups=[];
  const byOrder=(items, order)=>items.slice().sort((a,b)=>order(a)-order(b));
  if(axis==='all'){
    const m=new Map(); lqAllItems().forEach(it=>{ const c=lqCho(it.name); if(!m.has(c)) m.set(c,[]); m.get(c).push(it); });
    return [...m.keys()].sort((a,b)=>a==='기타'?1:b==='기타'?-1:LQ_CHO.indexOf(a)-LQ_CHO.indexOf(b))
      .map(c=>({ key:c, title:c, all:true, subs:[{ items:m.get(c) }] }));
  }
  if(axis==='styles'){
    LQ_STYLES.forEach(g=>{ const its=L.filter(d=>(d.styles||[]).some(s=>g.items.includes(s)));
      const ord=d=>Math.min(...d.styles.map(s=>{ const i=g.items.indexOf(s); return i<0?99:i; }));
      if(its.length) groups.push({ key:g.id, title:`${g.emoji} ${g.name}`, subs:[{ items:byOrder(its,ord) }] }); });
  } else if(axis==='methods'){
    Object.entries(LQ_METHODS).forEach(([k,n])=>{ const its=L.filter(d=>(d.methods||[]).includes(k)); if(its.length) groups.push({ key:k, title:n, subs:[{ items:its }] }); });
  } else if(axis==='materials'){
    LQ_MATERIALS.forEach(g=>{ const keys=Object.keys(g.items); const its=L.filter(d=>(d.materials||[]).some(m=>keys.includes(m)));
      const ord=d=>Math.min(...d.materials.map(m=>{ const i=keys.indexOf(m); return i<0?99:i; }));
      if(its.length) groups.push({ key:g.id, title:g.name, subs:[{ items:byOrder(its,ord) }] }); });
  } else if(axis==='region'){
    LQ_REGIONS.forEach(r=>{ const subs=r.countries.map(([c,n,f])=>({ title:`${f} ${n}`, items:L.filter(d=>(d.origin.countries||[]).includes(c)) })).filter(x=>x.items.length);
      if(subs.length) groups.push({ key:r.id, title:r.name, subs }); });
    const none=L.filter(d=>!(d.origin.countries||[]).length);
    if(none.length) groups.push({ key:'none', title:'여러 나라 · 지역 미정', subs:[{ items:none }] });
    return groups;
  } else if(axis==='era'){
    // 같은 구간 안에서는 연도순(연도를 모르면 구간 맨 앞)
    LQ_ERAS.forEach(e=>{ const its=L.filter(d=>lqEra(d)===e.id).sort((a,b)=>(a.era.year??-1)-(b.era.year??-1));
      if(its.length) groups.push({ key:e.id, title:`${e.emoji} ${e.name}`, subs:[{ items:its }] }); });
  } else {
    const dict = axis==='aging' ? LQ_AGING : LQ_FLAVORS;
    const get = d => axis==='aging' ? ((d.aging&&d.aging.methods)||[]) : (d.flavors||[]);
    Object.entries(dict).forEach(([k,n])=>{ const its=L.filter(d=>get(d).includes(k)); if(its.length) groups.push({ key:k, title:n, subs:[{ items:its }] }); });
  }
  const has = { styles:d=>(d.styles||[]).length, methods:d=>(d.methods||[]).length, materials:d=>(d.materials||[]).length,
    aging:d=>((d.aging&&d.aging.methods)||[]).length, flavors:d=>(d.flavors||[]).length, era:d=>!!lqEra(d) }[axis];
  const none=L.filter(d=>!has(d));
  if(none.length) groups.push({ key:'none', title:'정보 확인 필요', subs:[{ items:none }], dim:true });
  return groups;
}

function renderLiqHome(){
  KIND='liq';
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 홈</button><div class="bar-title">🍷 세계의 술</div><div class="bar-count">${LIQUORS.length}종</div></div>
    <div class="lq-wrap">
      <div class="lq-search"><input id="lqQ" type="search" placeholder="이름·나라·원료·세부 유형으로 찾기 (예: 쌀, 프랑스, 준마이)"></div>
      <h3 class="lq-h">무엇으로 묶어 볼까요?</h3>
      <div class="lq-axes">${LQ_AXES.map(a=>{ const g=a.id==='all'?lqAllItems().length+'개':lqGroups(a.id).filter(x=>!x.dim).length+'개 묶음';
        return `<button class="lq-axis" data-ax="${a.id}"><span class="lq-axis-emo">${a.emoji}</span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small><span class="lq-axis-n">${g}</span></button>`; }).join('')}</div>
      <button class="lq-all" id="lqAll">📋 전체 목록 · 자세히 찾기 <small>여러 조건을 함께 골라 찾기</small></button>
      <p class="lq-note lq-foot">같은 술이 여러 묶음에 나올 수 있어요(예: 포트는 '발효주'와 '강화주'). 카드는 모두 같은 원본을 가리켜요.</p>
    </div>`;
  document.getElementById('home').onclick=()=>history.back();
  APP.querySelectorAll('.lq-axis').forEach(b=>b.onclick=()=>nav('liqx='+b.dataset.ax));
  document.getElementById('lqAll').onclick=()=>nav('liqall');
  const qi=document.getElementById('lqQ');
  // 검색은 전체 목록에서 보여 준다
  qi.onkeydown=e=>{ if(e.key==='Enter' && qi.value.trim()){ LQF=lqEmptyFilter(); LQF.q=qi.value.trim(); lqSave(); nav('liqall'); } };
  qi.onchange=()=>{ if(qi.value.trim()){ LQF=lqEmptyFilter(); LQF.q=qi.value.trim(); lqSave(); nav('liqall'); } };
}

function renderLiqAxis(axis){
  const ax=LQ_AXES.find(a=>a.id===axis); if(!ax){ renderLiqHome(); return; }
  KIND='liq';
  const groups=lqGroups(axis);
  const sec=(g,i)=>{ if(g.all) return `<section class="lq-sec" id="lqs-${i}">
      <h3 class="lq-sech">${esc(g.title)} <span>${g.subs[0].items.length}개</span></h3>
      <div class="lq-alist">${g.subs[0].items.map(lqARow).join('')}</div></section>`;
    const n=new Set(g.subs.flatMap(x=>x.items.map(d=>d.id))).size;
    return `<section class="lq-sec${g.dim?' dim':''}" id="lqs-${i}">
      <h3 class="lq-sech">${esc(g.title)} <span>${n}종</span></h3>
      ${g.subs.map(sb=>`${sb.title?`<h4 class="lq-subh">${esc(sb.title)} <span>${sb.items.length}</span></h4>`:''}
        <div class="lq-mgrid">${sb.items.map(lqMini).join('')}</div>`).join('')}
    </section>`; };
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ 세계의 술</button><div class="bar-title">${ax.emoji} ${esc(ax.name)}${axis==='all'?' (가나다순)':'별'}</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="사진 편집">${EDIT?'✎ 편집중':'✎'}</button></div>
    <div class="lq-wrap">
      <div class="lq-jump">${groups.map((g,i)=>`<button class="lq-chip${g.dim?' ro':''}" data-jump="${i}">${esc(g.title)}</button>`).join('')}</div>
      ${groups.map(sec).join('')}
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  const eb=document.getElementById('editBtn'); if(eb) eb.onclick=toggleEdit;
  APP.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{ const t=document.getElementById('lqs-'+b.dataset.jump); if(t) t.scrollIntoView({behavior:'smooth',block:'start'}); });
  lqBindCards(); decorateUploads(APP);
  window.scrollTo(0,0);
}

function renderLiqIndex(){
  KIND='liq';
  const total=LIQUORS.length, hits=LIQUORS.filter(d=>lqMatch(d,LQF));
  const nf = LQ_FKEYS.reduce((t,k)=>t+LQF[k].length,0) + (LQF.abvMin!==''||LQF.abvMax!==''?1:0);
  const chip = (key,v,label) => `<button class="lq-chip${LQF[key].includes(v)?' on':''}" data-fk="${key}" data-fv="${esc(v)}">${esc(label||lqLabel(key,v))}</button>`;
  const grp = (title, body) => `<div class="lq-fgrp"><h4>${title}</h4><div class="lq-chips">${body}</div></div>`;
  // 지역: 대륙을 고르면 그 대륙의 나라가 펼쳐진다
  const regionBody = LQ_REGIONS.map(r=>chip('region',r.id)).join('') +
    LQ_REGIONS.filter(r=>LQF.region.includes(r.id) || r.countries.some(c=>LQF.region.includes(c[0]))).map(r=>
      `<div class="lq-sub">${r.countries.map(c=>chip('region',c[0])).join('')}</div>`).join('');
  const styleBody = LQ_STYLES.map(g=>chip('styles',g.id)).join('') +
    LQ_STYLES.filter(g=>LQF.styles.includes(g.id) || g.items.some(s=>LQF.styles.includes(s))).map(g=>
      `<div class="lq-sub">${g.items.map(s=>chip('styles',s)).join('')}</div>`).join('');
  const matBody = LQ_MATERIALS.map(g=>chip('materials',g.id)).join('') +
    LQ_MATERIALS.filter(g=>LQF.materials.includes(g.id) || Object.keys(g.items).some(m=>LQF.materials.includes(m))).map(g=>
      `<div class="lq-sub">${Object.keys(g.items).map(m=>chip('materials',m)).join('')}</div>`).join('');
  const panel = `<div class="lq-panel">
    ${grp('🌍 국가·지역', regionBody)}
    ${grp('🧪 제조 방식', Object.keys(LQ_METHODS).map(k=>chip('methods',k)).join(''))}
    ${grp('🌾 원료', matBody)}
    ${grp('🍶 주종', styleBody)}
    ${grp('🛢️ 숙성 방식', Object.keys(LQ_AGING).map(k=>chip('aging',k)).join(''))}
    ${grp('👃 향미', Object.keys(LQ_FLAVORS).map(k=>chip('flavors',k)).join(''))}
    ${grp('🍽️ 음용 목적', Object.keys(LQ_USES).map(k=>chip('uses',k)).join(''))}
    ${grp('📇 종류', Object.keys(LQ_KINDS).map(k=>chip('kinds',k)).join(''))}
    <div class="lq-fgrp"><h4>🌡️ 알코올 도수(%)</h4>
      <div class="lq-abv"><input id="lqMin" type="number" inputmode="decimal" min="0" max="100" placeholder="최소" value="${esc(LQF.abvMin)}"><span>~</span>
        <input id="lqMax" type="number" inputmode="decimal" min="0" max="100" placeholder="최대" value="${esc(LQF.abvMax)}"></div>
      <div class="lq-chips">${[['','10','10% 이하'],['10','20','10~20%'],['20','40','20~40%'],['40','','40% 이상']].map(([a,b,l])=>
        `<button class="lq-chip${LQF.abvMin===a&&LQF.abvMax===b?' on':''}" data-abv="${a}|${b}">${l}</button>`).join('')}</div>
      <p class="lq-note">확인된 도수 범위가 조건 안에 다 들어오는 술만 보여요. 예: 와인은 '8.5% 이상'만 확인되어 '10% 이하'에는 나오지 않아요.</p></div>
    <p class="lq-note">같은 항목 안에서는 <b>하나라도</b> 맞으면, 서로 다른 항목끼리는 <b>모두</b> 맞아야 보여요.</p>
    <button class="bar-btn on lq-done" id="lqDone">결과 ${hits.length}종 보기</button>
  </div>`;
  const active = [].concat(...LQ_FKEYS.map(k=>LQF[k].map(v=>`<button class="lq-chip on sm" data-fk="${k}" data-fv="${esc(v)}">${esc(lqLabel(k,v))} ×</button>`)))
    .concat(LQF.abvMin!==''||LQF.abvMax!==''?[`<button class="lq-chip on sm" data-abv="|">도수 ${esc(LQF.abvMin||'0')}~${esc(LQF.abvMax||'100')}% ×</button>`]:[]).join('');
  const card = lqCard;
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 세계의 술</button><div class="bar-title">📋 전체 목록</div><div class="bar-count">${hits.length}/${total}</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="사진 편집">${EDIT?'✎ 편집중':'✎'}</button></div>
    <div class="lq-wrap">
      <div class="lq-search"><input id="lqQ" type="search" placeholder="이름·나라·원료·세부 유형으로 찾기 (예: 쌀, 프랑스, 준마이)" value="${esc(LQF.q)}">
        <button class="bar-btn ${LQ_PANEL?'on':''}" id="lqToggle">필터${nf?` ${nf}`:''}</button>${nf||LQF.q?'<button class="bar-btn" id="lqReset">초기화</button>':''}</div>
      ${LQ_PANEL?panel:''}
      ${active?`<div class="lq-chips lq-active">${active}</div>`:''}
      <div class="lq-grid">${hits.map(card).join('') || '<p class="lq-empty">조건에 맞는 술이 없어요. 필터를 줄여 보세요.</p>'}</div>
      <p class="lq-note lq-foot">술의 유형·제조 원리를 배우는 교육용 백과입니다. 각 카드의 출처에서 확인한 내용만 담았고, 확인하지 못한 칸은 '정보 확인 필요'로 표시해요.</p>
    </div>`;
  document.getElementById('home').onclick=()=>history.back();
  const eb=document.getElementById('editBtn'); if(eb) eb.onclick=toggleEdit;
  document.getElementById('lqToggle').onclick=()=>{ LQ_PANEL=!LQ_PANEL; renderLiqIndex(); };
  const dn=document.getElementById('lqDone'); if(dn) dn.onclick=()=>{ LQ_PANEL=false; renderLiqIndex(); window.scrollTo(0,0); };
  const rs=document.getElementById('lqReset'); if(rs) rs.onclick=()=>{ LQF=lqEmptyFilter(); lqSave(); renderLiqIndex(); };
  const qi=document.getElementById('lqQ');
  qi.oninput=()=>{ LQF.q=qi.value; lqSave(); clearTimeout(qi._t); qi._t=setTimeout(()=>{ const pos=qi.selectionStart; renderLiqIndex(); const n=document.getElementById('lqQ'); n.focus(); try{ n.setSelectionRange(pos,pos); }catch(_){} }, 250); };
  APP.querySelectorAll('[data-fk]').forEach(b=>b.onclick=()=>{ const k=b.dataset.fk, v=b.dataset.fv, a=LQF[k];
    const i=a.indexOf(v); if(i>=0) a.splice(i,1); else a.push(v); lqSave(); renderLiqIndex(); });
  APP.querySelectorAll('[data-abv]').forEach(b=>b.onclick=()=>{ const [a,c]=b.dataset.abv.split('|');
    if(LQF.abvMin===a && LQF.abvMax===c){ LQF.abvMin=''; LQF.abvMax=''; } else { LQF.abvMin=a; LQF.abvMax=c; } lqSave(); renderLiqIndex(); });
  const setAbv=()=>{ LQF.abvMin=document.getElementById('lqMin').value; LQF.abvMax=document.getElementById('lqMax').value; lqSave(); renderLiqIndex(); };
  const mn=document.getElementById('lqMin'), mx=document.getElementById('lqMax'); if(mn){ mn.onchange=setAbv; mx.onchange=setAbv; }
  lqBindCards();
  decorateUploads(APP);
}

function renderLiqDetail(id){
  const d=LIQUORS.find(x=>x.id===id); if(!d){ renderLiqIndex(); return; }
  KIND='liq';
  const x=d.detail||{}, miss=new Set(d.missing||[]);
  const NA='<span class="lq-na">정보 확인 필요</span>';
  // 상세의 분류 칩을 누르면 그 조건 하나로 목록을 보여 준다 — 한 술이 여러 분류에 걸려 있음을 바로 확인할 수 있게
  const tag=(key,v,label)=>`<button class="lq-chip" data-go="${key}" data-gv="${esc(v)}">${esc(label||lqLabel(key,v))}</button>`;
  const tags=(key,arr)=> (arr||[]).length ? `<div class="lq-chips">${arr.map(v=>tag(key,v)).join('')}</div>` : '';
  const sec=(n,title,body,core)=> body ? `<div class="c-sec"><h3>${n}. ${title}</h3>${body}</div>` : (core||miss.has(title)?`<div class="c-sec"><h3>${n}. ${title}</h3><p>${NA}</p></div>`:'');
  const p=t=>t?`<p>${esc(t)}</p>`:'';
  const a=d.aging||{};
  const props=d.props||{}, PROP={carbonation:'탄산',color:'색',turbidity:'탁도',filtration:'여과',sweetness:'당도',acidity:'산도'};
  const lg=d.legal||{};
  const par=lqParent(d), kids=lqChildren(d.id);
  const subTiles = (x.subtypes||[]).map((s,i)=>lqSubTile(d,s,(x.subNative||[])[i]||'')).join('');
  const kidList = kids.map(k=>`<li><button class="lq-sublink" data-id="${k.id}">${k.emoji||''} ${esc(k.name)} <span>카드 보기 ›</span></button> <small>${esc(k.local)} · ${esc(k.summary)}</small></li>`).join('');
  const subs = (subTiles?`<div class="lq-subgrid">${subTiles}</div><p class="lq-sm">병 그림은 이름(원어) 표기를 보여 주는 일러스트예요. ＋ 버튼으로 실제 사진을 넣을 수 있어요.</p>`:'')
    + (kidList?`<ul class="lq-ul">${kidList}</ul>`:'');
  const basis={general:'일반적으로 알려진 특성',style:'스타일 가이드 기준',product:'제품 설명 기준'}[d.flavorBasis]||'';
  const matText=(d.materials||[]).map(m=>{ const o=LQ_MATERIAL[m]; if(!o) return m; return `${o.name}(${(lqMatGroup(o.group)||{}).name})`; }).join(', ');
  const recipe = d.recipe ? `<div class="c-sec"><h3>🍸 레시피 <small>IBA 공식</small></h3>
      <table class="lq-recipe">${d.recipe.items.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
      ${(d.recipe.base||[]).length?`<p class="lq-sm">베이스 주종: ${d.recipe.base.map(b=>tag('styles',b,LQ_STYLE_NAMES[b])).join(' ')}</p>`:''}
      <p><b>만드는 법</b> ${esc(d.recipe.method)}</p></div>` : '';
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ 세계의 술</button><div class="bar-title">${d.emoji||''} ${esc(d.name)}</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="사진 편집">${EDIT?'✎ 편집중':'✎'}</button></div>
    <div class="geo-detail lq-detail">
      <div class="lq-dhead">${lqPic(d,'lq-dpic')}
        <div>${par?`<button class="lq-crumb" data-id="${par.id}">${esc(par.name)} ›</button>`:''}<h2>${esc(d.name)}</h2><div class="c-en">${esc(d.local)}${d.en&&d.en!==d.local?` · ${esc(d.en)}`:''}</div>
          <span class="lq-kind">${esc(LQ_KINDS[d.kind])}</span></div></div>
      <p class="wh-sum">${esc(d.summary)}</p>
      ${recipe}
      <div class="c-sec"><h3>1. 기본 정보</h3><dl class="info-grid">
        ${infoRow('대표 국가·지역', lqCountries(d)+(d.origin.note&&(d.origin.countries||[]).length?` (${d.origin.note})`:''))}
        ${infoRow('주종', (d.styles||[]).map(s=>LQ_STYLE_NAMES[s]).join(', '))}
        ${infoRow('주요 원료', matText||'정보 확인 필요')}
        ${infoRow('제조 방식', (d.methods||[]).map(m=>LQ_METHODS[m]).join(', '))}
        ${infoRow('알코올 도수', lqAbvText(d))}
        ${d.era?infoRow('처음 기록', lqEraText(d)):''}
        ${infoRow('종류', LQ_KINDS[d.kind])}
        ${Object.keys(props).map(k=>infoRow(PROP[k]||k, props[k])).join('')}
      </dl></div>
      ${sec(2,'제조 방식', tags('methods',d.methods)+p(x.making), true)}
      ${sec(3,'원료와 제조 공정', tags('materials',d.materials)+((d.tech||[]).length?`<div class="lq-chips">${d.tech.map(t=>`<span class="lq-chip ro">${esc(LQ_TECH_NAME[t])}</span>`).join('')}</div>`:'')+p(x.process), true)}
      ${sec(4,'역사와 문화', p(x.history))}
      ${sec(5,'지역적 특징', p(x.region))}
      ${sec(6,'향과 맛', ((d.flavors||[]).length?tags('flavors',d.flavors)+`<p class="lq-sm">근거: ${basis}</p>`:'')+p(x.taste), true)}
      ${sec(7,'대표적인 세부 유형', subs?subs+(kids.length?'<p class="lq-sm">‘카드 보기’가 붙은 종류는 만드는 방식이 달라 따로 카드가 있어요.</p>':''):(x.subNote?`<p class="lq-sm">ℹ️ ${esc(x.subNote)}</p>`:''))}
      ${sec(8,'대표 브랜드 및 제품 사례', (d.brands||[]).length?`<p>${d.brands.map(esc).join(' · ')}</p>`:'')}
      ${sec(9,'숙성 및 저장', ((a.methods||[]).length?tags('aging',a.methods):'')+(a.period?infoLine('기간',a.period):'')+(a.vessel?infoLine('용기',a.vessel):'')+p(x.aging))}
      ${sec(10,'일반적인 도수', `<p>${esc(lqAbvText(d))}${d.abv&&d.abv.note?` — ${esc(d.abv.note)}`:''}</p>`, true)}
      ${sec(11,'음식 페어링과 음용 방법', tags('uses',d.uses)+p(x.pairing))}
      ${sec(12,'다른 술과의 차이', p(x.diff))}
      ${sec('⚖️','법적 지위·원산지 보호', (lg.protected?infoLine('보호 명칭',lg.protected):'')+((lg.rules||[]).length?`<ul class="lq-ul">${lg.rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`:'')+((lg.grades||[]).length?infoLine('공식 등급',lg.grades.join(' · ')):'')+p(x.legal))}
      <div class="c-sec"><h3>13. 출처 및 참고 자료</h3><ol class="lq-src">${(d.sources||[]).map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a> <small>확인 ${esc(s.checked)}</small></li>`).join('')}</ol></div>
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  const eb=document.getElementById('editBtn'); if(eb) eb.onclick=toggleEdit;
  APP.querySelectorAll('.lq-crumb,.lq-sublink').forEach(b=>b.onclick=()=>nav('liqd='+b.dataset.id));
  APP.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{ LQF=lqEmptyFilter(); LQF[b.dataset.go]=[b.dataset.gv]; lqSave(); LQ_PANEL=false; nav('liqall'); });
  decorateUploads(APP);   // 술 사진 +/× 버튼은 편집 모드에서만
  window.scrollTo(0,0);
}
function infoLine(k,v){ return `<p class="lq-sm"><b>${esc(k)}</b> ${esc(v)}</p>`; }

// ── 제철 회 (계절별 · 지역별) — 자료는 assets/hoe.js ──
const hoeFish = id => HOE_FISH.find(f=>f.id===id);
const hoeSlot = f => 'hoe-'+f.id;
// 이달의 수산물로 뽑힌 달 목록 [{y,m,url,with}]
function hoeMonths(f){
  const a=(f.mof||[]).map(id=>{ const x=HOE_MOF[id]; return x&&{y:x[0],m:x[1],with:x[2],url:hoeMofUrl(id)}; }).filter(Boolean);
  for(const [y,m,k] of (f.extraMonths||[])) a.push({y,m,with:'',url:(HOE_SRC[k]||[])[1]||''});
  return a.sort((p,q)=>p.y-q.y||p.m-q.m);
}
const hoeSeasonOfMonth = m => HOE_SEASONS.find(s=>s.months.includes(m));
// 계절: 2번 이상 뽑힌 계절 모두 — 없으면 가장 많이 뽑힌 계절(동점이면 모두)
function hoeSeasons(f){
  const n={}; for(const x of hoeMonths(f)){ const s=hoeSeasonOfMonth(x.m).id; n[s]=(n[s]||0)+1; }
  const two=HOE_SEASONS.map(s=>s.id).filter(id=>(n[id]||0)>=2);
  if(two.length) return two;
  const max=Math.max(0,...Object.values(n)); return HOE_SEASONS.map(s=>s.id).filter(id=>max&&n[id]===max);
}
const hoeInSeason = sid => HOE_FISH.filter(f=>!f.extra&&hoeSeasons(f).includes(sid));
const hoeExtras = () => HOE_FISH.filter(f=>f.extra);
const hoeRegionName = id => (HOE_REGIONS.find(r=>r.id===id)||{}).name||id;

// 생선 그림 — 생김새 설명을 보고 모양 몇 가지로 그린 일러스트(200×110)
function hoeFishSVG(f){
  const c=f.color, b=f.belly, sp=f.spots||'#333', uid='g'+f.id;
  const grad=`<defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const eye=(x,y,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x-0.8}" cy="${y}" r="${r*0.55}" fill="#111"/>`;
  const dots=(n,x0,x1,y0,y1,r)=>{ let h=0,o=''; for(let i=0;i<n;i++){ h=(h*9301+49297+i*7)%233280; const x=x0+(x1-x0)*((h%97)/97), y=y0+(y1-y0)*(((h/97|0)%89)/89); o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${sp}" opacity=".75"/>`; } return o; };
  let body='';
  switch(f.shape){
    case 'flatL': case 'flatR': {
      body=`<g ${f.shape==='flatR'?'transform="translate(200 0) scale(-1 1)"':''}>
        <path d="M30 55 C40 18 120 12 160 40 L192 26 L186 55 L192 84 L160 70 C120 98 40 92 30 55Z" fill="${c}" opacity=".55"/>
        <path d="M38 55 C48 26 120 22 156 44 C162 55 162 55 156 66 C120 88 48 84 38 55Z" fill="url(#${uid})"/>
        ${dots(f.spots?16:0,60,150,36,74,2.2)}${eye(56,42,5)}${eye(66,35,5)}
        <path d="M38 58 Q44 62 50 60" stroke="#222" stroke-width="1.6" fill="none"/></g>`; break; }
    case 'tongue':
      body=`<path d="M18 55 C20 30 70 26 150 36 C176 40 186 48 190 55 C186 62 176 70 150 74 C70 84 20 80 18 55Z" fill="${c}" opacity=".55"/>
        <path d="M24 55 C26 34 70 31 148 40 C170 44 180 50 182 55 C180 60 170 66 148 70 C70 79 26 76 24 55Z" fill="url(#${uid})"/>${eye(36,48,3.2)}${eye(42,44,3.2)}`; break;
    case 'deep': case 'rock': {
      const rock=f.shape==='rock';
      body=`<path d="M150 55 L188 30 L182 55 L188 82Z" fill="${c}"/>
        <path d="M44 30 ${rock?'L52 14 L60 26 L68 10 L76 24 L86 8 L96 22 L106 10 L114 24 L124 14 L132 30':'Q80 4 130 26'} L132 40Z" fill="${c}" opacity=".85"/>
        <path d="M20 58 C26 30 70 18 110 24 C140 30 156 44 156 55 C156 68 140 82 110 88 C70 94 26 84 20 58Z" fill="url(#${uid})"/>
        <path d="M90 88 L104 100 L112 86Z" fill="${c}" opacity=".85"/>
        ${f.stripes?[60,78,96,114,132].map(x=>`<path d="M${x} 26 Q${x+4} 56 ${x} 86" stroke="#2a333a" stroke-width="3" opacity=".25" fill="none"/>`).join(''):''}
        ${f.bands?[56,82,108].map(x=>`<path d="M${x} 28 L${x+12} 84" stroke="#1d1b17" stroke-width="7" opacity=".28"/>`).join('')+`<path d="M40 44 L58 60" stroke="#111" stroke-width="3" opacity=".6"/><path d="M42 50 L52 70" stroke="#111" stroke-width="3" opacity=".6"/>`:''}
        ${f.spots&&!f.bands?dots(14,50,140,30,74,2.4):''}${eye(40,48,rock?6.5:5.5)}<path d="M21 60 L32 62" stroke="#222" stroke-width="2"/>`; break; }
    case 'diamond':
      body=`<path d="M146 55 L192 22 L178 55 L192 92Z" fill="${c}"/>
        <path d="M28 55 L92 10 L150 55 L92 100Z" fill="url(#${uid})" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>${eye(46,50,4)}<path d="M28 56 L33 57" stroke="#222" stroke-width="1.6"/>`; break;
    case 'eel':
      body=`<path d="M12 60 C40 44 70 46 100 56 C130 66 160 70 194 58 C170 76 136 80 104 72 C74 64 44 64 16 70Z" fill="url(#${uid})" stroke="${c}" stroke-width="2"/>
        <path d="M40 50 C70 40 110 54 140 62 C162 67 182 64 194 58" stroke="#222" stroke-width="2.5" opacity=".55" fill="none"/>
        ${f.dots?Array.from({length:12},(_,i)=>`<circle cx="${34+i*13}" cy="${61+Math.sin(i/2)*3}" r="1.6" fill="#fff"/>`).join(''):''}
        ${f.teeth?`<path d="M12 60 L22 57 L13 64" fill="none" stroke="#fff" stroke-width="1.2"/>`:''}${eye(24,57,3.4)}`; break;
    case 'puffer':
      body=`<path d="M148 56 L184 38 L178 56 L184 74Z" fill="${c}"/>
        <ellipse cx="94" cy="58" rx="62" ry="40" fill="url(#${uid})"/>
        ${dots(f.spots?8:0,70,130,30,56,3)}<circle cx="122" cy="48" r="8" fill="${sp}" opacity=".85"/>
        <path d="M112 34 L124 22 L128 36Z" fill="${c}"/>${eye(54,46,7)}<path d="M33 62 Q38 66 33 70" stroke="#222" stroke-width="2.4" fill="none"/>`; break;
    case 'dried':
      body=`<path d="M10 14 L190 14" stroke="#8b7355" stroke-width="2"/>
        ${[30,82,134].map(x=>`<g transform="translate(${x} 14)"><path d="M0 0 C-10 20 -12 60 0 92 C12 60 10 20 0 0Z" fill="${c}" stroke="${b}" stroke-width="2"/><path d="M0 6 L0 86" stroke="${b}" stroke-width="1.5" opacity=".7"/><circle cx="0" cy="8" r="3" fill="#2a1d12"/></g>`).join('')}`; break;
    default: { // spindle — 방추형
      const L=f.long?1:0, D=f.deepish?6:0;
      body=`<path d="M${156+L*10} 55 L192 ${28-D/2} L184 55 L192 ${82+D/2}Z" fill="${c}"/>
        <path d="M70 ${33-D} Q90 ${14-D} 110 ${33-D}Z" fill="${c}" opacity=".9"/><path d="M118 ${36-D/2} L${150+L*6} ${37-D/2} L${132+L*4} ${44-D/2}Z" fill="${c}" opacity=".9"/>
        <path d="M12 56 C30 ${32-D} 120 ${28-D} ${162+L*10} 55 C120 ${82+D} 30 ${80+D} 12 56Z" fill="url(#${uid})"/>
        <path d="M100 ${78+D/2} L112 ${90+D/2} L118 ${76+D/2}Z" fill="${c}" opacity=".85"/>
        ${f.waves?[40,62,84,106,128].map(x=>`<path d="M${x} 38 q6 6 0 12 q-6 6 0 12" stroke="#10201e" stroke-width="2.4" fill="none" opacity=".8"/>`).join(''):''}
        ${f.stripe?`<path d="M20 52 C60 48 120 50 ${160+L*10} 55" stroke="${f.stripe}" stroke-width="3" fill="none" opacity=".9"/>`:''}
        ${f.spot1?`<circle cx="54" cy="48" r="5" fill="#3b2a1c" opacity=".8"/>`:''}
        ${f.scutes?`<path d="M90 56 L${160} 55" stroke="#dfe7e2" stroke-width="3.5" stroke-dasharray="3 2"/>`:''}
        ${f.spots?dots(f.spotsSmall?18:22,40,150,36,54,f.spotsSmall?1.6:2.6):''}
        ${eye(32,50,f.id==='jeongaengi'?6.5:5)}<path d="M38 48 Q42 56 38 66" stroke="#000" stroke-width="1.2" opacity=".35" fill="none"/>
        <path d="M12 57 L22 58" stroke="#222" stroke-width="1.6"/>`; }
  }
  return `<svg class="hoe-svg" viewBox="0 0 200 110" xmlns="http://www.w3.org/2000/svg" aria-label="${esc(f.name)} 그림">${grad}${body}</svg>`;
}
// 그림 칸 — 직접 올린 사진(편집 모드) > 위키미디어 공용 사진(assets/hoe) > 일러스트
function hoePic(f, cls){
  const slot=hoeSlot(f), up=IMG_SET.has(slot), ph=HOE_PHOTO[f.id];
  const src=up?imgURL(slot,''):(ph?`assets/hoe/${f.id}.jpg`:'');
  return `<div class="${cls}" data-upslot="${slot}">
    <img src="${src}" alt="${esc(f.name)} 사진" loading="lazy" ${src?'':'style="display:none"'} onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
    <span class="hoe-ph" ${src?'style="display:none"':''}>${hoeFishSVG(f)}</span></div>`;
}
function hoeCredit(f){
  if(IMG_SET.has(hoeSlot(f))) return '<p class="hoe-credit">사진: 직접 올린 사진</p>';
  const p=HOE_PHOTO[f.id]; if(!p) return '<p class="hoe-credit">그림: 생김새 설명을 보고 그린 일러스트</p>';
  return `<p class="hoe-credit">사진: <a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.by)}</a> · <a href="${esc(p.licUrl)}" target="_blank" rel="noopener">${esc(p.lic)}</a> · 위키미디어 공용 (크기 줄임)</p>`;
}
function hoeCard(f){
  const ss=f.extra?[{color:'#b7a6ff',emoji:'🐟',name:'그외'}]:hoeSeasons(f).map(id=>HOE_SEASONS.find(s=>s.id===id));
  return `<button class="hoe-card" data-id="${f.id}">
    ${hoePic(f,'hoe-pic')}
    <div class="hoe-cbody">
      <div class="hoe-ctop"><b>${esc(f.name)}</b>${f.alias?`<small>${esc(f.alias)}</small>`:''}</div>
      <div class="hoe-tags">${ss.map(s=>`<span style="--c:${s.color}">${s.emoji} ${s.name}</span>`).join('')}${f.regions.map(r=>`<span class="rg">📍${esc(hoeRegionName(r))}</span>`).join('')}</div>
      <p class="hoe-sum">${esc(f.look[0]||'')}</p>
      <p class="hoe-meta">🔪 부위 ${f.tuna?f.tuna.parts.flatMap(g=>g.items).length+'곳 자세히':f.parts.length?f.parts.map(p=>esc(p[0])).join(' · '):'<i>자료 없음</i>'}  ·  🍽️ ${esc((f.eat[0]||'').split(' — ')[0]||'자료 없음')}</p>
    </div></button>`;
}
function hoeBindCards(){ APP.querySelectorAll('.hoe-card,.hoe-tag,.hoe-pin').forEach(b=>b.onclick=e=>{ if(e.target.closest('.up-ov')) return; nav('hoed='+b.dataset.id); }); }

// 홈: 계절별(2×2 네모) | 지역별(지도) 탭
let HOE_REGION='S', HOE_SEASON_F='all';
function renderHoe(tab){
  KIND='hoe';
  const isMap=tab==='map', isEtc=tab==='etc';
  const now=hoeSeasonOfMonth(new Date().getMonth()+1).id;
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 홈</button><div class="bar-title">🐟 제철 회</div><div class="bar-count">${HOE_FISH.length}종</div></div>
    <div class="hoe-tabs"><button class="${isMap||isEtc?'':'on'}" data-t="season">🗓️ 계절별</button><button class="${isMap?'on':''}" data-t="map">🗺️ 지역별</button><button class="${isEtc?'on':''}" data-t="etc">🐟 그외</button></div>
    <div class="lq-wrap" id="hoeBody"></div>`;
  document.getElementById('home').onclick=()=>history.back();
  APP.querySelectorAll('.hoe-tabs button').forEach(b=>b.onclick=()=>{ history.replaceState(null,'','#hoe'+(b.dataset.t==='season'?'':'='+b.dataset.t)); renderHoe(b.dataset.t); });
  const body=document.getElementById('hoeBody');
  if(isEtc){
    const ex=hoeExtras();
    body.innerHTML=`
      <p class="hoe-lead">계절 칸에 들어가지 않은, 횟집에서 이름난 생선이에요. 참치는 부위별 정보를 따로 모았어요.</p>
      <div class="hoe-list">${ex.map(hoeCard).join('')}</div>
      <p class="lq-note lq-foot">이 탭의 생선은 계절별·지역별 화면에는 나오지 않아요. 해양수산부 이달의 수산물로 뽑힌 적이 있으면 상세 화면에 적어 두었어요.</p>`;
    hoeBindCards(); decorateUploads(APP);
  } else if(!isMap){
    body.innerHTML=`
      <p class="hoe-lead">우리나라 횟집에서 계절마다 맛이 오르는 생선이에요. 계절을 고르세요.</p>
      <div class="hoe-seasons">${HOE_SEASONS.map(s=>{ const l=hoeInSeason(s.id);
        return `<button class="hoe-season ${s.id===now?'now':''}" data-s="${s.id}" style="--c:${s.color}">
          <span class="hoe-s-emo">${s.emoji}</span><b>${s.name}</b><small>${s.months.join('·')}월</small>
          <span class="hoe-s-list">${l.map(f=>esc(f.name)).join(' · ')}</span>${s.id===now?'<i>지금 제철</i>':''}</button>`; }).join('')}</div>
      <p class="lq-note lq-foot">제철은 해양수산부 ‘이달의 수산물’(2018~2026)로 뽑힌 달을 계절별로 모아 정했어요. 두 계절에 걸친 생선은 양쪽에 다 나와요.</p>`;
    body.querySelectorAll('.hoe-season').forEach(b=>b.onclick=()=>nav('hoes='+b.dataset.s));
  } else renderHoeMap(body);
  window.scrollTo(0,0);
}
function renderHoeSeason(sid){
  const s=HOE_SEASONS.find(x=>x.id===sid); if(!s){ renderHoe('season'); return; }
  KIND='hoe';
  const list=hoeInSeason(sid);
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ 제철 회</button><div class="bar-title">${s.emoji} ${s.name} 제철 회</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="사진 편집">${EDIT?'✎ 편집중':'✎'}</button></div>
    <div class="lq-wrap">
      <div class="hoe-snav">${HOE_SEASONS.map(x=>`<button class="lq-chip ${x.id===sid?'on':''}" data-s="${x.id}">${x.emoji} ${x.name}</button>`).join('')}</div>
      <div class="hoe-list">${list.map(hoeCard).join('')}</div>
      <p class="lq-note lq-foot">카드를 누르면 생김새·주로 나오는 지역·부위별 특징·맛있게 먹는 법이 나와요.</p>
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  document.getElementById('editBtn').onclick=toggleEdit;
  APP.querySelectorAll('.hoe-snav button').forEach(b=>b.onclick=()=>{ history.replaceState(null,'','#hoes='+b.dataset.s); renderHoeSeason(b.dataset.s); });
  hoeBindCards(); decorateUploads(APP);
  window.scrollTo(0,0);
}

// 지역별 지도 — 바탕 SVG(tools/build-hoe-map.mjs)와 같은 투영으로 위치를 계산한다
const HOE_H = 540;   // hoe_kr.svg 높이(빌드 출력과 같게)
const HOE_PROJ = { lon0:123.0, lon1:132.0, lat0:32.2, lat1:38.75, W:600 };
function hoeXY(lon, lat){
  const K=Math.cos(36*Math.PI/180), s=HOE_PROJ.W/((HOE_PROJ.lon1-HOE_PROJ.lon0)*K), H=Math.round((HOE_PROJ.lat1-HOE_PROJ.lat0)*s);
  return [((lon-HOE_PROJ.lon0)*K*s/HOE_PROJ.W*100), ((HOE_PROJ.lat1-lat)*s/H*100)];
}
// 바다 이름표가 놓이는 칸(지도 대비 %) — 고른 지역의 생선 이름을 이 칸에 띄운다
const HOE_BOX = { W:[1,9,32,52], S:[46,70,53,29], E:[74,9,25,44], J:[1,79,32,20], L:[36,9,22,8] };
function renderHoeMap(body){
  const sf=HOE_SEASON_F;
  const pass=f=> !f.extra && (sf==='all' || hoeSeasons(f).includes(sf));
  const inReg=r=>HOE_FISH.filter(f=>f.regions.includes(r)&&pass(f));
  const pins=[]; HOE_FISH.filter(pass).forEach(f=>(f.pins||[]).forEach(p=>pins.push({f,p})));
  const reg=HOE_REGION, list=inReg(reg), box=HOE_BOX[reg];
  body.innerHTML=`
    <div class="hoe-snav"><button class="lq-chip ${sf==='all'?'on':''}" data-s="all">전체</button>${HOE_SEASONS.map(x=>`<button class="lq-chip ${x.id===sf?'on':''}" data-s="${x.id}">${x.emoji} ${x.name}</button>`).join('')}</div>
    <div class="hoe-map">
      <img src="assets/maps/hoe_kr.svg" alt="대한민국 지도">
      ${HOE_REGIONS.map(r=>{ const [x,y]=[r.x/600*100,r.y/HOE_H*100], n=inReg(r.id).length;
        return `<button class="hoe-rg ${r.id===reg?'on':''}" data-r="${r.id}" style="left:${x}%;top:${y}%">${r.emoji} ${r.name}<small>${n}</small></button>`; }).join('')}
      <div class="hoe-box" style="left:${box[0]}%;top:${box[1]}%;width:${box[2]}%;height:${box[3]}%">${list.map(f=>`<button class="hoe-tag" data-id="${f.id}">${esc(f.name)}</button>`).join('')}</div>
      ${pins.map(({f,p})=>{ const [x,y]=hoeXY(p[1],p[2]); return `<button class="hoe-pin${x>62?' l':''}" data-id="${f.id}" style="left:${x}%;top:${y}%" title="${esc(p[0])} — ${esc(p[3])}"><i></i><span>${esc(f.name)}<small>${esc(p[0])}</small></span></button>`; }).join('')}
    </div>
    <p class="hoe-lead">📍 <b>${esc(hoeRegionName(reg))}</b> — ${list.length}종${sf!=='all'?` (${HOE_SEASONS.find(x=>x.id===sf).name} 제철)`:''}. 지도에서 바다 이름을 누르면 그 바다의 생선이 나와요. 노란 점은 이름난 산지예요.</p>
    <div class="hoe-list">${list.map(hoeCard).join('')||'<p class="lq-empty">이 계절에 이 지역 자료가 없어요.</p>'}</div>
    <p class="lq-note lq-foot">지역은 한국민족문화대백과사전·해양수산부 자료에 적힌 분포예요. ‘전 연안’에 사는 생선은 서해·남해·동해 모두에 나와요.</p>`;
  body.querySelectorAll('.hoe-rg').forEach(b=>b.onclick=()=>{ HOE_REGION=b.dataset.r; renderHoeMap(body); });
  body.querySelectorAll('.hoe-snav button').forEach(b=>b.onclick=()=>{ HOE_SEASON_F=b.dataset.s; renderHoeMap(body); });
  hoeBindCards();
}

function renderHoeDetail(id){
  const f=hoeFish(id); if(!f){ renderHoe('season'); return; }
  KIND='hoe';
  const NA='<p><span class="lq-na">확인된 자료 없음</span></p>';
  const ss=f.extra?[]:hoeSeasons(f).map(x=>HOE_SEASONS.find(s=>s.id===x));
  const months=hoeMonths(f);
  const srcs=[...(f.src||[]).map(k=>HOE_SRC[k]).filter(Boolean), ...months.map(x=>[`해양수산부 ${x.y}년 ${x.m}월 이달의 수산물${x.with?`(${x.with})`:''} — 수협 게시`, x.url])].filter((v,i,a)=>a.findIndex(w=>w[1]===v[1])===i);
  const ul=a=>a.length?`<ul class="lq-ul">${a.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:NA;
  const mini=`<div class="hoe-mini"><img src="assets/maps/hoe_kr.svg" alt="">${f.regions.map(r=>{ const R=HOE_REGIONS.find(x=>x.id===r); return `<span class="hoe-rg on ro" style="left:${R.x/600*100}%;top:${R.y/HOE_H*100}%">${R.emoji} ${R.name}</span>`; }).join('')}${(f.pins||[]).map(p=>{ const [x,y]=hoeXY(p[1],p[2]); return `<span class="hoe-pin ro${x>62?' l':''}" style="left:${x}%;top:${y}%"><i></i><span>${esc(p[0])}</span></span>`; }).join('')}</div>`;
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ 제철 회</button><div class="bar-title">🐟 ${esc(f.name)}</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="사진 편집">${EDIT?'✎ 편집중':'✎'}</button></div>
    <div class="geo-detail lq-detail hoe-detail">
      ${hoePic(f,'hoe-dpic')}${hoeCredit(f)}
      <div class="hoe-dhead"><h2>${esc(f.name)}</h2>${f.alias?`<div class="c-en">${esc(f.alias)}</div>`:''}
        <div class="hoe-tags">${f.extra?'<span style="--c:#b7a6ff">🐟 그외</span>':''}${ss.map(s=>`<span style="--c:${s.color}">${s.emoji} ${s.name} 제철</span>`).join('')}</div></div>
      <dl class="info-grid">
        ${infoRow('분류', f.family)}${f.sci?infoRow('학명', f.sci):''}${f.size?infoRow('크기', f.size):''}
        ${infoRow('주로 나오는 바다', f.regions.map(hoeRegionName).join(' · '))}
      </dl>
      <div class="c-sec"><h3>1. 제철</h3><p>${esc(f.seasonNote||'')}</p>
        ${months.length?'':'<!--'}<p class="lq-sm">해양수산부 ‘이달의 수산물’ 선정: ${months.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${x.y}.${x.m}</a>`).join(' · ')}</p>${months.length?'':'-->'}</div>
      <div class="c-sec"><h3>2. 주로 나오는 지역</h3><p>${esc(f.where)}</p>${mini}
        ${(f.pins||[]).length?`<ul class="lq-ul">${f.pins.map(p=>`<li><b>${esc(p[0])}</b> <small>${esc(p[3])}</small></li>`).join('')}</ul>`:''}</div>
      <div class="c-sec"><h3>3. 생김새</h3>${ul(f.look)}<p class="lq-sm">위 사진은 위키미디어 공용의 자유 라이선스 사진이에요. 오른쪽 위 ✎(편집)을 누르고 사진의 ＋ 를 누르면 직접 찍은 사진으로 바꿀 수 있어요(× 로 지우면 원래 사진으로 돌아와요).</p></div>
      ${f.tuna?hoeTunaHTML(f):''}
      <div class="c-sec"><h3>4. 부위별 특징</h3>${f.tuna?'<p>위 ‘참치 부위 지도’를 보세요.</p>':f.parts.length?`<dl class="hoe-parts">${f.parts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${f.partsSrc?`<p class="lq-sm">출처: ${esc(HOE_SRC[f.partsSrc][0])}</p>`:''}`:NA}</div>
      <div class="c-sec"><h3>5. 맛있게 먹는 방법</h3>${ul(f.eat)}</div>
      ${(f.tips||[]).length?`<div class="c-sec"><h3>💡 알아두면 좋아요</h3>${ul(f.tips)}</div>`:''}
      <div class="c-sec"><h3>출처</h3><ol class="lq-src">${srcs.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol>
        <p class="lq-sm">확인 ${HOE_CHECKED}. 한국민족문화대백과사전은 공공누리로 이용할 수 있어요.</p></div>
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  document.getElementById('editBtn').onclick=toggleEdit;
  if(f.tuna) hoeTunaBind();
  decorateUploads(APP);
  window.scrollTo(0,0);
}

// 참치 부위 지도 — 부위 위치는 개념도(대략적인 위치). 부위를 누르면 아래 설명이 강조된다
const HOE_TUNA_ZONES = {   // 400×170 개념도 안의 칸(몸 모양으로 잘림)
  crown:'M58 40 L104 34 L108 56 L62 58Z', eye:'M50 58 L78 58 L78 80 L50 80Z', cheek:'M66 82 L104 78 L106 104 L70 108Z',
  palate:'M22 84 L50 82 L52 96 L24 98Z', throat:'M54 108 L104 108 L106 132 L60 130Z',
  kama:'M108 90 L136 88 L138 140 L108 138Z', navel:'M138 118 L170 116 L172 146 L138 146Z',
  otoro:'M170 108 L236 104 L240 150 L172 150Z', chutoro:'M138 92 L300 88 L300 106 L236 104 L170 108 L138 116Z',
  sedoro:'M108 20 L320 30 L320 62 L108 60Z', akami:'M108 60 L320 62 L310 88 L138 92 L108 90Z',
  tail:'M300 88 L320 62 L330 30 L360 40 L360 140 L300 150Z',
};
function hoeTunaSVG(){
  const body='M18 92 C30 60 70 34 130 26 C210 18 280 34 330 66 L392 20 L376 86 L392 152 L330 110 C280 140 210 156 130 150 C70 144 30 120 18 92Z';
  const zones=Object.entries(HOE_TUNA_ZONES).map(([id,d])=>`<path class="tz" data-z="${id}" d="${d}" clip-path="url(#tunaBody)"/>`).join('');
  const label={crown:[82,48,'정수리'],eye:[64,70,'눈살'],cheek:[86,95,'볼살'],palate:[36,91,'입천장'],throat:[82,121,'목살'],kama:[122,115,'가마'],navel:[155,133,'배꼽'],otoro:[204,130,'대뱃살'],chutoro:[230,98,'중뱃살'],sedoro:[214,44,'등살'],akami:[214,76,'속살'],tail:[332,92,'꼬리']};
  return `<svg class="tuna-svg" viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="tunaBody"><path d="${body}"/></clipPath></defs>
    <path d="${body}" fill="#22344f" stroke="#7d93b5" stroke-width="1.5"/>${zones}
    <path d="${body}" fill="none" stroke="#a8bbd8" stroke-width="1.5"/>
    <circle cx="62" cy="68" r="5" fill="#0d1626" stroke="#cfd8e6"/>
    ${Object.entries(label).map(([id,[x,y,t]])=>`<text x="${x}" y="${y}" data-z="${id}">${t}</text>`).join('')}
  </svg>`;
}
function hoeTunaPic(z, name){
  const slot='hoe-tuna-'+z, up=IMG_SET.has(slot), ph=HOE_TUNA_PHOTO[z];
  const src=up?imgURL(slot,''):(ph?`assets/hoe/tuna-${z}.jpg`:'');
  return `<div class="tuna-pic" data-upslot="${slot}">${src?`<img src="${src}" alt="참치 ${esc(name)} 사진" loading="lazy">`:`<span class="tuna-nopic">사진 없음<small>✎ 편집에서 올리기</small></span>`}</div>`;
}
function hoeTunaCredit(z){
  if(IMG_SET.has('hoe-tuna-'+z)) return '<small class="tuna-cr">사진: 직접 올린 사진</small>';
  const p=HOE_TUNA_PHOTO[z]; if(!p) return '';
  return `<small class="tuna-cr">사진(${esc(p.cap)}): <a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.by)}</a> · <a href="${esc(p.licUrl)}" target="_blank" rel="noopener">${esc(p.lic)}</a></small>`;
}
function hoeTunaHTML(f){
  const T=f.tuna, src=k=>{ const s=HOE_SRC[k]; return s?`<a href="${esc(s[1])}" target="_blank" rel="noopener">${k.startsWith('suhyup')?'수협':k.startsWith('brunch')?'개인 글':'백과'}</a>`:''; };
  const cmp=['akami','chutoro','otoro'].map(z=>{ const it=T.parts[0].items.find(i=>i[0]===z); return `<figure data-z="${z}">${hoeTunaPic(z,it[1])}<figcaption><b>${esc(it[1])}</b> ${esc(it[2].split(' · ')[0])}</figcaption></figure>`; }).join('<span class="tuna-arrow">→</span>');
  return `<div class="c-sec"><h3>🐟 참치 종류</h3>
      <dl class="hoe-parts">${T.kinds.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <p class="lq-sm">${esc(T.kindsNote)}</p></div>
    <div class="c-sec"><h3>🎨 지방에 따라 달라지는 색</h3>
      <div class="tuna-cmp">${cmp}</div>
      <p class="lq-sm">지방이 거의 없는 속살은 완전 붉은색, 지방이 적당한 중뱃살은 약한 붉은빛, 지방이 많은 대뱃살은 지방의 하얀 결이 보여요(개인 글). 세 장 모두 같은 사람이 같은 가게에서 찍은 초밥 사진이에요.</p></div>
    <div class="c-sec"><h3>🔪 참치 부위 지도</h3>
      <div class="tuna-map">${hoeTunaSVG()}</div>
      <p class="lq-sm">부위를 누르면 아래 설명으로 이동해요. 위치는 이해를 돕는 대략적인 개념도예요.</p>
      ${T.parts.map(g=>`<h4 class="tuna-g">${esc(g.g)}</h4><div class="tuna-parts">${g.items.map(([z,k,a,v,ss])=>`<div class="tuna-row" id="tz-${z}" data-z="${z}">${hoeTunaPic(z,k)}<div class="tuna-txt"><b>${esc(k)}</b>${a?`<small class="tuna-al">${esc(a)}</small>`:''}<p>${esc(v)} <span class="tuna-src">${ss.map(src).join(' · ')}</span></p>${hoeTunaCredit(z)}</div></div>`).join('')}</div>`).join('')}
      <p class="lq-sm">정확한 사진을 찾은 부위(속살·중뱃살·대뱃살)만 넣었어요. 나머지 부위는 오른쪽 위 ✎(편집)을 누르고 사진 칸의 ＋ 로 직접 찍은 사진을 올릴 수 있어요.</p>
    </div>
    <div class="c-sec"><h3>🍽️ 참치 먹는 순서</h3>
      <ol class="tuna-order">${T.order.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
      <p class="lq-sm">${esc(T.orderNote)}</p></div>`;
}
function hoeTunaBind(){
  const pick=z=>{ APP.querySelectorAll('.tz,.tuna-svg text,.tuna-row').forEach(e=>e.classList.toggle('on', e.dataset.z===z));
    const row=document.getElementById('tz-'+z); if(row) row.scrollIntoView({behavior:'smooth',block:'center'}); };
  APP.querySelectorAll('.tz,.tuna-svg text').forEach(e=>e.addEventListener('click',()=>pick(e.dataset.z)));
  APP.querySelectorAll('.tuna-row').forEach(e=>e.addEventListener('click',ev=>{ if(ev.target.closest('.up-ov,a')) return; APP.querySelectorAll('.tz,.tuna-svg text,.tuna-row').forEach(x=>x.classList.toggle('on', x.dataset.z===e.dataset.z)); APP.querySelector('.tuna-map').scrollIntoView({behavior:'smooth',block:'center'}); }));
}

// ── 화폐 (한국 지금·옛날 · 세계) — 자료는 assets/money.js, 사진 출처는 assets/money-photo.js ──
// 사진 순서: 편집 모드로 직접 올린 사진(슬롯 mn-<키>) > 위키미디어 공용 사진(assets/money/<키>.jpg) > 설명용 그림(SVG)
const MN_PHOTO = typeof MONEY_PHOTO!=='undefined' ? MONEY_PHOTO : {};
function mnAll(){
  const out=[];
  MONEY_KR_NOW.notes.concat(MONEY_KR_NOW.coins).forEach(it=>out.push({it, where:'kr'}));
  MONEY_KR_ERAS.forEach(e=>e.items.forEach(it=>out.push({it, where:'past', era:e})));
  MONEY_WORLD.forEach(c=>c.notes.concat(c.coins).forEach(it=>out.push({it, where:'world', c})));
  return out;
}
let _mnIndex=null;
const mnFind = id => { if(!_mnIndex){ _mnIndex={}; mnAll().forEach(x=>_mnIndex[x.it.id]=x); } return _mnIndex[id]; };
const mnKey = (it, side, h) => it.id + (h!=null?'-h'+h:'') + '-' + side;
const MN_COLORS=[['빨강','#d65a55'],['주황','#ee8a3c'],['노랑','#e3c04c'],['노란','#e3c04c'],['연두','#8cc95a'],['초록','#4fae78'],['올리브','#8f9a4c'],
  ['하늘','#5fb6e6'],['청록','#3aa7a0'],['파랑','#4a86dc'],['파란','#4a86dc'],['라벤더','#a48fe0'],['자홍','#c759a8'],['보라','#8f62d0'],
  ['분홍','#e27fa9'],['갈색','#9c6b45'],['초콜릿','#7a5034'],['회색','#8a93a6'],['돌','#8a93a6']];
function mnColor(it){ const c=it.color||''; const m=MN_COLORS.find(([k])=>c.includes(k)); return m?m[1]:'#7c8db5'; }
const mnShort = s => String(s||'').split(' — ')[0].replace(/\s*\([^)]*\)/g,'').trim();
// 설명용 그림 — 실물을 흉내 내지 않고 액면·색·주요 소재만 보여 준다
function mnSVG(it, side){
  const subj = mnShort((side==='b'?it.b:it.f||[])[0]||'');
  if(it.k==='c'){
    const mat=(it.mat||'')+(it.v||'');
    const metal = /금|gold/i.test(mat)?['#ffe59a','#c99a2e']: /^구리|구리씌움|황동|청동|철/.test(it.mat||'')&&!/백동|니켈|양백/.test(it.mat||'')?['#f0c48a','#a8683a']:['#eef1f6','#9aa3b4'];
    return `<svg class="mn-svg coin" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-label="${esc(it.v)} 그림">
      <defs><radialGradient id="cg${esc(it.id)}${side}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${metal[0]}"/><stop offset="1" stop-color="${metal[1]}"/></radialGradient></defs>
      <circle cx="60" cy="60" r="56" fill="url(#cg${esc(it.id)}${side})" stroke="#00000040" stroke-width="2"/>
      <circle cx="60" cy="60" r="47" fill="none" stroke="#00000030" stroke-width="1.5" stroke-dasharray="2 3"/>
      <text x="60" y="${subj?58:66}" text-anchor="middle" font-size="${String(it.v).length>8?13:19}" font-weight="800" fill="#2a2a2a">${esc(String(it.v).split(' (')[0])}</text>
      ${subj?`<text x="60" y="80" text-anchor="middle" font-size="10" fill="#333">${esc(subj.slice(0,10))}</text>`:''}
    </svg>`;
  }
  const col=mnColor(it);
  return `<svg class="mn-svg note" viewBox="0 0 240 120" xmlns="http://www.w3.org/2000/svg" aria-label="${esc(it.v)} 그림">
    <rect x="2" y="2" width="236" height="116" rx="10" fill="${col}" opacity=".9"/>
    <rect x="10" y="10" width="220" height="100" rx="6" fill="none" stroke="#ffffff70" stroke-width="2"/>
    <circle cx="${side==='b'?60:180}" cy="60" r="34" fill="#ffffff2a" stroke="#ffffff66"/>
    <text x="${side==='b'?60:180}" y="66" text-anchor="middle" font-size="17" fill="#fff">${side==='b'?'뒷면':'앞면'}</text>
    <text x="${side==='b'?222:20}" y="40" text-anchor="${side==='b'?'end':'start'}" font-size="24" font-weight="800" fill="#fff">${esc(String(it.v).split(' (')[0])}</text>
    <text x="${side==='b'?222:20}" y="98" text-anchor="${side==='b'?'end':'start'}" font-size="11.5" fill="#fff">${esc(subj.slice(0,16))}</text>
  </svg>`;
}
function mnPic(it, side, cls, h){
  const key=mnKey(it, side, h), slot='mn-'+key, up=IMG_SET.has(slot), ph=MN_PHOTO[key];
  const src=up?imgURL(slot,''):(ph?`assets/money/${key}.jpg`:'');
  return `<div class="mn-pic ${it.k==='c'?'coin':'note'} ${cls||''}" data-upslot="${slot}">
    ${src?`<img src="${src}" alt="${esc(it.v)} ${side==='b'?'뒷면':'앞면'}" loading="lazy" onerror="this.remove();this.nextElementSibling.style.display='flex'">`:''}
    <span class="mn-ph" ${src?'style="display:none"':''}>${mnSVG(it, side)}</span></div>`;
}
function mnCredit(it, side, h){
  const key=mnKey(it, side, h), slot='mn-'+key;
  if(IMG_SET.has(slot)) return '<p class="mn-credit">사진: 직접 올린 사진</p>';
  const p=MN_PHOTO[key];
  if(!p) return `<p class="mn-credit">그림: 실물 사진이 아닌 설명용 그림${EDIT?' — ＋ 로 직접 찍은 사진을 올릴 수 있어요':''}</p>`;
  const mark=p.mark==='ko'?' · ‘보기’ 표시(한국은행 화폐도안 이용기준)':p.mark==='en'?' · SPECIMEN 표시':'';
  return `<p class="mn-credit">사진: <a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.by)}</a> · <a href="${esc(p.licUrl)}" target="_blank" rel="noopener">${esc(p.lic)}</a> · 위키미디어 공용 (크기 줄임${mark})</p>`;
}
function mnCard(it){
  const sub=mnShort((it.f||[])[0]||'');
  return `<button class="mn-card ${it.k==='c'?'coin':''}" data-id="${it.id}">
    ${mnPic(it, !IMG_SET.has('mn-'+mnKey(it,'f')) && !MN_PHOTO[mnKey(it,'f')] && MN_PHOTO[mnKey(it,'b')] ? 'b' : 'f', '')}
    <b>${esc(it.name||it.v)}</b>
    ${it.name&&it.name!==it.v?`<small class="mn-v">${esc(it.v)}</small>`:''}
    ${sub?`<small>${esc(sub)}</small>`:''}
    ${it.yr?`<i>${esc(String(it.yr).split(' (')[0])}</i>`:''}
  </button>`;
}
function mnBindCards(root){ (root||APP).querySelectorAll('.mn-card').forEach(b=>b.onclick=e=>{ if(e.target.closest('.up-ov')) return; nav('moneyd='+b.dataset.id); }); }
const mnCount = () => MONEY_KR_NOW.notes.length+MONEY_KR_NOW.coins.length+MONEY_KR_ERAS.reduce((n,e)=>n+e.items.length,0)+MONEY_WORLD.reduce((n,c)=>n+c.notes.length+c.coins.length,0);

function renderMoney(tab){
  KIND='money';
  const T=[['kr','🇰🇷 지금 한국 돈'],['past','📜 옛날 한국 돈'],['world','🌍 세계 돈']];
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 홈</button><div class="bar-title">💰 화폐</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="사진 편집">${EDIT?'✎ 편집중':'✎'}</button></div>
    <div class="hoe-tabs mn-tabs">${T.map(([k,t])=>`<button class="${k===tab?'on':''}" data-t="${k}">${t}</button>`).join('')}</div>
    <div class="lq-wrap" id="mnBody"></div>`;
  document.getElementById('home').onclick=()=>history.back();
  document.getElementById('editBtn').onclick=toggleEdit;
  APP.querySelectorAll('.mn-tabs button').forEach(b=>b.onclick=()=>{ history.replaceState(null,'','#money'+(b.dataset.t==='kr'?'':'='+b.dataset.t)); renderMoney(b.dataset.t); });
  const body=document.getElementById('mnBody');
  if(tab==='past'){
    body.innerHTML=`<p class="hoe-lead">고려 시대 첫 금속 화폐부터, 지금은 쓰지 않는 대한민국 지폐·동전까지 시대 순서로 모았어요. 지금 쓰는 돈의 <b>바뀌기 전 도안</b>은 ‘지금 한국 돈’의 각 카드 안 ‘지난 도안’에 있어요.</p>
      <div class="mn-eras">${MONEY_KR_ERAS.map(e=>`<a class="lq-chip" href="#mne-${e.id}">${e.emoji} ${esc(e.name)}</a>`).join('')}</div>
      ${MONEY_KR_ERAS.map(e=>`<section class="mn-era" id="mne-${e.id}" style="--c:${e.color}">
        <h3><span>${e.emoji}</span>${esc(e.name)} <small>${esc(e.years)}</small></h3>
        <p class="hoe-lead">${esc(e.lead)}</p>
        <div class="mn-grid${e.items.every(i=>i.k==='c')?' coins':''}">${e.items.map(mnCard).join('')}</div></section>`).join('')}`;
    body.querySelectorAll('.mn-eras a').forEach(a=>a.onclick=ev=>{ ev.preventDefault(); document.getElementById(a.getAttribute('href').slice(1)).scrollIntoView({behavior:'smooth'}); });
  } else if(tab==='world'){
    body.innerHTML=`<p class="hoe-lead">나라를 고르면 화폐 단위, 지폐·동전 종류, 도안에 담긴 뜻을 볼 수 있어요. <b>📷</b> 표시가 있는 나라는 실제 사진, 나머지는 그 나라 화폐 사진의 재배포가 제한돼 설명용 그림으로 보여 줘요.</p>
      ${MONEY_REGIONS.map(r=>{ const l=MONEY_WORLD.filter(c=>c.region===r); if(!l.length) return '';
        return `<h3 class="mn-region">${esc(r)}</h3><div class="mn-countries">${l.map(c=>`<button class="mn-country" data-c="${c.id}">
          <img src="https://flagcdn.com/w160/${c.flag}.png" alt="" onerror="this.style.visibility='hidden'">
          <b>${esc(c.name)}</b><small>${esc(c.cur)} · ${esc(c.code)}</small><i>${c.photo?'📷 ':''}${c.notes.length+c.coins.length}종</i></button>`).join('')}</div>`; }).join('')}`;
    body.querySelectorAll('.mn-country').forEach(b=>b.onclick=()=>nav('moneyc='+b.dataset.c));
  } else {
    const K=MONEY_KR_NOW;
    body.innerHTML=`<p class="hoe-lead">${esc(K.intro)}</p>
      <dl class="info-grid">${K.facts.map(([k,v])=>infoRow(k,v)).join('')}</dl>
      <h3 class="mn-region">💵 지폐</h3><div class="mn-grid">${K.notes.map(mnCard).join('')}</div>
      <h3 class="mn-region">🪙 동전</h3><div class="mn-grid coins">${K.coins.map(mnCard).join('')}</div>
      <p class="lq-sm">지폐 사진에는 한국은행 화폐도안 이용기준에 따라 ‘보기’ 표시를 넣고 크기를 줄였어요.</p>`;
  }
  mnBindCards(body); decorateUploads(APP);
  if(tab!=='past') window.scrollTo(0,0);
}

function renderMoneyCountry(cid){
  const c=MONEY_WORLD.find(x=>x.id===cid); if(!c){ renderMoney('world'); return; }
  KIND='money';
  const srcs=(c.src||[]).map(k=>MONEY_SRC[k]).filter(Boolean).concat([MONEY_SRC.cur_rules]);
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ 세계 돈</button><div class="bar-title">${esc(c.name)} ${esc(c.cur)}</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="사진 편집">${EDIT?'✎ 편집중':'✎'}</button></div>
    <div class="geo-detail lq-detail">
      <div class="mn-chead"><img src="https://flagcdn.com/w320/${c.flag}.png" alt="${esc(c.name)} 국기" onerror="this.style.visibility='hidden'">
        <div><h2>${esc(c.cur)} <span class="mn-sym">${esc(c.sym)}</span></h2><div class="c-en">${esc(c.en)} · ${esc(c.code)}</div></div></div>
      <dl class="info-grid">${infoRow('나라',c.name)}${infoRow('단위',c.sub)}${infoRow('발행',c.bank)}${infoRow('지폐·동전',`${c.notes.length}종 · ${c.coins.length}종`)}</dl>
      <div class="c-sec"><p>${esc(c.intro)}</p></div>
      <p class="mn-policy">${c.photo?'📷':'🖼️'} ${esc(c.policy)}</p>
      <h3 class="mn-region">💵 지폐</h3><div class="mn-grid">${c.notes.map(mnCard).join('')}</div>
      <h3 class="mn-region">🪙 동전</h3><div class="mn-grid coins">${c.coins.map(mnCard).join('')}</div>
      ${(c.memo||[]).length?`<div class="c-sec"><h3>💡 알아두면 좋아요</h3><ul class="lq-ul">${c.memo.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`:''}
      <div class="c-sec"><h3>출처</h3><ol class="lq-src">${srcs.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol>
        <p class="lq-sm">확인 ${MONEY_CHECKED}. 도안 내용은 위 자료(각국 중앙은행 자료를 정리한 표)에서 옮겼어요.</p></div>
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  document.getElementById('editBtn').onclick=toggleEdit;
  mnBindCards(); decorateUploads(APP);
  window.scrollTo(0,0);
}

function renderMoneyDetail(id){
  const x=mnFind(id); if(!x){ renderMoney('kr'); return; }
  const it=x.it; KIND='money';
  const NA='<p><span class="lq-na">확인된 자료 없음</span></p>';
  const where = x.where==='world' ? `${x.c.name} ${x.c.cur}` : x.where==='past' ? `${x.era.name} (${x.era.years})` : '대한민국 원';
  const backT = x.where==='world' ? x.c.name : x.where==='past' ? '옛날 한국 돈' : '지금 한국 돈';
  const srcKeys = (it.src || (x.c&&x.c.src) || []).concat(x.where!=='world'&&it.k==='n'&&x.where!=='past'?['bok_rule']:[]);
  const srcs = [...new Set(srcKeys)].map(k=>MONEY_SRC[k]).filter(Boolean);
  const ul = a => (a||[]).length?`<ul class="lq-ul mn-ul">${a.map(t=>{ const [h,...r]=String(t).split(' — '); return `<li><b>${esc(h)}</b>${r.length?` — ${esc(r.join(' — '))}`:''}</li>`; }).join('')}</ul>`:NA;
  const oneShot = (it.img||[]).length===1 && !it.half;   // half: 사진 한 장에 한 면만 있음
  const hasBack = !oneShot || (it.b||[]).length;
  const sides = `<div class="mn-sides">
      <figure>${mnPic(it,'f','big')}<figcaption>${oneShot&&MN_PHOTO[mnKey(it,'f')]?'앞면·뒷면':'앞면'}</figcaption>${mnCredit(it,'f')}</figure>
      ${hasBack&&!(oneShot&&MN_PHOTO[mnKey(it,'f')])?`<figure>${mnPic(it,'b','big')}<figcaption>뒷면</figcaption>${mnCredit(it,'b')}</figure>`:''}
    </div>`;
  const hist = (it.hist||[]).length ? `<div class="c-sec"><h3>🕰️ 지난 도안</h3><div class="mn-hist">${it.hist.map((h,j)=>`
      <div class="mn-hrow"><div class="mn-hpics">${mnPic({...it,f:[h.f||''],b:[h.b||'']},'f','sm',j)}${(h.img||[]).length>1?mnPic({...it,f:[h.f||''],b:[h.b||'']},'b','sm',j):''}</div>
        <div><b>${esc(h.n)}</b><small>${esc(h.yr||'')}${h.end?' ~ '+esc(h.end):''}${h.size?' · '+esc(h.size):''}</small>
        <p>앞: ${esc(h.f||'')}${h.b?`<br>뒤: ${esc(h.b)}`:''}</p>${MN_PHOTO[mnKey(it,'f',j)]?`<p class="mn-credit">사진: ${esc(MN_PHOTO[mnKey(it,'f',j)].by)} · ${esc(MN_PHOTO[mnKey(it,'f',j)].lic)}</p>`:''}</div></div>`).join('')}</div></div>` : '';
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="back">‹ ${esc(backT)}</button><div class="bar-title">${it.k==='c'?'🪙':'💵'} ${esc(it.name||it.v)}</div>
      <button class="bar-btn edit-btn ${EDIT?'on':''}" id="editBtn" title="사진 편집">${EDIT?'✎ 편집중':'✎'}</button></div>
    <div class="geo-detail lq-detail mn-detail">
      ${sides}
      <div class="hoe-dhead"><h2>${esc(it.name||it.v)}</h2><div class="c-en">${esc(where)} · ${it.k==='c'?'동전':'지폐'}</div></div>
      <dl class="info-grid">
        ${infoRow('액면', it.v)}${it.yr?infoRow('처음 발행', it.yr):''}${it.end?infoRow('발행 중지', it.end):''}
        ${it.size?infoRow(it.k==='c'?'크기·무게':'크기', it.size):''}${it.color?infoRow('색', it.color):''}${it.mat?infoRow('재료', it.mat):''}${it.edge?infoRow('테두리', it.edge):''}
      </dl>
      <div class="c-sec"><h3>1. 앞면 도안과 뜻</h3>${ul(it.f)}</div>
      <div class="c-sec"><h3>2. 뒷면 도안과 뜻</h3>${ul(it.b)}</div>
      ${(it.memo||[]).length?`<div class="c-sec"><h3>💡 알아두면 좋아요</h3><ul class="lq-ul">${it.memo.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`:''}
      ${hist}
      <div class="c-sec"><h3>출처</h3><ol class="lq-src">${srcs.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol>
        <p class="lq-sm">확인 ${MONEY_CHECKED}. 오른쪽 위 ✎(편집)을 켜고 그림·사진의 ＋ 를 누르면 직접 찍은 사진으로 바꿀 수 있어요(× 로 지우면 원래대로).</p></div>
    </div>`;
  document.getElementById('back').onclick=()=>history.back();
  document.getElementById('editBtn').onclick=toggleEdit;
  decorateUploads(APP);
  window.scrollTo(0,0);
}

function nav(hash){ history.pushState(null,'','#'+hash); route(); }

function openDeck(kind, it=0, sd=0, cont=''){
  if(kind==='geo'){ renderGeoIndex(); return; }
  if(!DECKS[kind]){ comingSoon(kind); return; }
  KIND=kind; FLAT = (kind==='heroes' || kind==='past');
  WORLD_CONT = kind==='world' ? cont : '';
  LIST = kind==='world'?(cont?contCountries(cont):COUNTRIES) : kind==='kbo'?[{stand:true,n:'KBO 순위'}].concat(KBO) : kind==='heroes'?[{toc:true}].concat(HEROES) : kind==='past'?PAST_CITIES : [{hist:true,n:'월드컵 역사'}].concat(FOOT);
  it = Math.min(Math.max(it,0), LIST.length-1);
  PAGE = FLAT ? it : it*2 + (sd?1:0);
  renderDeck();
}

// ── 띠와 별자리 — 12지 · 별자리 · 나의 띠/별자리 계산 ──
// 태양 겉보기 황경(°) — Meeus 저정밀식, 오차 약 0.01°(시각으로 15분 안팎)
function zjSunLon(ms){
  const JD=ms/86400000+2440587.5, T=(JD-2451545)/36525, r=Math.PI/180;
  const L0=280.46646+36000.76983*T+0.0003032*T*T;
  const M=357.52911+35999.05029*T-0.0001537*T*T;
  const C=(1.914602-0.004817*T-0.000014*T*T)*Math.sin(M*r)+(0.019993-0.000101*T)*Math.sin(2*M*r)+0.000289*Math.sin(3*M*r);
  const O=125.04-1934.136*T;
  return (((L0+C-0.00569-0.00478*Math.sin(O*r))%360)+360)%360;
}
// 그 해에 태양 황경이 target° 가 되는 순간(UTC ms) — 입춘 315°, 춘분 0° …
function zjSolarTerm(year, target){
  const guess=Date.UTC(year,0,1)+((target-280+360)%360)/360*365.2422*86400000;
  let a=guess-20*86400000, b=guess+20*86400000;
  const f=t=>{ let d=zjSunLon(t)-target; if(d>180)d-=360; if(d<-180)d+=360; return d; };
  for(let i=0;i<60;i++){ const m=(a+b)/2; if(f(m)<0) a=m; else b=m; }
  return (a+b)/2;
}
const ZJ_KST=9*3600000;
const zjKstDate = ms => { const d=new Date(ms+ZJ_KST); return {y:d.getUTCFullYear(), m:d.getUTCMonth()+1, d:d.getUTCDate(), h:d.getUTCHours(), mi:d.getUTCMinutes()}; };
const zjMod = (a,n) => ((a%n)+n)%n;
const zjGanji = y => ({ s:zjMod(y-4,10), b:zjMod(y-4,12) });
const zjGanjiText = y => { const g=zjGanji(y); return `${ZJ_STEMS[g.s]}${ZJ_BRANCHES[g.b][0]}년(${ZJ_STEMS_HJ[g.s]}${ZJ_BRANCHES[g.b][1]})`; };
// 음력 날짜 — zodiac.js 의 ZJ_LUNAR_TABLE(한국천문연구원 자료 기반 1900~2049)로 계산한다.
// 예전에는 브라우저 Intl 음력을 썼는데, 삼성 인터넷 등에서 연도를 60갑자 순번으로 줘(1983→'60')
// 1983년 3월생이 원숭이띠로 잘못 나왔다. 표 기반으로 바꿔 기기와 상관없이 같은 값을 낸다.
function zjLunar(ms){
  const k=zjKstDate(ms);
  const day=Math.round((Date.UTC(k.y,k.m-1,k.d)-Date.UTC(1900,0,1))/86400000);
  let row=null;
  for(const r of ZJ_LUNAR_TABLE){ if(r[1]<=day) row=r; else break; }
  if(!row) return null;
  const [y,start,leap,bits,count]=row;
  const months=[]; for(let m=1;m<=12;m++){ months.push({m,leap:false}); if(m===leap) months.push({m,leap:true}); }
  let off=day-start;
  for(let i=0;i<count;i++){
    const len=((bits>>(count-1-i))&1)?30:29;
    if(off<len) return { y, m:months[i].m, leap:months[i].leap, d:off+1 };
    off-=len;
  }
  return null;   // 표 범위(2049년 음력 12월) 밖
}
// 별자리 번호(0=양자리) — 태양 황경 30°마다
const zjSignAt = ms => Math.floor(zjSunLon(ms)/30)%12;

function zjJiHTML(){
  const now=new Date().getFullYear();
  return `<p class="zj-intro">띠는 태어난 해의 지지(地支)를 동물 이름으로 부르는 말이에요. 12지는 해뿐 아니라 하루의 12시각, 12방위, 음력 12달에도 하나씩 배정돼요.</p>
  <div class="zj-grid">${ZJ_BRANCHES.map((b,i)=>{
    const years=[]; for(let y=now-72;y<=now+12;y++) if(zjMod(y-4,12)===i) years.push(y);
    return `<div class="zj-card">
      <div class="zj-head"><span class="zj-emo">${b[4]}</span><div><b>${esc(b[2])}띠</b>${b[3]?` <small>(${esc(b[3])}띠)</small>`:''}<div class="zj-hj">${i+1}번째 · ${esc(b[0])}(${b[1]})</div></div></div>
      <dl class="zj-dl"><dt>시각</dt><dd>${esc(b[0])}시 · ${esc(b[5])}</dd><dt>방위</dt><dd>${esc(b[6])}</dd><dt>음력 달</dt><dd>${esc(b[7])}</dd></dl>
      <div class="zj-years">${years.map(y=>`<span${y===now?' class="on"':''}>${y}<small>${zjGanjiText(y).slice(0,2)}</small></span>`).join('')}</div>
      <p class="zj-trait">🗣️ ${esc(b[8])}</p>
      <a class="zj-src" href="https://encykorea.aks.ac.kr/Article/${b[9]}" target="_blank" rel="noopener">백과사전 ${esc(b[2])}띠 ›</a>
    </div>`; }).join('')}</div>
  <p class="zj-note">연도는 그 해 설날부터 다음 설날 전까지예요(1·2월생은 ‘나의 띠’ 탭에서 확인). 성격 풀이는 민속에서 전해 오는 이야기라 재미로 보세요.</p>`;
}
function zjStarHTML(){
  const year=new Date().getFullYear();
  // 경계가 걸린 날은 그날 정오 전에 바뀌면 새 별자리 쪽으로 센다(겹치지 않게). 정확한 건 태어난 시각으로 확인
  const startDay=ms=>{ const k=zjKstDate(ms); return Date.UTC(k.y,k.m-1,k.d)+(k.h>=12?86400000:0); };
  const f=t=>{ const d=new Date(t); return `${d.getUTCMonth()+1}월 ${d.getUTCDate()}일`; };
  const rows=ZJ_SIGNS.map((s,i)=>{
    const deg=i*30;
    const st = zjSolarTerm(deg===270?year-1:year, deg);
    const en = zjSolarTerm(deg===330?year:year, (deg+30)%360);
    return `<div class="zj-card zj-star">
      <div class="zj-head"><span class="zj-emo">${s[4]}</span><div><b>${esc(s[0])}</b> <span class="zj-sym">${s[3]}</span><div class="zj-hj">${esc(s[1])} · ${esc(s[2])}</div></div></div>
      <dl class="zj-dl"><dt>${deg===270?`${year-1}~${year}`:year}년</dt><dd>${f(startDay(st))} ~ ${f(startDay(en)-86400000)}</dd><dt>태양 황경</dt><dd>${deg}° ~ ${deg+30}°</dd></dl>
    </div>`; }).join('');
  return `<p class="zj-intro">태양이 1년 동안 하늘에서 지나가는 길(황도)을 따라 늘어선 12개 별자리가 ‘황도 12궁’이에요. 생일 별자리는 춘분 때 태양 위치(황경 0°)부터 30°씩 나눈 이 12궁으로 정해요.</p>
  <div class="zj-grid">${rows}</div>
  <p class="zj-note">📅 날짜는 ${year}년 태양 위치로 계산한 값이에요. 해마다 하루 정도 앞뒤로 달라져서, 경계 날짜에 태어났다면 ‘나의 별자리’ 탭에서 태어난 해로 확인하세요.<br>
  🔭 1928년 국제천문연맹이 하늘 전체를 88개 별자리로 정했어요. 황도는 뱀주인자리 남쪽도 지나가지만, 뱀주인자리는 황도 12궁에 들지 않아요.</p>`;
}
function zjMeHTML(){
  let saved={}; try{ saved=JSON.parse(localStorage.getItem('ca-zj-me')||'{}')||{}; }catch(_){}
  return `<div class="zj-form">
      <label>생년월일 (양력)<input type="date" id="zjDate" min="1900-01-31" max="2049-12-31" value="${esc(saved.d||'')}"></label>
      <label>태어난 시각 <small>(모르면 비워 두세요)</small><input type="time" id="zjTime" value="${esc(saved.t||'')}"></label>
      <button class="zj-go" id="zjGo" type="button">확인하기</button>
    </div>
    <div id="zjOut"></div>`;
}
function zjResult(dateStr, timeStr){
  const [Y,M,D]=dateStr.split('-').map(Number);
  if(!Y||!M||!D) return '<p class="zj-note">생년월일을 입력해 주세요.</p>';
  const hasT=!!timeStr; const [hh,mm]=(timeStr||'12:00').split(':').map(Number);
  const ms=Date.UTC(Y,M-1,D,hh,mm)-ZJ_KST;          // 한국 시각 → UTC
  const dayStart=Date.UTC(Y,M-1,D)-ZJ_KST, dayEnd=dayStart+86400000-60000;
  const lunar=zjLunar(ms);
  const out=[];
  // 1) 띠 — 설날 기준
  if(lunar){
    const b=ZJ_BRANCHES[zjMod(lunar.y-4,12)];
    out.push(`<div class="zj-res"><span class="zj-big">${b[4]}</span><div><small>나의 띠 (설날 기준)</small><b>${esc(b[2])}띠</b><div>${zjGanjiText(lunar.y)} · 음력 ${lunar.y}년 ${lunar.leap?'윤':''}${lunar.m}월 ${lunar.d}일생</div></div></div>`);
    // 2) 입춘 기준(사주)
    const ip=zjSolarTerm(Y,315), ipK=zjKstDate(ip);
    const ipYear = ms>=ip ? Y : Y-1;
    if(ipYear!==lunar.y){
      const b2=ZJ_BRANCHES[zjMod(ipYear-4,12)];
      out.push(`<div class="zj-res zj-alt"><span class="zj-big">${b2[4]}</span><div><small>사주(입춘 기준)로는</small><b>${esc(b2[2])}띠</b><div>${zjGanjiText(ipYear)} — ${Y}년 입춘은 ${ipK.m}월 ${ipK.d}일 ${String(ipK.h).padStart(2,'0')}:${String(ipK.mi).padStart(2,'0')}쯤이에요. 설과 입춘 사이에 태어나면 두 기준의 띠가 달라요.</div></div></div>`);
    } else if(Math.abs(ms-ip)<36*3600000 && !hasT){
      out.push(`<p class="zj-note">⚠️ 입춘(${ipK.m}월 ${ipK.d}일 ${String(ipK.h).padStart(2,'0')}:${String(ipK.mi).padStart(2,'0')}쯤) 근처에 태어났어요. 사주 기준 띠는 태어난 시각을 넣어야 정확해요.</p>`);
    }
  } else {
    out.push('<p class="zj-note">1900년 1월 31일부터 2049년까지만 계산할 수 있어요.</p>');
  }
  // 3) 태어난 시(12시)
  if(hasT){
    const idx=zjMod(Math.floor(((hh*60+mm)+60)/120),12);   // 23:00부터 자시
    const b=ZJ_BRANCHES[idx];
    out.push(`<div class="zj-res"><span class="zj-big">🕰️</span><div><small>태어난 시</small><b>${esc(b[0])}시(${b[1]}時)</b><div>${esc(b[5])} · ${esc(b[2])}의 시각</div></div></div>`);
  }
  // 4) 별자리
  const si=zjSignAt(ms), s=ZJ_SIGNS[si];
  const edge = !hasT && zjSignAt(dayStart)!==zjSignAt(dayEnd);
  out.push(`<div class="zj-res"><span class="zj-big">${s[4]}</span><div><small>나의 별자리</small><b>${esc(s[0])} ${s[3]}</b><div>${esc(s[1])} · 태양 황경 ${zjSunLon(ms).toFixed(1)}°</div></div></div>`);
  if(edge){ const a=ZJ_SIGNS[zjSignAt(dayStart)], c=ZJ_SIGNS[zjSignAt(dayEnd)];
    out.push(`<p class="zj-note">⚠️ 이날은 태양이 ${esc(a[0])}에서 ${esc(c[0])}로 넘어가는 날이에요. 태어난 시각을 넣으면 정확히 알려 드려요.</p>`); }
  out.push('<p class="zj-note">띠는 설날(음력 1월 1일)부터 바뀌는 것으로 계산했어요. 별자리 경계와 입춘 시각은 계산값이라 몇 분 정도 오차가 있을 수 있어요.</p>');
  return out.join('');
}
function renderZodiac(tab){
  KIND='zodiac';
  tab = ['ji','star','me'].includes(tab) ? tab : 'ji';
  const body = t => t==='star'?zjStarHTML():t==='me'?zjMeHTML():zjJiHTML();
  APP.innerHTML=`
    <div class="bar"><button class="bar-btn" id="home">‹ 홈</button><div class="bar-title">🐉 띠와 별자리</div></div>
    <div class="kh-wrap zj-wrap">
      <div class="kbs-tabs" role="tablist">
        <button class="kbs-tab ${tab==='ji'?'on':''}" type="button" data-zt="ji">🐀 12지(띠)</button>
        <button class="kbs-tab ${tab==='star'?'on':''}" type="button" data-zt="star">✨ 별자리</button>
        <button class="kbs-tab ${tab==='me'?'on':''}" type="button" data-zt="me">🎂 나의 띠·별자리</button>
      </div>
      <div id="zjBody">${body(tab)}</div>
      <div class="c-sec zj-srcs"><h3>출처</h3><ol class="lq-src">${ZJ_SOURCES.map(s=>`<li>${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`:esc(s.title)} <small>확인 ${ZJ_CHECKED}</small></li>`).join('')}</ol></div>
    </div>`;
  document.getElementById('home').onclick=()=>history.back();
  const wire=()=>{
    const go=document.getElementById('zjGo'); if(!go) return;
    const run=()=>{ const d=document.getElementById('zjDate').value, t=document.getElementById('zjTime').value;
      try{ localStorage.setItem('ca-zj-me', JSON.stringify({d,t})); }catch(_){}
      document.getElementById('zjOut').innerHTML=zjResult(d,t); };
    go.onclick=run;
    if(document.getElementById('zjDate').value) run();
  };
  APP.querySelectorAll('.kbs-tab').forEach(t=>t.onclick=()=>{
    const w=t.dataset.zt;
    APP.querySelectorAll('.kbs-tab').forEach(x=>x.classList.toggle('on',x===t));
    document.getElementById('zjBody').innerHTML=body(w);
    history.replaceState(null,'','#zodiac'+(w==='ji'?'':'='+w));
    wire();
  });
  wire();
  window.scrollTo(0,0);
}

function route(){
  // 가로보기에서 화면 폭을 전부 쓰는 건 비교 타임라인뿐이다. 매번 끄고 그 화면에서만 켠다.
  document.body.classList.remove('tl-wide');
  const h=location.hash.slice(1);
  const gm=h.match(/^geo(?:=([a-z0-9]+))?$/i);
  if(gm){ const x=gm[1];
    if(!x) renderGeoIndex();
    else if(GEO_SIDO[x]) renderGeoRegion(x);
    else if(typeof GEO_CITY!=='undefined' && GEO_CITY[x]) renderGeoCity(x);
    else if(typeof GEO_GU!=='undefined' && GEO_GU[x]) renderGeoGu(x);
    else renderGeoIndex();
    return; }
  const mc=h.match(/^mycity(?:=([a-z]+))?$/i);
  if(mc){ if(mc[1] && MY_CITIES[mc[1]]) renderMyCity(mc[1]); else renderGeoIndex(); return; }
  const kh=h.match(/^korhist(?:=([a-z]+))?$/i);
  if(kh){ renderKorHist(kh[1]||'era'); return; }
  const kd=h.match(/^khking=([a-z]+)$/i);
  if(kd){ if(typeof KH_DYN!=='undefined' && KH_DYN[kd[1]]) renderKorDynasty(kd[1]); else renderKorHist('dyn'); return; }
  if(h==='worldhist'){ renderTLIndex('worldhist'); return; }
  const ws=h.match(/^wh=([a-z]+)$/i);
  if(ws){ renderTLSection('worldhist', ws[1]); return; }
  const wt=h.match(/^whst=([a-z0-9-]+)$/i);
  if(wt){ renderTLState('worldhist', wt[1]); return; }
  const zd=h.match(/^zodiac(?:=([a-z]+))?$/i);
  if(zd){ renderZodiac(zd[1]||'ji'); return; }
  const mo=h.match(/^money(?:=(past|world))?$/i);
  if(mo){ renderMoney(mo[1]||'kr'); return; }
  const mcn=h.match(/^moneyc=([a-z]+)$/i);
  if(mcn){ renderMoneyCountry(mcn[1]); return; }
  const mdt=h.match(/^moneyd=([a-z0-9-]+)$/i);
  if(mdt){ renderMoneyDetail(mdt[1]); return; }
  const ho=h.match(/^hoe(?:=(map|etc))?$/i);
  if(ho){ renderHoe(ho[1]||'season'); return; }
  const hs=h.match(/^hoes=([a-z]+)$/i);
  if(hs){ renderHoeSeason(hs[1]); return; }
  const hd=h.match(/^hoed=([a-z]+)$/i);
  if(hd){ renderHoeDetail(hd[1]); return; }
  if(h==='liq'){ renderLiqHome(); return; }
  if(h==='liqall'){ renderLiqIndex(); return; }
  const lx=h.match(/^liqx=([a-z]+)$/i);
  if(lx){ renderLiqAxis(lx[1]); return; }
  const lq=h.match(/^liqd=([a-z0-9_]+)$/i);
  if(lq){ renderLiqDetail(lq[1]); return; }
  if(h==='religion'){ renderTLIndex('religion'); return; }
  const rs=h.match(/^rel=([a-z]+)$/i);
  if(rs){ renderTLSection('religion', rs[1]); return; }
  const rt=h.match(/^relst=([a-z0-9-]+)$/i);
  if(rt){ renderTLState('religion', rt[1]); return; }
  if(h==='world'){ renderWorldIndex(); return; }
  const wc=h.match(/^worldc=([a-z]+)$/);
  if(wc){ renderWorldCont(wc[1]); return; }
  const wd=h.match(/^world=([a-z]+)\.(\d+)\.(\d+)$/);
  if(wd && CONTINENTS.some(x=>x.id===wd[1])){ openDeck('world', +wd[2], +wd[3], wd[1]); return; }
  const m=h.match(/^(world|kbo|foot|heroes|past)(?:=(\d+)\.(\d+))?$/);
  if(m) openDeck(m[1], m[2]?+m[2]:0, m[3]?+m[3]:0);
  else renderHome();
}
// ── 월드컵 레전드 인물 — 수동 편집(사진은 R2 업로드, 이력은 직접 입력) ──
// 슬롯 이름은 ASCII만 허용(worker 규칙)이라 한글 선수 이름을 FNV-1a 해시로 고정 변환한다.
function legendSlot(name){
  let h=0x811c9dc5;
  for(let i=0;i<name.length;i++){ h^=name.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; }
  return 'legend-'+h.toString(16).padStart(8,'0');
}
// 직접 쓴 이력 — 나의 도시 메모와 같은 방식(R2 JSON 슬롯 + 로컬 캐시). { '메시': {t:'표시 이름', bio:'이력'} }
const LEGEND_SLOT='legend_notes';
let LEGEND_NOTES={};
function loadLegendNotes(){
  try{ LEGEND_NOTES = JSON.parse(localStorage.getItem('ca-legend-notes')||'{}')||{}; }catch(_){ LEGEND_NOTES={}; }
  return fetch(`${IMG_API}/api/img/${LEGEND_SLOT}?v=${Date.now()}`,{cache:'no-store'})
    .then(r=> r.ok ? r.json() : null)
    .then(o=>{ if(o && typeof o==='object' && !Array.isArray(o)){ LEGEND_NOTES={...LEGEND_NOTES, ...o};
      try{ localStorage.setItem('ca-legend-notes', JSON.stringify(LEGEND_NOTES)); }catch(_){} } })
    .catch(()=>{});
}
function saveLegendNotes(){
  try{ localStorage.setItem('ca-legend-notes', JSON.stringify(LEGEND_NOTES)); }catch(_){}
  const tok=editToken(); if(!tok){ alert('편집 비밀번호가 필요해요 (✎ 편집 켜기).'); return Promise.resolve(); }
  return fetch(`${IMG_API}/api/img/${LEGEND_SLOT}`,{method:'PUT',
    headers:{'Content-Type':'application/json','X-Edit-Token':tok}, body:JSON.stringify(LEGEND_NOTES)})
    .then(res=>{ if(res.status===401){ alert('편집 비밀번호가 틀렸어요. 다시 켜서 입력해 주세요.'); localStorage.removeItem('ca-edit'); EDIT=false; route(); } })
    .catch(()=>alert('이력 저장 실패 — 네트워크 오류'));
}
// 이 선수에 직접 넣은 사진이나 이력이 있는지
function legendCustom(name){
  const n=LEGEND_NOTES[name];
  return !!((n && (n.bio || n.t || n.w)) || IMG_SET.has(legendSlot(name)));
}

// 레전드 선수 클릭 → 사진·이력 모달 (직접 등록분 > 오프라인 데이터 > 위키백과)
function openLegend(q, editNow){
  let ov=document.getElementById('lmodal');
  if(!ov){
    ov=document.createElement('div'); ov.id='lmodal'; ov.className='lmodal';
    ov.innerHTML='<div class="lbox"><button class="lclose" aria-label="닫기">✕</button><div class="lbody"></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click',e=>{ if(e.target===ov) ov.style.display='none'; });
    ov.querySelector('.lclose').onclick=()=>{ ov.style.display='none'; };
  }
  const body=ov.querySelector('.lbody'); ov.style.display='flex';
  const L = (typeof LEGENDS!=='undefined' && LEGENDS[q]) ? LEGENDS[q] : null;
  const base = { title:(L&&L.t)||q, img:(L&&L.img)||'', bio:(L&&L.bio)||'' };
  if(editNow){ editLegendBio(q, base); return; }                                 // ＋ 로 들어오면 곧장 편집
  const note0 = LEGEND_NOTES[q] || {};
  // 검색어를 고쳤고 직접 쓴 이력이 없으면, 오프라인 데이터를 건너뛰고 새 검색어로 다시 불러온다.
  // (오프라인 데이터가 바로 그 '잘못된 정보'인 경우가 많다)
  const refetch = !!note0.w && !note0.bio;
  if(!refetch && (base.bio || base.img || legendCustom(q))){ paintLegend(q, base); return; }
  body.innerHTML='<p class="lmuted">불러오는 중…</p>';                            // 로컬에 없으면 온라인 폴백
  // 이름이 짧으면(예: '차비','하지','뮐러') 위키백과가 엉뚱한 문서를 물어온다.
  // 편집에서 '위키 검색어'를 넣어 두면 그 이름으로 찾는다.
  const wq = (LEGEND_NOTES[q]||{}).w || q;
  const url='https://ko.wikipedia.org/w/api.php?action=query&prop=extracts%7Cpageimages&exintro=1&explaintext=1&piprop=thumbnail&pithumbsize=360&redirects=1&format=json&origin=*&titles='+encodeURIComponent(wq);
  fetch(url).then(r=>r.json()).then(d=>{
    const pages=(d.query&&d.query.pages)||{}, p=Object.values(pages)[0]||{};
    const title=p.title||q, img=(p.thumbnail&&p.thumbnail.source)||''; let ex=(p.extract||'').replace(/\s+/g,' ').trim();
    if(ex.length>700) ex=ex.slice(0,700)+'…';
    paintLegend(q, {title, img, bio:ex}, (!ex&&!img)?'위키백과에서 정보를 찾지 못했어요.':'');
  }).catch(()=>paintLegend(q, base, '불러오기 실패 — 인터넷 연결을 확인하세요.'));
}
// base = 위키백과/오프라인에서 온 원본. 직접 등록분이 있으면 그것을 덮어써서 보여준다.
function paintLegend(q, base, warn){
  const ov=document.getElementById('lmodal'); if(!ov || ov.style.display!=='flex') return;   // 닫힌 뒤 늦게 온 갱신은 무시
  const body=ov.querySelector('.lbody');
  const slot=legendSlot(q), note=LEGEND_NOTES[q]||{};
  const myImg=IMG_SET.has(slot), myBio=!!note.bio;
  const title=note.t||base.title||q;
  const img=myImg?imgURL(slot,''):base.img;
  const bio=myBio?note.bio:base.bio;
  const fixedW = !!note.w && !myBio;
  const credit = fixedW ? (myImg?'사진: 직접 등록 · 글 출처: 위키백과 (CC BY-SA, 검색어 교정됨)'
                                :'글 출처: 위키백과 (CC BY-SA, 검색어 교정됨)')
    : (myImg&&myBio) ? '사진·이력: 직접 등록'
    : myImg ? '사진: 직접 등록 · 글 출처: 위키백과 (CC BY-SA)'
    : myBio ? '이력: 직접 등록 · 사진 출처: 위키백과 (CC BY-SA)'
    : '사진·글 출처: 위키백과 (CC BY-SA)';
  body.innerHTML='<h3>'+esc(title)+'</h3>'+
    (img?'<img class="lphoto" src="'+esc(img)+'" alt="'+esc(title)+'">'
        :'<div class="lphoto-ph">📷<small>사진 없음</small></div>')+
    (warn?'<p class="lmuted">'+esc(warn)+'</p>':'')+
    (bio?'<p class="ltext">'+esc(bio)+'</p>':'<p class="lmuted">이력 정보가 없어요.</p>')+
    (EDIT?`<div class="ledit">
        <button class="lbtn save" type="button" data-act="edit">＋ 사진·내용 직접 고치기</button>
      </div>`:'')+
    '<a class="llink" href="https://ko.wikipedia.org/wiki/'+encodeURIComponent(base.title||q)+'" target="_blank" rel="noopener">위키백과에서 더 보기 →</a>'+
    '<p class="lcredit">'+credit+'</p>';
  body.querySelectorAll('.lbtn').forEach(b=>b.onclick=()=>{
    if(b.dataset.act==='edit'){ _afterImgChange=null; editLegendBio(q, base); }
  });
}
// 이력 직접 입력 화면(모달 안에서 전환) — 이름·이력을 함께 고칠 수 있다
function editLegendBio(q, base){
  const ov=document.getElementById('lmodal'); if(!ov) return;
  ov.style.display='flex';
  const body=ov.querySelector('.lbody'), note=LEGEND_NOTES[q]||{};
  const slot=legendSlot(q), myImg=IMG_SET.has(slot);
  const shown = myImg ? imgURL(slot,'') : (base.img||'');
  body.innerHTML=`<h3>${esc(q)} <small class="ledit-tag">직접 고치기</small></h3>
    <div class="lfield"><span>사진</span>
      ${shown?`<img class="lphoto" src="${esc(shown)}" alt="${esc(q)}">`:'<div class="lphoto-ph">📷<small>사진 없음</small></div>'}
      <div class="ledit">
        <button class="lbtn" type="button" id="lPhoto">＋ 사진 ${myImg?'바꾸기':'올리기'}</button>
        ${myImg?'<button class="lbtn del" type="button" id="lPhotoDel">사진 지우기</button>':''}
      </div>
    </div>
    <label class="lfield"><span>이름(표시용)</span>
      <input class="linput" id="lTitle" type="text" value="${esc(note.t||base.title||q)}" placeholder="예) 사비 에르난데스"></label>
    <label class="lfield"><span>위키 검색어 <small class="lfield-tip">비워 두면 '${esc(q)}' 로 찾아요. 엉뚱한 사람이 나오면 정확한 이름을 넣으세요.</small></span>
      <input class="linput" id="lWiki" type="text" value="${esc(note.w||'')}" placeholder="예) 차비 에르난데스"></label>
    <label class="lfield"><span>이력</span>
      <textarea class="ltarea" id="lBio" rows="8" placeholder="비워 두면 위키백과 내용을 그대로 씁니다. 직접 적으면 그 내용이 우선합니다.">${esc(note.bio||'')}</textarea></label>
    <div class="ledit">
      <button class="lbtn save" type="button" id="lSave">저장</button>
      <button class="lbtn" type="button" id="lCancel">취소</button>
      ${(note.bio||note.t||note.w)?'<button class="lbtn del" type="button" id="lReset">원래대로</button>':''}
    </div>`;

  body.querySelector('#lPhoto').onclick=()=>{
    _afterImgChange=()=>editLegendBio(q, base);      // 업로드가 끝나면 편집 화면을 다시 그린다
    pickUpload(slot);
  };
  const pdel=body.querySelector('#lPhotoDel');
  if(pdel) pdel.onclick=()=>{ _afterImgChange=()=>editLegendBio(q, base); removeUpload(slot); };

  body.querySelector('#lCancel').onclick=()=>{ _afterImgChange=null; paintLegend(q, base, ''); };
  const reset=body.querySelector('#lReset');
  if(reset) reset.onclick=()=>{
    if(!confirm('직접 넣은 이름·검색어·이력을 지우고 원래대로 되돌릴까요? (사진은 그대로 남습니다)')) return;
    delete LEGEND_NOTES[q];
    saveLegendNotes().then(()=>{ _afterImgChange=null; paintLegend(q, base, ''); route(); });
  };
  body.querySelector('#lSave').onclick=()=>{
    const t=body.querySelector('#lTitle').value.trim();
    const w=body.querySelector('#lWiki').value.trim();
    const bio=body.querySelector('#lBio').value.trim();
    const sameTitle = !t || t===(base.title||q);
    if(!bio && !w && sameTitle) delete LEGEND_NOTES[q];               // 셋 다 비면 원래대로
    else { const n={ t:t||base.title||q }; if(w) n.w=w; if(bio) n.bio=bio; LEGEND_NOTES[q]=n; }
    saveLegendNotes().then(()=>{
      _afterImgChange=null;
      // 검색어를 바꿨고 직접 쓴 이력이 없으면, 새 검색어로 다시 불러온다
      if(w && !bio) openLegend(q); else paintLegend(q, base, '');
      route();
    });
  };
  body.querySelector('#lTitle').focus();
}
document.addEventListener('click', e=>{ const b=e.target.closest&&e.target.closest('.legend-item'); if(b){ e.preventDefault(); openLegend(b.dataset.q); } });
// ＋ (편집 모드) — 보기 화면을 거치지 않고 곧장 편집 화면을 연다
document.addEventListener('click', e=>{
  const b=e.target.closest&&e.target.closest('.legend-add'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  openLegend(b.dataset.edit, true);
});
// 위인전 목차 이름 클릭 → 해당 인물 카드로 이동
document.addEventListener('click', e=>{
  const b=e.target.closest&&e.target.closest('.toc-name'); if(!b||KIND!=='heroes') return;
  PAGE = FLAT ? +b.dataset.i : (+b.dataset.i)*2;
  buildCard(); updateMeta(); hideHint();
});
// KBO 첫 장 순위/나의팀 탭 전환
document.addEventListener('click', e=>{
  const tb=e.target.closest&&e.target.closest('.kbs-tab'); if(!tb) return;
  const body=document.getElementById('kbsBody'); if(!body || body.dataset.cur===tb.dataset.tab) return;
  tb.parentElement.querySelectorAll('.kbs-tab').forEach(x=>x.classList.toggle('on', x===tb));
  body.dataset.cur=tb.dataset.tab;
  body.innerHTML = tb.dataset.tab==='rank' ? kbsRankHTML() : kbsMyteamHTML();
});

window.addEventListener('hashchange', route);
Promise.all([loadImgSet(), loadCityNotes(), loadLegendNotes()]).then(route);   // 사진 목록 + 도시 메모 + 레전드 이력 로드 후 렌더

// 서비스워커
if('serviceWorker' in navigator){
  const hadController = !!navigator.serviceWorker.controller;   // 첫 방문(최초 제어권 획득)엔 새로고침 안 함
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', ()=>{
    if(!hadController || refreshing) return;
    refreshing = true; location.reload();                       // 새 버전 활성화 시 자동 새로고침
  });
  navigator.serviceWorker.register('sw.js').then(reg=>{
    reg.update();
    setInterval(()=>reg.update(), 60*1000);                      // 주기적으로 새 버전 확인
  }).catch(()=>{});
}
