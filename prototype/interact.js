// 프로토타입 전용: 화면 안의 선택 요소(칩·시간·체크·정렬·라디오 카드·인원·예산 슬라이더)를 눌리게 한다.
// 화면 원본(.dc.html)은 바꾸지 않고, 프로토타입 index.html이 각 화면을 열 때 붙인다.
// 버튼별 동작: go = 이동할 화면, back = 이전 화면, toast = 제자리 완료 안내(해요체 한 줄), hide = 숨길 요소
var ACT = {
  'S01-login': {'나중에 하기': {back: 1}},
  'S02-invite': {'링크 복사': {toast: '초대 링크를 복사했어요'}, '카카오톡으로 공유': {go: 'S05-status', toast: '카카오톡으로 초대 링크를 보냈어요'}},
  'S03-loc': {'현재 위치로 설정': {go: 'S03-login', toast: '출발 위치를 현재 위치로 정했어요'}},
  'S03-loc-result': {'*lrow': {go: 'S03-login'}, '검색어 지우기': {go: 'S03-loc'}},
  'S05-login': {'불참 알리기': {go: 'S10-absent-confirm'}},
  'S05-member': {'불참 알리기': {go: 'S10-absent-confirm'}},
  'S05-noalert': {'불참 알리기': {go: 'S10-absent-confirm'}},
  'S06-when': {'바꾸기': {back: 1, toast: '날짜·시간·인원을 바꿨어요'}},
  'S07-when': {'바꾸기': {back: 1, toast: '날짜·시간·인원을 바꿨어요'}},
  'S07-who': {'4명으로 바꾸기': {back: 1, toast: '4명으로 바꿨어요'}},
  'S07-list': {'*cond-b': {go: 'S07-when'}, '*sort': {go: 'S07-sort'}, '더 보기': {toast: '식당 5곳을 더 불러왔어요'}},
  'S07-map': {'*cond-b': {go: 'S07-when'}, '닫기': {hide: '.sheet'}},
  'S10-absent-confirm': {'불참 알리기': {go: 'S00-home', toast: '불참을 알렸어요. 주최자에게 알림이 가요'}, '참석 유지': {back: 1}},
  'S10-cancel': {'예약 취소': {go: 'S00-home', toast: '예약을 취소했어요'}, '예약 유지': {back: 1}},
  'S10-summary': {'길찾기': {toast: '지도 앱에서 길찾기를 열어요'}, '캘린더에 추가': {toast: '캘린더에 추가했어요'}, '날짜·시간 변경': {go: 'S10-date'}, '예약 취소': {go: 'S10-cancel'}},
  'S11-vote': {'다른 식당 더 보기': {go: 'S11-more'}, '고르기 완료': {go: 'S12-voted', toast: '{picked}'}, '다 괜찮아요': {go: 'S12-voted', toast: '"다 괜찮아요"로 답했어요'}},
  'S11-more': {'다른 식당 더 보기': {toast: '더 볼 식당이 없어요'}, '고르기 완료': {go: 'S12-voted', toast: '{picked}'}},
  'N01-vote': {'식당 고르기': {go: 'S06-areas'}},
  'N01-zero': {'조건 조정하기': {go: 'S06-zero'}},
  'N02-booked': {'모임 보기': {go: 'S10-summary'}},
  'N03-changed': {'모임 보기': {go: 'S10-summary'}},
  'N04-absent': {'선택하기': {go: 'S10-absent'}},
  'N05-result': {'결과 보기': {go: 'S13-result'}},
  'W08-detail': {'이 식당으로 정하기': {toast: '모바일에서 예약을 이어서 할 수 있어요'}}
};
function showToast(d, text){
  if (!d || !text) return;
  var old = d.querySelector('.ia-toast'); if (old) old.remove();
  var host = d.querySelector('.scr') || d.body;
  var t = d.createElement('div'); t.className = 'ia-toast'; t.setAttribute('role', 'status'); t.textContent = text;
  t.style.cssText = 'position:fixed;left:50%;bottom:' + ((d.querySelector('footer.cta') ? 120 : 56)) + 'px;transform:translate(-50%,8px);max-width:calc(100% - 32px);box-sizing:border-box;padding:12px 18px;border-radius:12px;background:rgba(26,28,32,.92);color:#fff;font-size:14px;font-weight:500;line-height:1.45;text-align:center;z-index:999;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;word-break:keep-all';
  host.appendChild(t);
  requestAnimationFrame(function(){ t.style.opacity = '1'; t.style.transform = 'translate(-50%,0)'; });
  setTimeout(function(){ t.style.opacity = '0'; setTimeout(function(){ t.remove(); }, 250); }, 2200);
}
function attachInteract(d, go){
  if (d.__ia) return; d.__ia = 1;
  var key = decodeURIComponent((d.location.pathname.split('/').pop() || '')).replace('.dc.html', '');
  var acts = ACT[key] || {};
  function run(a){
    if (a.hide) { [].forEach.call(d.querySelectorAll(a.hide), function(x){ x.style.display = 'none'; }); }
    var msg = a.toast;
    // pick: 고른 카드 이름에 따라 다른 화면으로 간다 (투표 결과에서 마감된 1위를 고른 경우 등)
    if (a.pick) { var pv = d.querySelector('.card.vr.on .vr-name'); var to = pv && a.pick[pv.textContent.trim()]; if (to) a = {go: to}; }
    if (msg === '{picked}') { var np = d.querySelectorAll('button.vc-pick[aria-checked="true"]').length; msg = np ? np + '곳을 골랐어요' : '고르기를 마쳤어요'; }
    if (a.go) { go && go(a.go, msg); return; }
    if (a.back) { go && go('back', msg); return; }
    if (msg) showToast(d, msg);
  }
  var CK = '<svg class="ic s" aria-hidden="true"><use href="#i-check"/></svg>';
  var CKM = '<svg class="ic m" aria-hidden="true"><use href="#i-check"/></svg>';
  function setChip(el, on){ el.classList.toggle('on', on); el.setAttribute('aria-pressed', on);
    var ic = el.querySelector(':scope > svg.ic'); if (on && !ic) el.insertAdjacentHTML('afterbegin', CK); if (!on && ic && !el.querySelector('use[href="#i-down"]')) ic.remove(); }
  d.addEventListener('click', function(e){
    var t = e.target;
    var an = t.closest('a[href]');
    if (an) {
      // 링크 중 ACT에 적힌 것만 동작을 붙인다. "3곳 고르기 완료"처럼 앞에 붙는 수는 떼고 찾는다
      var at = (an.textContent || '').trim().replace(/^\d+곳 /, ''), aa = acts[at];
      if (aa && aa.go) { e.preventDefault(); e.stopPropagation(); run(aa); }
      return;
    }
    var el = t.closest('button, .lrow, .kt-btn, [role=button]');
    if (el) {
      var txt = (el.textContent || '').trim(), lab = el.getAttribute('aria-label') || '';
      var a = acts[txt] || acts[lab];
      if (!a) { for (var k in acts) if (k[0] === '*' && el.classList.contains(k.slice(1))) { a = acts[k]; break; } }
      if (a) { e.preventDefault(); e.stopPropagation(); run(a); return; }
      if (el.classList.contains('ib') && !el.getAttribute('data-nav') && /뒤로|돌아가기/.test(lab)) { e.preventDefault(); go && go('back'); return; }
    }
    var chip = t.closest('button.chip');
    if (chip && !chip.querySelector('use[href="#i-down"]')) {
      var label = chip.textContent.trim();
      if (label === '알레르기 있음' && go) { go(chip.classList.contains('on') ? 'S04-conditions' : 'S04-allergy'); return; }
      var on = !chip.classList.contains('on');
      if (label === '상관없음' || label === '없음') { [].forEach.call(chip.parentNode.querySelectorAll('button.chip'), function(c){ setChip(c, false); }); }
      setChip(chip, on); return;
    }
    var slot = t.closest('button.slot');
    if (slot && !slot.disabled && !slot.classList.contains('off')) {
      [].forEach.call(slot.parentNode.querySelectorAll('.slot'), function(s){ s.classList.remove('on'); var i = s.querySelector('svg.ic'); if (i) i.remove(); });
      slot.classList.add('on'); slot.insertAdjacentHTML('afterbegin', CK);
      // 예약 시간 시트: 고른 시간을 버튼에 적고, 누르면 예약 확인으로 간다
      var tt = d.getElementById('t-t');
      if (tt) {
        var sh = tt.closest('.sht'), cta = sh && sh.querySelector('.btn.pri');
        if (cta) {
          var time = slot.textContent.trim(), nb = d.createElement('a');
          nb.className = 'btn md block pri'; nb.href = 'S09-booking.dc.html'; nb.textContent = time + '으로 예약하기';
          cta.replaceWith(nb);
        }
      }
      return;
    }
    var opt = t.closest('button.opt-r');
    if (opt) {
      var multi = !!opt.closest('[data-multi]');
      var list = opt.parentNode.querySelectorAll('button.opt-r');
      var turnOn = !opt.classList.contains('on');
      if (!multi) [].forEach.call(list, function(o){ o.classList.remove('on'); var i = o.querySelector('svg.ic'); if (i) i.remove(); });
      if (turnOn || !multi) { opt.classList.add('on'); opt.insertAdjacentHTML('beforeend', CKM); } else { opt.classList.remove('on'); var i2 = opt.querySelector('svg.ic'); if (i2) i2.remove(); }
      return;
    }
    // 식당 고르기 카드: 카드 전체가 고르기 버튼이다
    var vp = t.closest('button.vc-pick');
    if (vp) {
      var on3 = vp.getAttribute('aria-checked') !== 'true';
      vp.setAttribute('aria-checked', on3);
      var s3 = vp.querySelector('.sel'); if (s3) { s3.classList.toggle('on', on3); s3.innerHTML = on3 ? CK : ''; }
      var c3 = vp.closest('.rc'); if (c3) c3.classList.toggle('on', on3);
      var n3 = d.querySelectorAll('button.vc-pick[aria-checked="true"]').length, done3 = d.querySelector('footer .btn.pri');
      if (done3 && /고르기 완료/.test(done3.textContent)) done3.textContent = n3 ? n3 + '곳 고르기 완료' : '고르기 완료';
      return;
    }
    // 만날 지역 카드: 카드(식당 링크 줄 제외)를 누르면 그 지역으로 바꾼다
    var ah = t.closest('button.ar-pick');
    if (ah) {
      [].forEach.call(d.querySelectorAll('.card.ar'), function(c){ c.classList.remove('on'); var h = c.querySelector('button.ar-pick'); if (h) h.setAttribute('aria-checked', 'false'); var s = c.querySelector('.sel'); if (s) { s.classList.remove('on'); s.innerHTML = ''; } });
      var ca = ah.closest('.card.ar'); ca.classList.add('on'); ah.setAttribute('aria-checked', 'true');
      var sa = ah.querySelector('.sel'); if (sa) { sa.classList.add('on'); sa.innerHTML = CK; }
      return;
    }
    var sel = t.closest('button.sel');
    if (sel) {
      var on2 = !sel.classList.contains('on');
      sel.classList.toggle('on', on2); sel.setAttribute('aria-pressed', on2); sel.innerHTML = on2 ? CK : '';
      var card = sel.closest('.rc'); if (card) card.classList.toggle('on', on2);
      var n = d.querySelectorAll('button.sel.on').length, done = d.querySelector('footer .btn.pri');
      if (done && /고르기 완료/.test(done.textContent)) done.textContent = n ? n + '곳 고르기 완료' : '고르기 완료';
      return;
    }
    var rcard = t.closest('button.card');
    if (rcard && rcard.querySelector('.sel')) {
      [].forEach.call(rcard.parentNode.querySelectorAll(':scope > button.card'), function(c){ c.classList.remove('on'); c.setAttribute('aria-pressed', 'false'); var s = c.querySelector('.sel'); s.classList.remove('on'); s.innerHTML = ''; });
      rcard.classList.add('on'); rcard.setAttribute('aria-pressed', 'true'); var s2 = rcard.querySelector('.sel'); s2.classList.add('on'); s2.innerHTML = CK; return;
    }
    var rb = t.closest('button.rbtn');
    if (rb) {
      var box = rb.parentNode.querySelector('.n'); if (!box) return;
      var v = parseInt(box.textContent, 10) || 0, up = /늘리기/.test(rb.getAttribute('aria-label') || '');
      v = Math.max(2, Math.min(12, v + (up ? 1 : -1))); box.textContent = v + '명'; return;
    }
    var pin = t.closest('button.pin');
    if (pin) { [].forEach.call(d.querySelectorAll('button.pin'), function(p){ p.classList.remove('on'); }); pin.classList.add('on');
      var sh = d.querySelector('.sheet'); if (sh) sh.style.display = ''; return; }
    var chk = t.closest('.chk');
    if (chk) { chk.classList.toggle('off'); return; }
    var sb = t.closest('.sht button.btn');
    if (sb) {
      if (/초기화/.test(sb.textContent)) { [].forEach.call(sb.closest('.sht').querySelectorAll('button.chip'), function(c){ setChip(c, false); }); return; }
      go && go('back');
      return;
    }
  }, true);
  d.addEventListener('input', function(e){
    var r = e.target; if (!r.classList || !r.classList.contains('rng')) return;
    var v = +r.value, min = +r.min, max = +r.max, p = (v - min) / (max - min) * 100;
    r.style.setProperty('--p', p + '%');
    var txt = v >= max ? '상관없음' : v + '만원 이하';
    r.setAttribute('aria-valuetext', txt);
    var sec = r.closest('section') || d; var val = sec.querySelector('.sl-val'); if (val) val.textContent = txt;
    var ticks = sec.querySelectorAll('.sl-ticks2 span'); [].forEach.call(ticks, function(s, i){ s.classList.toggle('on', i === v - min); });
  });
}
