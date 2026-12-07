/* ===== Ví Tiền — dữ liệu & hàm dùng chung ===== */
const KEY = 'tet-money-v1';

const CATS = {
  expense: [
    {id:'sam-tet',  name:'Sắm Tết',   em:'🛒', color:'#C8102E'},
    {id:'bieu-qua', name:'Biếu quà',  em:'🎁', color:'#E08A1E'},
    {id:'li-xi',    name:'Lì xì cho', em:'🧧', color:'#D4356B'},
    {id:'an-uong',  name:'Ăn uống',   em:'🍲', color:'#1C8C5A'},
    {id:'di-lai',   name:'Đi lại',    em:'🚗', color:'#3B6FE0'},
    {id:'khac',     name:'Khác',      em:'✨', color:'#7A5AF8'},
  ],
  income: [
    {id:'li-xi-nhan', name:'Lì xì nhận', em:'🧧', color:'#1C8C5A'},
    {id:'thu-khac',   name:'Thu khác',   em:'💰', color:'#E08A1E'},
  ]
};
const ALLCAT = {};
[...CATS.expense, ...CATS.income].forEach(c => ALLCAT[c.id] = c);

function load(){
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ d = {}; }
  if (!d || typeof d !== 'object') d = {};
  const w  = (d.work && typeof d.work === 'object') ? d.work : {};
  const wp = (w.profile && typeof w.profile === 'object') ? w.profile : {};
  const wl = (w.leave && typeof w.leave === 'object') ? w.leave : {};
  const ws = (w.salary && typeof w.salary === 'object') ? w.salary : {};
  const h  = (d.house && typeof d.house === 'object') ? d.house : {};
  return {
    tx: Array.isArray(d.tx) ? d.tx : [],
    budget: d.budget || 0,
    threshold: d.threshold || 80,
    savings: (d.savings && Array.isArray(d.savings.deposits))
      ? { deposits: d.savings.deposits }
      : { deposits: [] },
    work: {
      profile: {
        name: wp.name || '', title: wp.title || '', company: wp.company || '',
        dept: wp.dept || '', empId: wp.empId || '', startDate: wp.startDate || ''
      },
      leave:  { annual: wl.annual || 12, items: Array.isArray(wl.items) ? wl.items : [] },
      salary: { items: Array.isArray(ws.items) ? ws.items : [] }
    },
    house: { items: Array.isArray(h.items) ? h.items : [] }
  };
}
function saveDB(db){ localStorage.setItem(KEY, JSON.stringify(db)); }

const fmt = n => new Intl.NumberFormat('vi-VN').format(Math.round(n || 0)) + ' ₫';
const sum = arr => arr.reduce((s, t) => s + t.amount, 0);
function groupDigits(s){ s = (s||'').replace(/\D/g,''); return s ? new Intl.NumberFormat('vi-VN').format(+s) : ''; }
function esc(s){ return (s||'').replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])); }

/* ===== Chế độ tối ===== */
function currentTheme(){ try{ return localStorage.getItem('tet-theme')==='dark' ? 'dark' : 'light'; }catch(e){ return 'light'; } }
function applyTheme(t){
  document.documentElement.setAttribute('data-theme', t);
  const b = document.getElementById('themeBtn');
  if (b) b.textContent = t==='dark' ? '☀️' : '🌙';
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', t==='dark' ? '#15100F' : '#C8102E');
}
function toggleTheme(){
  const t = currentTheme()==='dark' ? 'light' : 'dark';
  try{ localStorage.setItem('tet-theme', t); }catch(e){}
  applyTheme(t);
}
applyTheme(currentTheme());

function toast(msg){
  let t = document.getElementById('__toast');
  if (!t){
    t = document.createElement('div'); t.id = '__toast';
    t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%) translateY(20px);'+
      'background:#2A1012;color:#fff;padding:11px 20px;border-radius:30px;font-size:14px;font-weight:700;'+
      'box-shadow:0 8px 20px rgba(0,0,0,.3);opacity:0;transition:.3s;z-index:999;pointer-events:none;';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  requestAnimationFrame(()=>{ t.style.opacity='1'; t.style.transform='translateX(-50%) translateY(0)'; });
  clearTimeout(t._h);
  t._h = setTimeout(()=>{ t.style.opacity='0'; t.style.transform='translateX(-50%) translateY(20px)'; }, 1800);
}

