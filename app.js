/* 2027 대학 입학 도우미 — app logic
 * 모든 계산은 브라우저 안에서만 이루어지고, 저장은 localStorage에만 합니다.
 * 서버 전송(fetch/XHR)·외부 분석 도구·광고 스크립트는 이 앱에 없습니다.
 */
(function () {
  'use strict';

  const D = window.APP_DATA;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const KEYS = {
    score: 'ca27.score',
    filters: 'ca27.filters',
    calc: 'ca27.calc',
    housing: 'ca27.housing',
    income: 'ca27.income',
    checklist: 'ca27.checklist',
    guide: 'ca27.guideHidden'
  };

  const BAND_LABEL = { '기초': '기초·차상위', '가': '가', '나': '나', '다': '다', '라': '라', '마': '마' };
  const HOUSEHOLD_LABEL = { multi12: '다자녀 첫째·둘째', multi3: '다자녀 셋째 이상', general: '일반 가구' };

  /* ---------------- storage ---------------- */
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가 환경 무시 */ }
  }

  /* ---------------- format ---------------- */
  function round1(n) { return Math.round(n * 10) / 10; }
  function nf(n) {
    const v = round1(n);
    return v.toLocaleString('ko-KR', { maximumFractionDigits: 1 });
  }
  function won(n) { return nf(n) + '만 원'; }

  /* ---------------- state ---------------- */
  const state = {
    score: load(KEYS.score, 86),
    filters: load(KEYS.filters, { region: '전체', cat: '전체', q: '' }),
    calc: load(KEYS.calc, { univ: '숭실대학교', type: 'private', tuition: 432, household: 'multi12', band: '나', applied: '' }),
    housing: load(KEYS.housing, { on: false, housing: 35, items: { transport: '', food: '', phone: '', supplies: '' } }),
    income: load(KEYS.income, { income: '', asset: '', debt: '', kids: 2 }),
    limit: 12
  };
  if (!state.calc || typeof state.calc !== 'object') state.calc = { univ: '', type: 'private', tuition: 432, household: 'multi12', band: '나', applied: '' };
  if (!state.calc.band || !D.grants[state.calc.household] || !(state.calc.band in D.grants[state.calc.household])) {
    state.calc.band = '나'; state.calc.household = 'multi12';
  }

  /* 주거·일상생활비 상태 정리 (v1.0.7부터 한 달 생활비는 항목별 입력: 교통비·간식·식비·통신비·교재·생활용품·기타) */
  const LIVING_KEYS = ['transport', 'food', 'phone', 'supplies'];
  function normalizeHousingState(h) {
    const base = { on: false, housing: 35, items: { transport: '', food: '', phone: '', supplies: '' } };
    if (!h || typeof h !== 'object') return base;
    base.on = !!h.on;
    base.housing = h.housing == null ? 35 : Math.max(0, Math.min(300, Number(h.housing) || 0));
    const src = (h.items && typeof h.items === 'object') ? h.items : {};
    LIVING_KEYS.forEach((k) => {
      const n = Number(src[k]);
      base.items[k] = (!isFinite(n) || n <= 0) ? '' : String(round1(Math.min(500, n)));
    });
    return base;
  }
  state.housing = normalizeHousingState(state.housing);

  /* ---------------- 공용 UI ---------------- */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------------- 탭 ---------------- */
  const VIEWS = ['cut', 'calc', 'check'];
  // ① 탭 검색창에 검색어를 입력한 뒤 상단 '장학금 계산' 탭으로 바로 넘어갈 때
  // 검색 결과 첫 대학을 ② 탭에 자동 반영하기 위한 표시 (② 탭을 직접 수정하면 해제)
  let searchHandoff = false;
  // 대학명 없이 등록금을 직접 입력한 경우에는 결과를 그대로 보여줍니다
  let tuitionTouched = false;
  function setView(name, opts) {
    if (VIEWS.indexOf(name) < 0) name = 'cut';
    VIEWS.forEach((v) => {
      const sec = $('#view-' + v);
      const tab = $('#tab-' + v);
      const on = v === name;
      sec.hidden = !on;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });
    if (name === 'calc') applyPendingSearchResult();
    if (!opts || opts.scroll !== false) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => setView(tab.dataset.view));
    tab.addEventListener('keydown', (e) => {
      const i = VIEWS.indexOf(tab.dataset.view);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = VIEWS[(i + (e.key === 'ArrowRight' ? 1 : VIEWS.length - 1)) % VIEWS.length];
        setView(next);
        $('#tab-' + next).focus();
      }
    });
  });

  /* ---------------- ① 입결 참고 ---------------- */
  const scoreRange = $('#scoreRange');
  const scorePill = $('#scorePill');
  const programList = $('#programList');
  const listCount = $('#listCount');
  const emptyMsg = $('#emptyMsg');

  function zoneOf(cut) {
    const diff = state.score - cut;
    if (diff >= 2) return 'free';
    if (diff >= -2) return 'mid';
    return 'hard';
  }
  const ZONE_LABEL = { free: '여유', mid: '적정', hard: '도전' };
  const ZONE_ORDER = { free: 0, mid: 1, hard: 2 };

  function posOf(v) {
    const p = ((v - 50) / 50) * 100;
    return Math.max(0, Math.min(100, p));
  }

  function filteredPrograms() {
    const raw = (state.filters.q || '').trim().toLowerCase();
    const tokens = raw.split(/\s+/).filter(Boolean).map((t) => t.replace(/\s+/g, ''));
    const list = D.programs.filter((p) => {
      const u = D.universities[p.u];
      if (!u) return false;
      if (state.filters.region !== '전체' && u.region !== state.filters.region) return false;
      if (state.filters.cat !== '전체' && p.cat !== state.filters.cat) return false;
      if (tokens.length) {
        const hay = (u.name + p.dept + p.cat + u.region).toLowerCase().replace(/\s+/g, '');
        if (!tokens.every((t) => hay.indexOf(t) >= 0)) return false;
      }
      return true;
    });
    list.sort((a, b) => {
      const za = ZONE_ORDER[zoneOf(a.cut)];
      const zb = ZONE_ORDER[zoneOf(b.cut)];
      if (za !== zb) return za - zb;
      if (b.cut !== a.cut) return b.cut - a.cut;
      return (D.universities[a.u].name + a.dept).localeCompare(D.universities[b.u].name + b.dept, 'ko');
    });
    return list;
  }

  function renderPrograms() {
    const list = filteredPrograms();
    listCount.textContent = list.length + '곳';
    emptyMsg.hidden = list.length > 0;
    programList.hidden = list.length === 0;

    const shown = list.slice(0, state.limit);
    const rest = list.length - shown.length;

    programList.innerHTML = shown.map((p, i) => {
      const u = D.universities[p.u];
      const zone = zoneOf(p.cut);
      const free = u.region === '지방' && u.type === '국립';
      const links = [
        '<a class="prog-link" href="https://www.adiga.kr" target="_blank" rel="noopener noreferrer">어디가(adiga.kr) ↗</a>'
      ];
      if (u.site) {
        links.push('<a class="prog-link" href="' + u.site + '" target="_blank" rel="noopener noreferrer">공식 입학처 ↗</a>');
      }
      return '' +
        '<article class="prog">' +
          '<button class="prog-btn" type="button" data-idx="' + i + '" aria-label="' + u.name + ' ' + p.dept + ' 장학금 계산에 적용">' +
            '<div class="prog-top">' +
              '<div>' +
                '<div class="prog-name">' + u.name + ' ' + p.dept + '</div>' +
                '<div class="prog-meta">전년 70% 컷 <b>' + p.cut + '</b><span class="sep">·</span>모집 ' + p.quota + '명<span class="sep">·</span>학기 ' + nf(p.tuition) + '만 원</div>' +
              '</div>' +
              '<span class="zone ' + zone + '">' + ZONE_LABEL[zone] + '</span>' +
            '</div>' +
            '<div class="meter ' + zone + '">' +
              '<div class="m-track">' +
                '<div class="m-fill" style="width:' + posOf(state.score) + '%"></div>' +
                '<div class="m-tick" style="left:' + posOf(p.cut) + '%"></div>' +
                '<div class="m-me" style="left:' + posOf(state.score) + '%"></div>' +
              '</div>' +
            '</div>' +
          '</button>' +
          '<div class="prog-links">' + links.join('') +
            '<span class="prog-link" style="background:transparent;border-color:transparent;color:#A79E92">' + u.region + ' · ' + p.cat + (free ? ' · 전액장학금 대상' : '') + '</span>' +
          '</div>' +
          '<button class="prog-apply" type="button" data-idx="' + i + '">이 대학으로 장학금 계산하기' +
            '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
        '</article>';
    }).join('') + (rest > 0
      ? '<div class="more-row"><button class="btn ghost small" id="loadMore" type="button">' + rest + '곳 더 보기</button></div>'
      : '');

    currentList = shown;
  }

  programList.addEventListener('click', (e) => {
    if (e.target.closest('#loadMore')) {
      state.limit += 12;
      renderPrograms();
      return;
    }
  });

  let currentList = [];

  function applyProgram(p) {
    const u = D.universities[p.u];
    const free = u.region === '지방' && u.type === '국립';
    searchHandoff = false;
    tuitionTouched = false;
    state.calc.univ = u.name;
    state.calc.type = free ? 'national' : 'private';
    state.calc.tuition = p.tuition;
    state.calc.applied = p.dept + ' · 70% 컷 ' + p.cut + ' · 모집 ' + p.quota + '명';
    state.calc.autoNote = '';
    save(KEYS.calc, state.calc);
    syncCalcInputs();
    renderCalc();
    setView('calc');
    toast(u.name + ' ' + p.dept + ' · ' + nf(p.tuition) + '만 원을 넣었어요');
  }

  programList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    if (currentList[idx]) applyProgram(currentList[idx]);
  });

  function resetLimit() { state.limit = 12; }

  function onScore(value) {
    state.score = Math.max(50, Math.min(100, Math.round(Number(value) || 50)));
    scoreRange.value = String(state.score);
    scorePill.textContent = state.score + '점';
    scoreRange.style.setProperty('--p', ((state.score - 50) / 50) * 100);
    save(KEYS.score, state.score);
    resetLimit();
    renderPrograms();
  }
  scoreRange.addEventListener('input', (e) => onScore(e.target.value));

  $('#searchInput').addEventListener('input', (e) => {
    state.filters.q = e.target.value;
    save(KEYS.filters, state.filters);
    resetLimit();
    renderPrograms();
    searchHandoff = !!state.filters.q.trim();
  });

  function bindChipGroup(container, attr, key, onChange) {
    container.addEventListener('click', (e) => {
      const chip = e.target.closest('[' + attr + ']');
      if (!chip) return;
      $$('[' + attr + ']', container).forEach((c) => {
        const on = c === chip;
        c.classList.toggle('on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      onChange(chip.getAttribute(attr));
    });
  }

  bindChipGroup($('#regionChips'), 'data-region', 'region', (v) => {
    state.filters.region = v; save(KEYS.filters, state.filters); resetLimit(); renderPrograms();
  });
  bindChipGroup($('#catChips'), 'data-cat', 'cat', (v) => {
    state.filters.cat = v; save(KEYS.filters, state.filters); resetLimit(); renderPrograms();
  });

  /* ---------------- ② 장학금 계산 ---------------- */
  const univName = $('#univName');
  const typeHint = $('#typeHint');
  const tuitionRange = $('#tuitionRange');
  const tuitionPill = $('#tuitionPill');
  const tuitionInput = $('#tuitionInput');
  const bandHelperText = $('#bandHelperText');

  // 대학명 자동완성 목록
  $('#univList').innerHTML = Object.keys(D.universities)
    .map((k) => '<option value="' + D.universities[k].name + '"></option>').join('');

  /* 대학명 → 내장 데이터 매칭 (공백·대소문자 무시, '전북대' → '전북대학교') */
  function normalizeUnivText(s) {
    return String(s || '').replace(/\s+/g, '').toLowerCase();
  }
  const UNIV_INDEX = Object.keys(D.universities).map((k) => {
    const u = D.universities[k];
    const full = normalizeUnivText(u.name);
    return { key: k, u: u, full: full, short: full.replace(/학교$/, '') };
  });

  function findUniversity(query) {
    const q = normalizeUnivText(query);
    if (!q || q.length < 2) return null;
    let hits = UNIV_INDEX.filter((e) => e.full === q || e.short === q);
    if (hits.length) {
      hits.sort((a, b) => a.full.length - b.full.length);
      return hits[0].u;
    }
    hits = UNIV_INDEX.filter((e) => e.full.indexOf(q) === 0 || e.short.indexOf(q) === 0);
    if (hits.length) {
      hits.sort((a, b) => a.full.length - b.full.length);
      if (hits.length === 1 || hits[0].full.length < hits[1].full.length) return hits[0].u;
      return null; // '전', '국립'처럼 여러 대학에 같은 길이로 걸리면 적용하지 않음
    }
    hits = UNIV_INDEX.filter((e) => e.full.indexOf(q) >= 0);
    if (hits.length === 1) return hits[0].u;
    if (hits.length > 1) {
      hits.sort((a, b) => a.full.length - b.full.length);
      if (hits[0].full.length < hits[1].full.length) return hits[0].u;
    }
    return null;
  }

  function univAutoNote(u, prefix) {
    return (prefix ? prefix + ' · ' : '') + u.name + ' 평균 학기 등록금 ' + nf(u.tuition) + '만 원 반영됨';
  }

  /* 대학 하나(평균 등록금·구분)를 ② 탭에 반영 */
  function applyUniversityRecord(u, opts) {
    if (!u) return;
    const free = u.region === '지방' && u.type === '국립';
    tuitionTouched = false;
    state.calc.univ = u.name;
    state.calc.type = free ? 'national' : 'private';
    state.calc.tuition = round1(u.tuition);
    state.calc.applied = '';
    state.calc.autoNote = univAutoNote(u, opts && opts.prefix);
    save(KEYS.calc, state.calc);
    syncCalcInputs({ univ: !(opts && opts.keptInput) });
    renderCalc();
  }

  /* ① 탭 검색어가 있을 때 상단 '장학금 계산' 탭으로 바로 오면 검색 결과 첫 대학을 반영 */
  function applyPendingSearchResult() {
    if (!searchHandoff) return;
    searchHandoff = false;
    if (!(state.filters.q || '').trim()) return;
    const list = filteredPrograms();
    if (!list.length) return;
    const u = D.universities[list[0].u];
    if (!u) return;
    applyUniversityRecord(u, { prefix: '① 탭 검색 결과' });
    toast(u.name + ' 평균 학기 등록금 ' + nf(u.tuition) + '만 원 반영');
  }

  function updateSliderFill(el) {
    const min = Number(el.min), max = Number(el.max), v = Number(el.value);
    el.style.setProperty('--p', ((v - min) / (max - min)) * 100);
  }

  function bandLabel(band) { return BAND_LABEL[band] || band; }

  function grantRawFor(tuition, band, householdIdx, type) {
    if (type === 'national') return tuition;
    const table = D.grants[householdIdx];
    const v = table ? table[band] : 0;
    if (v === 'full') return tuition;
    return typeof v === 'number' ? v : 0;
  }

  function livingItemsTotal() {
    const items = state.housing.items || {};
    return LIVING_KEYS.reduce((sum, k) => sum + Math.max(0, Number(items[k]) || 0), 0);
  }

  function computed() {
    const tuition = Math.max(0, Number(state.calc.tuition) || 0);
    const raw = grantRawFor(tuition, state.calc.band, state.calc.household, state.calc.type);
    const grant = Math.min(tuition, raw);
    const pay = tuition - grant;
    const housingCost = Math.max(0, Number(state.housing.housing) || 0);
    const living = livingItemsTotal();
    const extra = state.housing.on ? housingCost + living : 0;
    const year = pay * 2 + extra * 12;
    return { tuition, raw, grant, pay, housingCost, living, livingTerm: living * 4, livingYear: living * 12, extra, year };
  }

  function renderCalc() {
    const c = computed();

    // 대학명이 비어 있고 등록금도 직접 입력하지 않았으면 결과 대신 유도 안내를 보여줍니다
    const showResult = !!(state.calc.univ || '').trim() || tuitionTouched;
    $('#calcEmptyGuide').hidden = showResult;
    $('#resultCard').hidden = !showResult;

    // 배지
    const badge = state.calc.type === 'national'
      ? '지방 국립대 전액 · ' + bandLabel(state.calc.band) + ' 구간'
      : bandLabel(state.calc.band) + ' 구간 · ' + HOUSEHOLD_LABEL[state.calc.household];
    $('#resultBadge').textContent = badge;

    $('#resultMain').textContent = nf(c.pay);
    $('#rowTuition').textContent = won(c.tuition);
    $('#rowGrant').textContent = '− ' + won(c.grant);
    $('#rowAnnual').textContent = '약 ' + won(c.pay * 2);

    // 다자녀 셋째 이상 전액 지원(가~다 구간) 적용 안내
    const multi3Full = state.calc.type !== 'national' && state.calc.household === 'multi3' && c.tuition > 0 && c.grant >= c.tuition;
    const rcApply = $('#rcApply');
    rcApply.hidden = !multi3Full;
    if (multi3Full) rcApply.textContent = '셋째 이상 다자녀 전액 지원이 적용됐어요 · 국가장학금이 등록금을 전액 채워 실납부금이 0원이에요';

    // 구간 안내문
    if (state.calc.type === 'national') {
      bandHelperText.textContent = '2027학년도 신입생 등록금 전액 지원(의약학 계열 제외) · 국가장학금 신청이 필수예요';
    } else if (multi3Full) {
      bandHelperText.textContent = bandLabel(state.calc.band) + ' 구간 · 셋째 이상 다자녀 전액 지원이 적용됐어요';
    } else if (c.raw >= c.tuition && c.tuition > 0) {
      bandHelperText.textContent = bandLabel(state.calc.band) + ' · 등록금 필수경비 범위 안에서 전액 지원';
    } else if (c.raw <= 0) {
      bandHelperText.textContent = bandLabel(state.calc.band) + ' · 국가장학금 미지원 구간이에요';
    } else {
      bandHelperText.textContent = bandLabel(state.calc.band) + ' · 연간 국가장학금 ' + nf(c.raw * 2) + '만 원';
    }

    // 주거·생활비 반영
    $('#rcExtra').hidden = !state.housing.on;
    $('#hLivingMonthly').textContent = won(c.living);
    $('#hLivingTerm').textContent = won(c.livingTerm);
    $('#hLivingYear').textContent = won(c.livingYear);
    $('#livingPill').textContent = '월 합계 ' + won(c.living);
    if (state.housing.on) {
      $('#rowMonthlyExtra').textContent = won(c.extra);
      $('#rowYearTotal').textContent = won(c.year);
      $('#hMonthly').textContent = won(c.extra);
      $('#hYear').textContent = won(c.year);
    }

    // 장학금 안내 카드의 '교내 장학금' 링크는 선택한 대학을 따라가요
    renderScholarshipUniv();

    // 타입 안내
    typeHint.textContent = state.calc.type === 'national'
      ? '2027학년도 신입생 전액 지원(의약학 계열 제외) · 국가장학금 신청이 필수예요.'
      : '일반 국가장학금(Ⅰ유형 · 다자녀)으로 계산해요. 수도권 국립대는 전액장학금 대상이 아니에요.';
  }

  function syncCalcInputs(opts) {
    if (!opts || opts.univ !== false) univName.value = state.calc.univ || '';
    const t = Math.max(1, Math.min(3000, Number(state.calc.tuition) || 1));
    tuitionInput.value = String(Math.round(t * 10) / 10);
    tuitionRange.value = String(Math.min(1000, Math.max(50, Math.round(t))));
    updateSliderFill(tuitionRange);
    tuitionPill.textContent = won(t);

    $$('#householdChips .chip').forEach((c) => {
      const on = c.dataset.household === state.calc.household;
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('#bandGrid .range-btn').forEach((b) => {
      const on = b.dataset.band === state.calc.band;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('.seg-item').forEach((s) => {
      const on = s.dataset.type === state.calc.type;
      s.classList.toggle('on', on);
      s.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    const info = $('#appliedInfo');
    const checkSvg = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (state.calc.applied) {
      info.hidden = false;
      info.innerHTML = checkSvg + '① 탭에서 적용 · ' + state.calc.applied;
    } else if (state.calc.autoNote) {
      info.hidden = false;
      info.innerHTML = checkSvg + state.calc.autoNote;
    } else {
      info.hidden = true;
      info.textContent = '';
    }
  }

  function setTuition(value, opts) {
    let v = Number(value);
    if (!isFinite(v)) v = 0;
    v = Math.max(1, Math.min(3000, v));
    state.calc.tuition = round1(v);
    state.calc.autoNote = '';
    tuitionTouched = true;
    save(KEYS.calc, state.calc);
    if (!opts || opts.sync !== false) {
      tuitionInput.value = String(state.calc.tuition);
      tuitionRange.value = String(Math.min(1000, Math.max(50, Math.round(state.calc.tuition))));
      updateSliderFill(tuitionRange);
      tuitionPill.textContent = won(state.calc.tuition);
    }
    renderCalc();
  }

  univName.addEventListener('input', (e) => {
    searchHandoff = false;
    tuitionTouched = false;
    state.calc.univ = e.target.value;
    state.calc.applied = '';
    state.calc.autoNote = '';
    const match = findUniversity(e.target.value);
    if (match) {
      // 입력 중(한글 조합 포함)에는 입력창 글자를 건드리지 않고 계산값만 바로 갱신
      applyUniversityRecord(match, { keptInput: true });
    } else {
      save(KEYS.calc, state.calc);
      syncCalcInputs({ univ: false });
      renderCalc();
    }
  });
  univName.addEventListener('change', () => {
    searchHandoff = false;
    const raw = univName.value.trim();
    const match = findUniversity(raw);
    if (match) {
      applyUniversityRecord(match);
    } else {
      state.calc.univ = raw;
      state.calc.applied = '';
      state.calc.autoNote = '';
      save(KEYS.calc, state.calc);
      syncCalcInputs();
      renderCalc();
    }
  });

  tuitionRange.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    searchHandoff = false;
    tuitionTouched = true;
    state.calc.tuition = v;
    state.calc.autoNote = '';
    tuitionInput.value = String(v);
    tuitionPill.textContent = won(v);
    updateSliderFill(e.target);
    save(KEYS.calc, state.calc);
    renderCalc();
  });
  tuitionInput.addEventListener('change', (e) => setTuition(e.target.value));
  tuitionInput.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    if (!isFinite(v) || v <= 0) return;
    searchHandoff = false;
    tuitionTouched = true;
    state.calc.tuition = round1(Math.min(3000, v));
    state.calc.autoNote = '';
    tuitionPill.textContent = won(state.calc.tuition);
    save(KEYS.calc, state.calc);
    renderCalc();
  });

  $$('.seg-item').forEach((seg) => {
    seg.addEventListener('click', () => {
      searchHandoff = false;
      state.calc.type = seg.dataset.type;
      state.calc.autoNote = '';
      save(KEYS.calc, state.calc);
      $$('.seg-item').forEach((s) => {
        const on = s === seg;
        s.classList.toggle('on', on);
        s.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderCalc();
    });
  });

  bindChipGroup($('#householdChips'), 'data-household', 'household', (v) => {
    state.calc.household = v;
    // 셋째 이상은 기초~다 전액이라, 마 구간은 그대로 둬도 계산이 맞다
    save(KEYS.calc, state.calc);
    renderCalc();
  });

  $('#bandGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-band]');
    if (!btn) return;
    state.calc.band = btn.dataset.band;
    save(KEYS.calc, state.calc);
    $$('#bandGrid .range-btn').forEach((b) => {
      const on = b === btn;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    renderCalc();
  });

  /* ---------- 30초 간이 계산 ---------- */
  const incomeToggle = $('#incomeToggle');
  const incomePanel = $('#incomePanel');
  const incomeResult = $('#incomeResult');
  const incomeEmptyGuide = $('#incomeEmptyGuide');

  incomeToggle.addEventListener('click', () => {
    const open = incomePanel.hidden;
    incomePanel.hidden = !open;
    incomeToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    $('#incomeToggleLabel').textContent = open ? '접기' : '내 구간 모르겠어요';
    if (open) {
      calcIncome();
    }
  });

  function calcIncome() {
    const rawIncome = $('#incIncome').value;
    if (rawIncome === '' || rawIncome == null) {
      incomeResult.hidden = true;
      incomeEmptyGuide.hidden = false;
      return;
    }
    incomeEmptyGuide.hidden = true;
    const income = Math.max(0, Number(rawIncome) || 0);
    const asset = Math.max(0, Number($('#incAsset').value) || 0);
    const debt = Math.max(0, Number($('#incDebt').value) || 0);
    const kids = Number(state.income.kids) || 1;

    const assetConv = Math.max(0, asset - 6900 - debt) * 0.0417 / 3;
    const deduction = kids >= 3 ? (kids - 2) * 40 : 0;
    const amount = Math.max(0, income + assetConv - deduction);
    const cuts = D.bandCuts;
    let band = '마';
    if (amount <= cuts['가']) band = '가';
    else if (amount <= cuts['나']) band = '나';
    else if (amount <= cuts['다']) band = '다';
    else if (amount <= cuts['라']) band = '라';

    incomeResult.hidden = false;
    $('#incomeAmount').textContent = nf(amount) + '만 원';
    $('#incomeDetail').textContent = '월소득 ' + nf(income) + ' + 재산환산 ' + nf(assetConv) + ' − 자녀공제 ' + nf(deduction) + ' = ' + nf(amount) + '만 원';
    $('#incomeBand').textContent = bandLabel(band) + ' 구간으로 자동 선택했어요';

    if (state.calc.band !== band) {
      state.calc.band = band;
      save(KEYS.calc, state.calc);
      $$('#bandGrid .range-btn').forEach((b) => {
        const on = b.dataset.band === band;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderCalc();
    }
  }

  ['#incIncome', '#incAsset', '#incDebt'].forEach((sel) => {
    const el = $(sel);
    el.addEventListener('input', () => {
      state.income.income = $('#incIncome').value;
      state.income.asset = $('#incAsset').value;
      state.income.debt = $('#incDebt').value;
      save(KEYS.income, state.income);
      calcIncome();
    });
  });

  bindChipGroup($('#kidsChips'), 'data-kids', 'kids', (v) => {
    state.income.kids = Number(v);
    save(KEYS.income, state.income);
    calcIncome();
  });

  /* ---------- 주거 · 일상생활비 ---------- */
  const housingSwitch = $('#housingSwitch');
  const housingPanel = $('#housingPanel');
  const housingInput = $('#housingInput');
  const livingInputs = {};
  $$('#livingItems input[data-living]').forEach((el) => { livingInputs[el.dataset.living] = el; });

  function renderHousing() {
    const on = !!state.housing.on;
    housingSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
    housingPanel.hidden = !on;
    $$('#housingChips .chip').forEach((c) => {
      const match = Number(c.dataset.housing) === Number(state.housing.housing);
      c.classList.toggle('on', match);
      c.setAttribute('aria-pressed', match ? 'true' : 'false');
    });
    housingInput.value = String(state.housing.housing);
    LIVING_KEYS.forEach((k) => {
      const el = livingInputs[k];
      if (el) el.value = state.housing.items[k] === '' ? '' : String(state.housing.items[k]);
    });
    renderCalc();
  }

  housingSwitch.addEventListener('click', () => {
    state.housing.on = !state.housing.on;
    save(KEYS.housing, state.housing);
    renderHousing();
  });

  bindChipGroup($('#housingChips'), 'data-housing', 'housing', (v) => {
    state.housing.housing = Number(v);
    save(KEYS.housing, state.housing);
    renderHousing();
  });

  housingInput.addEventListener('input', (e) => {
    const v = Math.max(0, Math.min(300, Number(e.target.value) || 0));
    state.housing.housing = v;
    save(KEYS.housing, state.housing);
    $$('#housingChips .chip').forEach((c) => {
      const match = Number(c.dataset.housing) === v;
      c.classList.toggle('on', match);
      c.setAttribute('aria-pressed', match ? 'true' : 'false');
    });
    renderCalc();
  });

  LIVING_KEYS.forEach((k) => {
    const el = livingInputs[k];
    if (!el) return;
    el.addEventListener('input', () => {
      const raw = el.value;
      if (raw === '' || raw == null) {
        state.housing.items[k] = '';
      } else {
        const v = Math.max(0, Math.min(500, round1(Number(raw) || 0)));
        state.housing.items[k] = v === 0 ? '' : String(v);
      }
      save(KEYS.housing, state.housing);
      renderCalc();
    });
    el.addEventListener('change', () => {
      const v = Math.max(0, Math.min(500, round1(Number(el.value) || 0)));
      state.housing.items[k] = v === 0 ? '' : String(v);
      el.value = v === 0 ? '' : String(v);
      save(KEYS.housing, state.housing);
      renderCalc();
    });
  });

  /* 선택한 대학의 공식 입학처 링크 (장학금 안내 카드) */
  function renderScholarshipUniv() {
    const nameEl = $('#schUnivName');
    const descEl = $('#schUnivDesc');
    const linkEl = $('#schUnivLink');
    const linksEl = $('#schUnivLinks');
    if (!nameEl || !descEl || !linkEl) return;
    const raw = (state.calc.univ || '').trim();
    const u = raw ? findUniversity(raw) : null;
    if (u && u.site) {
      nameEl.textContent = '교내 장학금 · ' + u.name;
      descEl.textContent = '성적·면학·신입생 장학금 안내는 대학 입학처·장학 페이지에서 확인하세요';
      linkEl.href = u.site;
      linkEl.textContent = u.name + ' 공식 입학처 ↗';
      linkEl.setAttribute('aria-label', u.name + ' 공식 입학처 새 창으로 열기');
      linkEl.hidden = false;
      if (linksEl) linksEl.hidden = false;
    } else {
      nameEl.textContent = '교내 장학금 (성적·면학·신입생)';
      descEl.textContent = (raw && !u)
        ? '선택한 대학의 공식 입학처·장학 안내는 대학 홈페이지에서 확인하세요'
        : '① 탭에서 대학을 고르면 그 대학 공식 입학처 링크가 여기에 표시돼요';
      linkEl.hidden = true;
      if (linksEl) linksEl.hidden = true;
    }
  }

  /* ---------------- ③ 체크리스트 ---------------- */
  const todoList = $('#todoList');

  function defaultItems() {
    return D.defaultChecklist.map((it) => ({ id: it.id, title: it.title, meta: it.meta, done: false, custom: false }));
  }
  let items = load(KEYS.checklist, null);
  if (!Array.isArray(items) || !items.length) items = defaultItems();
  items = items.map((it) => ({
    id: String(it.id),
    title: String(it.title || ''),
    meta: it.meta ? String(it.meta) : '',
    done: !!it.done,
    custom: !!it.custom
  })).filter((it) => it.title);

  function persistItems() { save(KEYS.checklist, items); }

  function isDefaultShape() {
    if (items.length !== D.defaultChecklist.length) return false;
    return D.defaultChecklist.every((d, i) => items[i] && items[i].id === d.id && items[i].done === false);
  }

  function renderChecklist() {
    const total = items.length;
    const done = items.filter((i) => i.done).length;
    $('#doneCount').textContent = String(done);
    $('#totalCount').textContent = String(total);
    const pct = total ? Math.round((done / total) * 100) : 0;
    $('#progressPct').textContent = pct + '%';
    $('#progressFill').style.width = pct + '%';

    const next = items.find((i) => !i.done);
    $('#nextTaskText').textContent = next ? next.title : '모든 항목을 완료했어요 🎉';

    todoList.innerHTML = items.map((it, i) => (
      '<div class="todo' + (it.done ? ' done' : '') + '" data-i="' + i + '">' +
        '<button class="check" type="button" role="checkbox" aria-checked="' + (it.done ? 'true' : 'false') +
          '" aria-label="' + it.title + ' 완료 표시" data-act="toggle">' +
          '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7.5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button>' +
        '<div class="todo-body">' +
          '<div class="todo-title">' + it.title + '</div>' +
          (it.meta ? '<div class="todo-meta">' + it.meta + '</div>' : '') +
        '</div>' +
        (it.done ? '<span class="tag green">완료</span>' : '') +
        '<button class="del-btn" type="button" data-act="del" aria-label="' + it.title + ' 삭제">' +
          '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' +
        '</button>' +
      '</div>'
    )).join('');

    $('#resetChecklist').hidden = isDefaultShape();
  }

  todoList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    const row = e.target.closest('[data-i]');
    if (!btn || !row) return;
    const i = Number(row.dataset.i);
    if (!items[i]) return;
    if (btn.dataset.act === 'toggle') {
      items[i].done = !items[i].done;
      persistItems();
      renderChecklist();
    } else if (btn.dataset.act === 'del') {
      items.splice(i, 1);
      persistItems();
      renderChecklist();
      toast('항목을 삭제했어요');
    }
  });

  $('#addForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#addInput');
    const title = input.value.trim();
    if (!title) { input.focus(); return; }
    items.push({ id: 'c' + Date.now(), title: title, meta: '직접 추가한 항목', done: false, custom: true });
    persistItems();
    input.value = '';
    renderChecklist();
    toast('항목을 추가했어요');
  });

  const resetBtn = $('#resetChecklist');
  let resetArmed = false;
  resetBtn.addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.textContent = '한 번 더 누르면 기본 7개 항목으로 초기화해요';
      setTimeout(() => { resetArmed = false; resetBtn.textContent = '기본 항목으로 되돌리기'; }, 4000);
      return;
    }
    items = defaultItems();
    persistItems();
    resetArmed = false;
    resetBtn.textContent = '기본 항목으로 되돌리기';
    renderChecklist();
    toast('기본 항목으로 되돌렸어요');
  });

  /* ---------------- 첫 방문 튜토리얼 ---------------- */
  const TUT_KEY = 'ca27.tutorialDone';
  const tutorialModal = $('#tutorialModal');
  const tutStepPill = $('#tutStepPill');
  const tutVisual = $('#tutVisual');
  const tutTitle = $('#tutTitle');
  const tutBody = $('#tutBody');
  const tutPrev = $('#tutPrev');
  const tutNext = $('#tutNext');
  const tutStart = $('#tutStart');
  const tutNever = $('#tutNever');
  let tutIndex = 0;

  const TUT_ICONS = {
    cut: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6" stroke="currentColor" stroke-width="2"/><path d="m15.4 15.4 4 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="3" width="15" height="18" rx="3" stroke="currentColor" stroke-width="2"/><path d="M8 7.5h8M8.5 12h2m3 0h2M8.5 16.5h2m3 0h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><path d="m8 12.3 2.7 2.7L16 9.7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const TUT_STEPS = [
    {
      icon: 'cut', title: '1단계 · 입결 참고',
      body: '수능 백분위 막대를 움직이거나 학교·학과를 검색해 보세요. 작년 합격자 70% 컷과 내 점수를 비교해 여유/적정/도전을 보여줍니다.'
    },
    {
      icon: 'calc', title: '2단계 · 장학금·생활비 자동 계산',
      body: "원하는 대학을 누르면(또는 '장학금 계산' 탭으로 가면) 등록금이 자동으로 들어가요. 구간을 몰라도 '내 구간 모르겠어요'로 30초 만에 계산할 수 있고, 기숙사·월세에 교통비·식비·통신비 같은 생활비까지 항목별로 넣어 한 번에 합산됩니다."
    },
    {
      icon: 'check', title: '3단계 · 체크리스트 & 바탕화면 아이콘 설치',
      body: '할 일을 체크하면 내 폰에만 안전하게 저장(외부 유출 0)됩니다. 체크리스트 맨 아래 <b>[홈 화면에 앱으로 설치하기]</b>를 누르면 폰 바탕화면에 앱 아이콘이 생겨 언제든 바로 열 수 있어요!'
    }
  ];

  function tutorialSeen() {
    try { return localStorage.getItem(TUT_KEY) !== null; } catch (e) { return true; }
  }
  function setTutorialSeen(seen) {
    try {
      if (seen) localStorage.setItem(TUT_KEY, '1');
      else localStorage.removeItem(TUT_KEY);
    } catch (e) { /* 저장 불가 환경 무시 */ }
  }

  function renderTutorial() {
    const step = TUT_STEPS[tutIndex];
    const last = tutIndex === TUT_STEPS.length - 1;
    tutStepPill.textContent = (tutIndex + 1) + ' / ' + TUT_STEPS.length;
    $$('#tutDots span').forEach((dot, i) => dot.classList.toggle('on', i === tutIndex));
    tutVisual.innerHTML = TUT_ICONS[step.icon] || '';
    tutTitle.textContent = step.title;
    tutBody.innerHTML = step.body;
    tutPrev.hidden = tutIndex === 0;
    tutNext.hidden = last;
    tutStart.hidden = !last;
  }

  function openTutorial() {
    tutIndex = 0;
    tutNever.checked = true;
    renderTutorial();
    if (!installModal.hidden) installModal.hidden = true;
    tutorialModal.hidden = false;
    (tutNext.hidden ? tutStart : tutNext).focus();
  }

  function closeTutorial() {
    setTutorialSeen(tutNever.checked);
    tutorialModal.hidden = true;
  }

  $$('.js-tut-open').forEach((btn) => btn.addEventListener('click', openTutorial));
  tutPrev.addEventListener('click', () => {
    if (tutIndex > 0) { tutIndex -= 1; renderTutorial(); }
  });
  tutNext.addEventListener('click', () => {
    if (tutIndex < TUT_STEPS.length - 1) { tutIndex += 1; renderTutorial(); }
  });
  tutStart.addEventListener('click', () => {
    closeTutorial();
    toast('튜토리얼을 마쳤어요. 이제 시작해 보세요!');
  });
  $('#tutClose').addEventListener('click', closeTutorial);
  tutorialModal.addEventListener('click', (e) => { if (e.target === tutorialModal) closeTutorial(); });

  /* ---------------- 설치 안내 ---------------- */
  let deferredPrompt = null;
  const installModal = $('#installModal');
  const installBody = $('#installBody');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }
  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function openInstallGuide() {
    if (isStandalone()) {
      installBody.innerHTML = '<p>이미 앱으로 열려 있어요. 홈 화면 아이콘으로 언제든 바로 켤 수 있어요.</p>';
    } else if (isIOS()) {
      installBody.innerHTML = '<p>Safari에서 여는 경우 아래 순서로 추가할 수 있어요.</p>' +
        '<ol><li>화면 아래 <b>공유</b> 버튼을 눌러요</li><li><b>홈 화면에 추가</b>를 골라요</li><li>오른쪽 위 <b>추가</b>를 누르면 끝</li></ol>' +
        '<p>크롬·네이버 앱에서는 홈 화면 추가가 안 되니 Safari로 열어 주세요.</p>';
    } else {
      installBody.innerHTML = '<p>브라우저 메뉴에서 설치할 수 있어요.</p>' +
        '<ol><li>주소창 오른쪽 <b>설치</b> 아이콘 또는 브라우저 메뉴(⋮)를 열어요</li><li><b>앱 설치</b> / <b>홈 화면에 추가</b>를 골라요</li><li>확인을 누르면 홈 화면에 아이콘이 생겨요</li></ol>' +
        '<p>설치하면 인터넷이 느릴 때도 빠르게 열려요.</p>';
    }
    installModal.hidden = false;
    $('#installClose').focus();
  }

  $('#installBtn').addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (e) { /* 무시 */ }
      deferredPrompt = null;
      return;
    }
    openInstallGuide();
  });
  $('#installClose').addEventListener('click', () => { installModal.hidden = true; $('#installBtn').focus(); });
  installModal.addEventListener('click', (e) => { if (e.target === installModal) installModal.hidden = true; });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!tutorialModal.hidden) closeTutorial();
    else if (!installModal.hidden) installModal.hidden = true;
  });

  /* ---------------- 안내 배너 ---------------- */
  const guide = $('#guide');
  const showGuideBtn = $('#showGuide');

  function setGuideHidden(hidden) {
    guide.hidden = hidden;
    showGuideBtn.hidden = !hidden;
    save(KEYS.guide, hidden);
  }
  setGuideHidden(load(KEYS.guide, false) === true);
  $('#guideClose').addEventListener('click', () => { setGuideHidden(true); toast('안내는 아래 "사용 안내 보기"로 다시 볼 수 있어요'); });
  showGuideBtn.addEventListener('click', () => { setGuideHidden(false); window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------------- 초기 렌더 ---------------- */
  function init() {
    // ① 탭
    $('#searchInput').value = state.filters.q || '';
    $$('#regionChips .chip').forEach((c) => {
      const on = c.dataset.region === state.filters.region;
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('#catChips .chip').forEach((c) => {
      const on = c.dataset.cat === state.filters.cat;
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    scoreRange.value = String(state.score);
    scorePill.textContent = state.score + '점';
    scoreRange.style.setProperty('--p', ((state.score - 50) / 50) * 100);
    renderPrograms();

    // ② 탭
    syncCalcInputs();
    $('#incIncome').value = state.income.income || '';
    $('#incAsset').value = state.income.asset || '';
    $('#incDebt').value = state.income.debt || '';
    $$('#kidsChips .chip').forEach((c) => {
      const on = Number(c.dataset.kids) === Number(state.income.kids);
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    renderHousing();

    // ③ 탭
    renderChecklist();

    setView('cut', { scroll: false });

    // 첫 방문이면 튜토리얼을 자동으로 띄웁니다 (ca27.tutorialDone 없을 때)
    if (!tutorialSeen()) openTutorial();
  }

  init();

  /* ---------------- 서비스 워커 (오프라인) ---------------- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* 등록 실패는 조용히 무시 */ });
    });
  }
})();
