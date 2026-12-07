/* ===== Khoá ứng dụng bằng mã PIN (lớp che cơ bản, KHÔNG mã hoá dữ liệu) ===== */
(function(){
  const LKEY = 'tet-lock', SKEY = 'tet-unlocked', LEN = 6;
  function getLock(){ try{ return JSON.parse(localStorage.getItem(LKEY)||'null'); }catch(e){ return null; } }
  async function hashPin(pin){
    const data = new TextEncoder().encode('vt-pin:'+pin);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  window.VTLock = {
    enabled(){ const l = getLock(); return !!(l && l.hash); },
    async set(pin){ localStorage.setItem(LKEY, JSON.stringify({ hash: await hashPin(pin) })); sessionStorage.setItem(SKEY,'1'); },
    clear(){ localStorage.removeItem(LKEY); }
  };

  const lock = getLock();
  if(!lock || !lock.hash) return;                      // chưa đặt PIN
  if(sessionStorage.getItem(SKEY) === '1') return;      // đã mở khoá phiên này

  // Ẩn nội dung trang cho tới khi mở khoá (tránh lộ thoáng qua)
  const st = document.createElement('style');
  st.textContent = 'body>*{visibility:hidden!important}#__lock{visibility:visible!important}';
  (document.head || document.documentElement).appendChild(st);

  function build(){
    const ov = document.createElement('div');
    ov.id = '__lock';
    ov.style.cssText = 'position:fixed;inset:0;z-index:999999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:linear-gradient(160deg,#C8102E,#E0506B);color:#fff;font-family:system-ui,-apple-system,sans-serif;';
    ov.innerHTML =
      '<div style="font-size:44px">🔒</div>'+
      '<div style="font-weight:800;font-size:21px">Nhập mã PIN</div>'+
      '<div id="__lkd" style="display:flex;gap:12px;margin:2px 0"></div>'+
      '<div id="__lke" style="height:18px;font-size:13px;opacity:.95"></div>'+
      '<div id="__lkp" style="display:grid;grid-template-columns:repeat(3,68px);gap:14px"></div>';
    document.body.appendChild(ov);
    let pin = '';
    const dd = ov.querySelector('#__lkd'), ee = ov.querySelector('#__lke'), pp = ov.querySelector('#__lkp');
    const draw = ()=>{ dd.innerHTML = Array.from({length:LEN},(_,i)=>'<span style="width:14px;height:14px;border-radius:50%;border:2px solid #fff;display:inline-block;background:'+(i<pin.length?'#fff':'transparent')+'"></span>').join(''); };
    draw();
    ['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(k=>{
      if(!k){ pp.appendChild(document.createElement('div')); return; }
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = k;
      b.style.cssText = 'height:68px;border-radius:50%;border:none;background:rgba(255,255,255,.2);color:#fff;font-size:23px;font-weight:700;cursor:pointer';
      b.onclick = ()=>{
        if(k === '⌫'){ pin = pin.slice(0,-1); ee.textContent=''; draw(); return; }
        if(pin.length >= LEN) return;
        pin += k; draw();
        if(pin.length === LEN){
          hashPin(pin).then(h=>{
            if(h === lock.hash){ sessionStorage.setItem(SKEY,'1'); ov.remove(); st.remove(); }
            else { ee.textContent = 'Sai mã PIN, thử lại'; pin=''; draw(); }
          });
        }
      };
      pp.appendChild(b);
    });
  }
  if(document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