/* ===== Popup xác nhận dùng chung ===== */
function confirmBox(message, onOk, opt){
  opt = opt || {};
  const ov = document.createElement('div');
  ov.className = 'cfm-overlay';
  ov.innerHTML =
    '<div class="cfm-box" role="dialog" aria-modal="true">'+
      '<div class="cfm-emoji">'+(opt.emoji||'⚠️')+'</div>'+
      '<div class="cfm-title">'+esc(opt.title||'Xác nhận')+'</div>'+
      '<div class="cfm-msg">'+esc(message||'')+'</div>'+
      '<div class="cfm-actions">'+
        '<button type="button" class="cfm-cancel">'+esc(opt.cancel||'Huỷ')+'</button>'+
        '<button type="button" class="cfm-ok'+(opt.danger?' danger':'')+'">'+esc(opt.ok||'Đồng ý')+'</button>'+
      '</div>'+
    '</div>';
  document.body.appendChild(ov);
  requestAnimationFrame(()=>ov.classList.add('show'));
  function close(){ ov.classList.remove('show'); setTimeout(()=>ov.remove(), 200); document.removeEventListener('keydown', onKey); }
  function onKey(e){ if(e.key==='Escape') close(); }
  document.addEventListener('keydown', onKey);
  ov.addEventListener('click', e=>{ if(e.target===ov) close(); });
  ov.querySelector('.cfm-cancel').onclick = close;
  ov.querySelector('.cfm-ok').onclick = ()=>{ close(); if(onOk) onOk(); };
}

/* ===== Dropdown tuỳ biến (style theo app) ===== */
function enhanceSelect(sel){
  if(!sel || sel.dataset.enh) return;
  sel.dataset.enh = '1';
  const wrap = document.createElement('div'); wrap.className = 'sel';
  sel.parentNode.insertBefore(wrap, sel);
  wrap.appendChild(sel);
  sel.classList.add('sel-native');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sel-btn';
  const list = document.createElement('div'); list.className = 'sel-list';
  wrap.appendChild(btn); wrap.appendChild(list);
  function render(){
    const o = sel.options[sel.selectedIndex];
    btn.innerHTML = '<span>'+esc(o?o.textContent:'')+'</span><i class="sel-ch">▾</i>';
  }
  function buildList(){
    list.innerHTML = '';
    Array.from(sel.options).forEach(o=>{
      const it = document.createElement('div');
      it.className = 'sel-opt'+(o.value===sel.value?' on':'');
      it.textContent = o.textContent;
      it.onclick = ()=>{ sel.value = o.value; render(); close(); sel.dispatchEvent(new Event('input',{bubbles:true})); sel.dispatchEvent(new Event('change',{bubbles:true})); };
      list.appendChild(it);
    });
  }
  const host = wrap.closest('.card');
  function open(){ buildList(); wrap.classList.add('open'); if(host){ host.style.position='relative'; host.style.zIndex='60'; } }
  function close(){ wrap.classList.remove('open'); if(host) host.style.zIndex=''; }
  btn.onclick = (e)=>{ e.stopPropagation(); wrap.classList.contains('open') ? close() : open(); };
  document.addEventListener('click', e=>{ if(!wrap.contains(e.target)) close(); });
  sel.addEventListener('change', render);
  render();
}

