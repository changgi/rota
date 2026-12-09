/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 근무표": "01 — Roster",
"02 — 판정": "02 — Verdict",
"03 — 사람과 날짜": "03 — People and days",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 기준": "06 — Rules",
"10일 연속": "10 days straight",
"12월 9일": "9 December",
"45–52시간": "45–52 h",
"52시간 초과": "over 52 h",
"6명 · 14일 · 47건": "6 staff · 14 days · 47 shifts",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Rota 홈": "Rota home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「근로기준법」 제50조(근로시간)·제53조(연장 근로의 제한)와 같은 법 시행령 제28조는 주 12시간을 넘는 연장을 금지하므로 주 52시간을 상한으로 잡고, 한 교대는 12시간을 넘지 않는 것으로 봅니다. 교대 사이 11시간 휴식은 「산업안전보건법」 제128조(야간작업의 건강보호)와 고용노동부의 교대제 지침이 권고하는 선입니다. 기관 규정이 더 길면 기관 값을 따르세요. 야간 교대는 시작이 22시 이후이거나 끝이 6시 이전인 편성입니다.": "Articles 50 (working hours) and 53 (limits on overtime) of the Labour Standards Act and Article 28 of its Enforcement Decree forbid overtime beyond 12 hours a week, so 52 hours is the weekly cap and one shift is taken not to exceed 12 hours. Eleven hours of rest between shifts is the line recommended by Article 128 (health protection for night work) of the Occupational Safety and Health Act and the Ministry of Employment and Labour's shift-work guidance. Where an institution's own rule is longer, follow it. A night shift is one starting at or after 22:00 or ending before 06:00.",
"교대": "Shift",
"근무표": "Roster",
"근무표 넣기로 바로 가기": "Skip to the roster",
"근무표 파일 고르기": "Choose a roster file",
"근무표는 남지 않는다": "The roster does not stay",
"근무표를 그대로 넣으세요": "Paste the roster as it is",
"기준": "Rules",
"날마다 인원": "Daily headcount",
"날짜": "Date",
"날짜·교대별 편성": "Roster by date and shift",
"낮음": "Low",
"내 근무표 넣기": "Try my own roster",
"높음": "High",
"누가 너무 많이 서고, 어디가 비었나": "Who stands too much, and where the gap is",
"당직·교대 근무표": "Duty and shift roster",
"당직·교대 근무표를 그대로 넣으면 사람마다 여덟 신호 — 교대 사이의 휴식, 연속 근무일, 야간 연속, 주당 시간, 날마다 필요한 인원, 책임자, 야간과 주말의 배분, 휴가 반영 — 를 견주어 지켜지지 않을 자리를 행 번호로 짚습니다. 한 사람이 나흘 밤을 이어 서거나 쉬지 못한 채 다시 서면 그 표는 그 주에 이미 무너집니다. 근무표는 저장되지도 전송되지도 않습니다.": "Paste a duty or shift roster as it is: for each person eight signals — rest between shifts, consecutive working days, consecutive nights, weekly hours, the headcount each day needs, the shift lead, the share of nights and weekends, and respect for leave — are compared, and the places that cannot hold are pointed out by row. If one person stands four nights running or returns without resting, the roster has already broken that week. The roster is neither stored nor sent.",
"당직·교대 근무표를 휴식 간격·연속 근무·야간 연속·주당 시간·날마다 필요한 인원·책임자·야간과 주말의 배분·휴가 반영의 여덟 신호로 판정하고, 지켜지지 않을 자리를 행 번호로 짚는 정적 페이지입니다. 근무표를 저장하거나 어디로 보내지 않습니다.": "A static page that judges a duty or shift roster on eight signals — rest gaps, consecutive days, consecutive nights, weekly hours, daily headcount, shift lead, fair share of nights and weekends, and leave — and points at the places that cannot hold by row. It neither stores nor sends the roster.",
"당직·교대 편성 판정": "Duty roster check",
"막대 하나가 사람 한 명이고, 길이는 그 사람의 총 근무시간입니다. 막대 위의 흰 세로선이 주 52시간 자리이고, 그것을 넘긴 사람은 주당 한도도 넘겼습니다. 표는 날짜와 교대마다 실제로 몇 명이 서는지 보여 줍니다 — 필요 인원보다 적은 칸이 그날의 빈자리입니다.": "One bar is one person and its length is that person's total hours. The white line on each bar marks 52 hours a week; anyone past it has also passed the weekly cap. The table shows how many people actually stand on each date and shift — a slot below the required headcount is that day's gap.",
"만든 사람": "Made by",
"머리글 예 — 사번, 이름, 날짜, 교대, 시작, 종료, 역할, 필요인원, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다. 휴가는 교대 칸에 ‘휴가’로 한 줄 적으면 됩니다.": "Header example — staff id, name, date, shift, start, end, role, required, note. Column names may differ slightly; absent columns are skipped. Record leave as one line with “leave” in the shift column.",
"머리글 한 줄과 편성 한 건마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 그대로 붙여넣어도 됩니다. 사번이 같은 줄끼리 한 사람으로 묶어 날짜와 시각 차례로 읽습니다. 근무표는 브라우저 안에서만 읽습니다.": "One header line and one line per shift is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Lines with the same staff id are read as one person, in date and time order. The roster is read in the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(사람 수, 편성 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 근무표를 대신 고치지 않고, 게시 전 점검과 다음 달 편성 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — staff count, shift count, the rules applied and their source. This report does not rewrite the roster; it leaves the evidence to bring to a pre-posting check and next month's rostering meeting.",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 근무표는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 인물과 가상 편성입니다.": "A pasted roster is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented institution, invented people and an invented roster.",
"비우기": "Clear",
"빈자리": "short slots",
"사람": "Person",
"사람별 근무시간": "Hours by person",
"사용 안내": "User guide",
"세우는 사람이 아니라 서는 사람을 본다": "Look at who stands, not who writes the roster",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"시간 휴식": "hours of rest",
"신호별 점수는 사람과 날짜마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 사람의 비율만큼 감점을 적용합니다 — 한 사람이라도 지킬 수 없는 표라면 평균이 높아도 그대로 걸 수 없기 때문입니다. 점수와 별도로, 높은 지적은 게시 전에 반드시 고칩니다.": "Each signal score sums the pass rate across people and days. A deduction is then applied for the share of people carrying a high finding — a roster one person cannot work cannot be posted just because the average is high. Apart from the score, every high finding must be fixed before posting.",
"심각도 필터": "Filter by severity",
"야간": "Night",
"야간 4연속": "4 nights straight",
"야간 결원": "night short",
"야간 연속": "Consecutive nights",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"연속 근무": "Consecutive days",
"연속 근무는 6일, 야간 연속은 2일까지 봅니다. 날마다 필요한 인원은 표에 적힌 필요인원 값을 쓰고, 없으면 그 교대에서 가장 흔한 편성 인원을 기준으로 삼습니다. 하루에 책임자(책임·주임·선임·당직관 등)가 한 명도 없으면 그날의 판단 책임이 비어 있는 것으로 봅니다. 휴가로 적은 날에 근무가 겹치면 그 사람은 그날 두 곳에 서게 됩니다.": "Consecutive work is read up to six days and consecutive nights up to two. The headcount a day needs comes from the required column when present, otherwise from the most common headcount for that shift. A day with no lead (chief, supervisor, senior, duty officer) is read as having no owner for its judgement. A shift falling on a day recorded as leave puts that person in two places at once.",
"이 당직표는": "Can this duty roster",
"이 도구는 근무표에 적힌 값만 봅니다. 실제 결근과 대체 근무, 서는 사람의 자격과 건강 상태, 현장의 인원 사정, 단체협약의 가산 수당은 확인하지 못합니다. 기관의 복무 규정이 이 기준과 다르면 기관 규정을 먼저 따르세요.": "This tool sees only the values written in the roster. It cannot check real absences, cover arrangements, the qualifications or health of the person standing, staffing conditions on the ground, or collective-agreement premiums. Where an institution's own service rules differ, follow those first.",
"이 도구는 브라우저에서 근무표를 셉니다. JavaScript를 켜 주세요.": "This tool counts the roster in your browser. Please turn on JavaScript.",
"이 표는 그대로 지켜지는가": "Can this roster be worked as written",
"이번에 바꿀 세 가지": "Three things to change now",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"점수를 가장 많이 잃은 신호부터 정합니다. 사람을 바꾸는 것이 아니라 자리를 바꾸는 것이 먼저입니다 — 같은 인원으로도 빈자리와 연속 근무는 대개 사흘치만 옮겨도 풀립니다. 고친 뒤 같은 표를 다시 넣어 점수와 빈자리가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. Moving slots comes before moving people — with the same staff, empty slots and long runs usually clear by shifting three days. After fixing, put the same roster in again and record how the score and the short slots move.",
"정하람": "Jeong Haram",
"주 45시간 이내": "within 45 h a week",
"주 52시간 초과": "over 52 h a week",
"주당 상한": "weekly cap",
"주요 섹션": "Main sections",
"지적 11건": "11 findings",
"지켜질 수 있는가": "actually hold",
"책임자": "Lead",
"최대 주당 시간": "Max weekly hours",
"최민지": "Choi Minji",
"판정": "Verdict",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"편성": "Shifts",
"편성 지속 가능성 점수": "Roster sustainability score",
"표본 · 한빛기록관 2026년 12월 당직표": "Sample · Hanbit Records Centre, December 2026 duty roster",
"표본 — 지켜지는 표": "Sample — a roster that holds",
"표본 — 지켜지지 않는 표": "Sample — a roster that cannot hold",
"표본 당직표 판정 요약": "Sample duty roster verdict summary",
"필요": "Needed",
"할 일": "To do",
"확인 목록": "Checklist",
"휴식 간격": "Rest gap",
"휴식은 교대 사이에 실제로 남아야 한다": "Rest must actually remain between shifts"
};
  var RULES = [];
  var TITLE_EN = "Rota — can this duty roster hold";
  var META_EN = {"og:locale": "en_US", "og:title": "Can this duty roster hold", "og:description": "Paste a duty or shift roster and Rota judges it on rest between shifts, consecutive days, consecutive nights, weekly hours, daily headcount, shift lead, fair share of nights and weekends, and leave — with the unworkable slots pointed out by row. The roster is never sent.", "twitter:title": "Rota — can this duty roster hold", "twitter:description": "Where someone stands four nights running or returns without rest, by row. In the browser only.", "description": "Judge a duty or shift roster on rest, consecutive days, consecutive nights, weekly hours, daily headcount, shift lead, fair share and leave, and see unworkable slots by row. The roster never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
