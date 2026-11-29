/* 부동산쟁이 꿀팁 자료실 공용 스크립트 */
(function(){
  // 만원 단위 숫자를 "2억 6,000만" 형태로
  function man(n, opt){
    opt = opt || {};
    if (n === null || n === undefined || isNaN(n)) return '-';
    var neg = n < 0; n = Math.round(Math.abs(n));
    var eok = Math.floor(n / 10000), rest = n % 10000, s = '';
    if (eok) s += eok.toLocaleString('ko-KR') + '억';
    if (rest) s += (eok ? ' ' : '') + rest.toLocaleString('ko-KR') + '만';
    if (!s) s = '0';
    s += opt.won === false ? '' : (rest || eok ? ' 원' : '원');
    return (neg ? '−' : (opt.sign && n ? '+' : '')) + s;
  }
  function pct(x, d){ if (!isFinite(x)) return '-'; return (Math.round(x * Math.pow(10, d||0) * 100) / Math.pow(10, d||0)).toLocaleString('ko-KR') + '%'; }
  function num(id){ var el = document.getElementById(id); if (!el) return 0; var v = String(el.value).replace(/[^0-9.\-]/g, ''); return v === '' ? 0 : parseFloat(v); }
  function $(s, r){ return (r||document).querySelector(s); }
  function $$(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }

  // 저장(이 휴대폰에만)
  var KEY = 'bdsj-tips:' + location.pathname.split('/').pop();
  function load(){ try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch(e){ return {}; } }
  function save(obj){ try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch(e){} }

  // 입력칸 자동 저장/복원 (data-keep 붙은 input/select/textarea)
  function keepInputs(onChange){
    var st = load();
    $$('[data-keep]').forEach(function(el){
      var k = el.id || el.name;
      if (st[k] !== undefined){ if (el.type === 'checkbox') el.checked = !!st[k]; else el.value = st[k]; }
      el.addEventListener('input', function(){ var s = load(); s[k] = el.type === 'checkbox' ? el.checked : el.value; save(s); onChange && onChange(); });
      el.addEventListener('change', function(){ var s = load(); s[k] = el.type === 'checkbox' ? el.checked : el.value; save(s); onChange && onChange(); });
    });
  }
  function resetInputs(){ try { localStorage.removeItem(KEY); } catch(e){} location.reload(); }

  // 세그먼트 버튼 (data-seg="name")
  function seg(name, onChange){
    var box = document.querySelector('[data-seg="' + name + '"]'); if (!box) return function(){ return null; };
    var st = load(), cur = st['seg:' + name];
    var btns = $$('button', box);
    function set(v){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); }); cur = v; var s = load(); s['seg:' + name] = v; save(s); }
    if (!cur || !btns.some(function(b){ return b.dataset.v === cur; })) cur = (btns.filter(function(b){ return b.getAttribute('aria-pressed') === 'true'; })[0] || btns[0]).dataset.v;
    set(cur);
    btns.forEach(function(b){ b.type = 'button'; b.addEventListener('click', function(){ set(b.dataset.v); onChange && onChange(); }); });
    return function(){ return cur; };
  }

  // 원리금균등 연간 상환액 계수
  function annualPay(principal, ratePct, years){
    var i = ratePct / 100 / 12, n = years * 12;
    if (i === 0) return principal / years;
    return principal * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1) * 12;
  }

  // 양도세 기본세율 (과세표준 만원) → 세액(만원), 지방소득세 별도
  function basicTax(base){
    var b = [[1400,.06,0],[5000,.15,126],[8800,.24,576],[15000,.35,1544],[30000,.38,1994],[50000,.40,2594],[100000,.42,3594],[Infinity,.45,6594]];
    if (base <= 0) return 0;
    for (var k = 0; k < b.length; k++) if (base <= b[k][0]) return base * b[k][1] - b[k][2];
    return 0;
  }

  // 숫자 입력칸: 천 단위 쉼표 표시
  function commaInputs(){
    $$('input[data-money]').forEach(function(el){
      function fmt(){ var raw = el.value.replace(/[^0-9]/g, ''); if (raw === '') return; var pos = el.value.length - el.selectionStart; el.value = parseInt(raw, 10).toLocaleString('ko-KR'); try { el.setSelectionRange(el.value.length - pos, el.value.length - pos); } catch(e){} }
      el.setAttribute('inputmode', 'numeric');
      el.addEventListener('input', fmt); fmt();
    });
  }

  window.T = { man: man, pct: pct, num: num, $: $, $$: $$, load: load, save: save, keepInputs: keepInputs, resetInputs: resetInputs, seg: seg, annualPay: annualPay, basicTax: basicTax, commaInputs: commaInputs };

  document.addEventListener('DOMContentLoaded', function(){
    commaInputs();
    $$('[data-reset]').forEach(function(b){ b.addEventListener('click', function(){ resetInputs(); }); });
    $$('[data-print]').forEach(function(b){ b.addEventListener('click', function(){ window.print(); }); });
  });
})();