/* ===== Lịch chọn ngày tuỳ biến (style theo app) ===== */
function enhanceDate(inp){
  if(!inp || inp.dataset.enh) return;
  inp.dataset.enh = '1';
  const wrap = document.createElement('div'); wrap.className = 'sel dt';
  inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
  inp.classList.add('sel-native');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sel-btn dt-btn';
  const pop = document.createElement('div'); pop.className = 'sel-list dt-pop';
  wrap.appendChild(btn); wrap.appendChild(pop);
  let view, mode;
  const DOW = ['T2','T3','T4','T5','T6','T7','CN'];
  const MON = ['Th 1','Th 2','Th 3','Th 4','Th 5','Th 6','Th 7','Th 8','Th 9','Th 10','Th 11','Th 12'];
  function parse(v){ if(!v) return null; const p=v.split('-').map(Number); return new Date(p[0],p[1]-1,p[2]); }
  function fmtBtn(){
    const d = parse(inp.value);
    btn.innerHTML = '<span>'+(d?('Ngày '+d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()):'Chọn ngày')+'</span><i class="sel-ch">📅</i>';
  }
  function build(){ mode==='years' ? buildYears() : mode==='months' ? buildMonths() : buildDays(); }
  function buildDays(){
    const today = new Date(); today.setHours(0,0,0,0);
    const sel = parse(inp.value);
    const y = view.getFullYear(), m = view.getMonth();
    const startDow = (new Date(y,m,1).getDay()+6)%7;
    const days = new Date(y,m+1,0).getDate();
    let h = '<div class="dt-head"><button type="button" class="dt-nav" data-n="-1">‹</button>'+
      '<button type="button" class="dt-title">Tháng '+(m+1)+' / '+y+'</button>'+
      '<button type="button" class="dt-nav" data-n="1">›</button></div>'+
      '<div class="dt-grid dt-dow">'+DOW.map(d=>'<span>'+d+'</span>').join('')+'</div>'+
      '<div class="dt-grid dt-days">';
    for(let i=0;i<startDow;i++) h += '<span></span>';
    for(let d=1;d<=days;d++){
      const cur = new Date(y,m,d);
      const on = sel && sel.getFullYear()===y && sel.getMonth()===m && sel.getDate()===d;
      const td = cur.getTime()===today.getTime();
      h += '<button type="button" class="dt-day'+(on?' on':'')+(td?' today':'')+'" data-d="'+d+'">'+d+'</button>';
    }
    for(let i=startDow+days;i<42;i++) h += '<span></span>';
    h += '</div>';
    pop.innerHTML = h;
    pop.querySelector('.dt-title').onclick = (e)=>{ e.stopPropagation(); mode='months'; build(); };
    pop.querySelectorAll('.dt-nav').forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); view.setMonth(view.getMonth()+(+b.dataset.n)); build(); });
    pop.querySelectorAll('.dt-day').forEach(b=>b.onclick=()=>{
      const mm = ('0'+(view.getMonth()+1)).slice(-2), dd = ('0'+b.dataset.d).slice(-2);
      inp.value = view.getFullYear()+'-'+mm+'-'+dd;
      fmtBtn(); close(); inp.dispatchEvent(new Event('input',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true}));
    });
  }
  function buildMonths(){
    const y = view.getFullYear();
    const sel = parse(inp.value), tn = new Date();
    let h = '<div class="dt-head"><button type="button" class="dt-nav" data-n="-1">‹</button>'+
      '<button type="button" class="dt-title">'+y+'</button>'+
      '<button type="button" class="dt-nav" data-n="1">›</button></div>'+
      '<div class="dt-grid dt-months">';
    for(let mo=0;mo<12;mo++){
      const on = sel && sel.getFullYear()===y && sel.getMonth()===mo;
      const now = tn.getFullYear()===y && tn.getMonth()===mo;
      h += '<button type="button" class="dt-mon'+(on?' on':'')+(now?' today':'')+'" data-m="'+mo+'">'+MON[mo]+'</button>';
    }
    h += '</div>';
    pop.innerHTML = h;
    pop.querySelector('.dt-title').onclick = (e)=>{ e.stopPropagation(); mode='years'; build(); };
    pop.querySelectorAll('.dt-nav').forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); view.setFullYear(view.getFullYear()+(+b.dataset.n)); buildMonths(); });
    pop.querySelectorAll('.dt-mon').forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); view.setDate(1); view.setMonth(+b.dataset.m); mode='days'; build(); });
  }
  function buildYears(){
    const y = view.getFullYear(), start = y - 7;
    const sel = parse(inp.value), curY = new Date().getFullYear();
    let h = '<div class="dt-head"><button type="button" class="dt-nav" data-n="-12">‹</button>'+
      '<b>'+start+' – '+(start+11)+'</b>'+
      '<button type="button" class="dt-nav" data-n="12">›</button></div>'+
      '<div class="dt-grid dt-years">';
    for(let i=0;i<12;i++){
      const yr = start+i;
      const on = sel && sel.getFullYear()===yr;
      h += '<button type="button" class="dt-yr'+(on?' on':'')+(yr===curY?' today':'')+(yr>curY?' dim':'')+'" data-y="'+yr+'">'+yr+'</button>';
    }
    h += '</div>';
    pop.innerHTML = h;
    pop.querySelectorAll('.dt-nav').forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); view.setFullYear(view.getFullYear()+(+b.dataset.n)); buildYears(); });
    pop.querySelectorAll('.dt-yr').forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); view.setFullYear(+b.dataset.y); mode='months'; build(); });
  }
  const host = wrap.closest('.card');
  function open(){ view = parse(inp.value)||new Date(); view.setDate(1); mode='days'; build(); wrap.classList.add('open'); if(host){ host.style.position='relative'; host.style.zIndex='60'; } }
  function close(){ wrap.classList.remove('open'); if(host) host.style.zIndex=''; }
  btn.onclick = (e)=>{ e.stopPropagation(); wrap.classList.contains('open') ? close() : open(); };
  document.addEventListener('click', e=>{ if(!wrap.contains(e.target)) close(); });
  inp.addEventListener('change', fmtBtn);
  fmtBtn();
}
