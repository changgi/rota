/*!
 * rota.js — 당직·교대 근무표의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준의 출처는 「근로기준법」 제50조(근로시간)·제53조(연장 근로의 제한)·제54조(휴게),
 * 같은 법 시행령 제28조(주 12시간 연장), 「산업안전보건법」 제128조(야간작업 건강보호)와
 * 국가기록원·공공기관 당직 근무 규정의 인계·책임자 지정 항목이다.
 * 이 파일은 근무표에 적힌 값만 본다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "rest", ko: "휴식 간격", en: "Rest gap", max: 16 },
  { key: "streak", ko: "연속 근무", en: "Consecutive days", max: 14 },
  { key: "night", ko: "야간 연속", en: "Consecutive nights", max: 12 },
  { key: "hours", ko: "주당 시간", en: "Weekly hours", max: 14 },
  { key: "coverage", ko: "하루 인원", en: "Daily coverage", max: 16 },
  { key: "lead", ko: "책임자", en: "Shift lead", max: 10 },
  { key: "fair", ko: "배분 균형", en: "Fair share", max: 10 },
  { key: "leave", ko: "휴가 반영", en: "Leave respected", max: 8 },
];

const COLS = {
  id: ["사번", "직원번호", "사원번호", "교번", "id", "staff", "staffid", "empno"],
  name: ["이름", "성명", "담당자", "근무자", "name", "staffname"],
  date: ["날짜", "근무일", "일자", "근무날짜", "date", "day"],
  shift: ["교대", "근무", "근무구분", "교대조", "조", "shift", "slot"],
  start: ["시작", "시작시각", "출근", "출근시각", "from", "start", "starttime"],
  end: ["종료", "종료시각", "퇴근", "퇴근시각", "to", "end", "endtime"],
  role: ["역할", "직책", "담당역할", "직위", "role", "position"],
  need: ["필요인원", "필요", "최소인원", "기준인원", "required", "need"],
  note: ["비고", "메모", "사유", "note", "remark", "remarks"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\uFEFF/g, "").replace(/\s+/g, " ").trim();
const cut = (v, max) => Math.max(0, Math.min(max, Math.round(v * 10) / 10));
const pct = (bad, total, max) => cut(max * (1 - bad / Math.max(total, 1)), max);

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(norm(h).toLowerCase().replace(/\s+/g, "")));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  const missing = ["id", "date", "shift", "start", "end"].filter((k) => map[k] === undefined);
  if (missing.length) return { ok: false, error: "header", missing };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      name: pick("name"),
      dateRaw: pick("date"),
      shift: pick("shift"),
      startRaw: pick("start"),
      endRaw: pick("end"),
      role: pick("role"),
      needRaw: pick("need"),
      note: pick("note"),
    });
  }
  return { ok: true, rows, header, map, has: { need: map.need !== undefined, role: map.role !== undefined } };
}

/* ── 날짜·시각 ──────────────────────────────────────────────── */
export function parseDate(s) {
  const m = String(s || "").match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const [y, mo, da] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
  const d = new Date(Date.UTC(y, mo - 1, da));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== da) return null;
  return d.getTime();
}

const pad2 = (n) => String(n).padStart(2, "0");
const dayLabel = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
};
const weekday = (ms) => new Date(ms).getUTCDay();

export function parseTime(s) {
  const t = norm(s);
  let m = t.match(/^(\d{1,2})\s*[:시]\s*(\d{2})?/);
  if (m) {
    const h = Number(m[1]);
    const mi = Number(m[2] || 0);
    if (h > 24 || mi > 59) return null;
    return (h % 24) * 60 + mi;
  }
  m = t.match(/^(\d{3,4})$/);
  if (m) {
    const n = m[1].padStart(4, "0");
    const h = Number(n.slice(0, 2));
    const mi = Number(n.slice(2));
    if (h > 24 || mi > 59) return null;
    return (h % 24) * 60 + mi;
  }
  return null;
}

const todayMs = (opts) => {
  const t = Date.parse(opts && opts.today ? opts.today : "2026-12-09T23:59:59+09:00");
  return Number.isFinite(t) ? t : Date.parse("2026-12-09T23:59:59+09:00");
};

/* ── 갈래 ───────────────────────────────────────────────────── */
const LEAVE = /(휴가|연차|병가|공가|휴무|대체휴|off|leave|vacation|day\s*off)/i;
const NIGHT = /(야간|야근|숙직|밤|night|^n$|-n$|\bn\b)/i;
const LEAD = /(책임|주임|선임|리더|당직관|관리자|lead|chief|supervisor)/i;
const KNOWN = /(주간|오전|오후|낮|야간|야근|숙직|휴가|연차|병가|공가|휴무|day|morning|afternoon|evening|night|off|leave)/i;

const isLeave = (shift) => LEAVE.test(norm(shift));
const isNight = (r) => {
  if (NIGHT.test(r.shift)) return true;
  const s = r.startMin;
  if (s == null) return false;
  const h = Math.floor(s / 60);
  return h >= 22 || h < 6;
};

/* 주의 시작(월요일)의 UTC 자정 */
function weekStart(ms) {
  const d = new Date(ms);
  const wd = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - wd);
}

const d1 = (v) => Math.round(v * 10) / 10;

/* ── 판정 ───────────────────────────────────────────────────── */
export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (parsed.ok === false) return parsed;
  const rows = parsed.rows;
  if (!rows.length) return { ok: false, error: "empty" };

  const today = todayMs(opts);
  const findings = [];
  const add = (code, severity, records, data = {}) => findings.push({ code, severity, records, data });

  const shifts = [];
  const leaves = [];
  const people = new Map();

  for (const r of rows) {
    const ms = parseDate(r.dateRaw);
    const startMin = parseTime(r.startRaw);
    const endMinRaw = parseTime(r.endRaw);
    if (!people.has(r.id)) people.set(r.id, { id: r.id, name: r.name, rows: [] });
    const person = people.get(r.id);
    if (r.name && !person.name) person.name = r.name;
    person.rows.push(r);

    if (r.id === "" && !r.name) {
      add("row_unidentified", "high", ["?"], { line: r.line });
      continue;
    }
    if (ms == null) {
      add("date_unparsable", "high", [r.id], { line: r.line, sample: r.dateRaw });
      continue;
    }

    if (isLeave(r.shift)) {
      leaves.push({ ...r, ms });
      continue;
    }
    if (!KNOWN.test(r.shift)) add("shift_unknown", "low", [r.id], { line: r.line, shift: r.shift });
    if (startMin == null || endMinRaw == null) {
      add("time_unparsable", "high", [r.id], { line: r.line, sample: `${r.startRaw || "—"}–${r.endRaw || "—"}` });
      continue;
    }
    let duration = endMinRaw - startMin;
    if (duration <= 0) duration += 24 * 60;                       // 자정을 넘긴 교대
    if (duration > 12 * 60) add("shift_long", "high", [r.id], { line: r.line, hours: d1(duration / 60) });
    if (!r.role) add("role_missing", "low", [r.id], { line: r.line });

    const startMs = ms + startMin * 60 * 1000;
    const endMs = ms + endMinRaw * 60 * 1000 + (endMinRaw <= startMin ? 24 * 60 * 60 * 1000 : 0);
    shifts.push({
      id: r.id, name: r.name, dateMs: ms, date: dayLabel(ms), line: r.line,
      shift: r.shift, startMin, endMin: endMinRaw, startMs, endMs, duration,
      role: r.role, needRaw: r.needRaw, note: r.note,
      night: isNight({ shift: r.shift, startMin }),
    });
  }

  if (!shifts.length) return { ok: false, error: "empty" };

  /* 같은 사번·날짜·교대 중복 */
  const seen = new Map();
  for (const s of shifts) {
    const k = `${s.id}|${s.date}|${s.shift}`;
    if (seen.has(k)) add("dup_assignment", "med", [s.id], { date: s.date, shift: s.shift, line: s.line });
    seen.set(k, s);
  }

  /* 사번이 같은데 이름이 다른 경우 */
  for (const p of people.values()) {
    const names = [...new Set(p.rows.map((r) => r.name).filter(Boolean))];
    if (names.length > 1) add("name_conflict", "med", [p.id], { n: names.length });
  }

  /* ── 사람별 ─────────────────────────────────────────────── */
  const byPerson = new Map();
  for (const s of shifts) {
    if (!byPerson.has(s.id)) byPerson.set(s.id, []);
    byPerson.get(s.id).push(s);
  }

  let restChecks = 0;
  let restBad = 0;
  let streakChecks = 0;
  let streakBad = 0;
  let nightChecks = 0;
  let nightBad = 0;
  let hourChecks = 0;
  let hourBad = 0;

  const perPerson = [];
  for (const [id, list] of byPerson) {
    const evs = [...list].sort((a, b) => a.startMs - b.startMs || a.line - b.line);

    /* 휴식 간격 */
    let pRestBad = 0;
    for (let i = 1; i < evs.length; i++) {
      restChecks += 1;
      const gap = (evs[i].startMs - evs[i - 1].endMs) / 3600000;
      if (gap < 11) {
        restBad += 1;
        pRestBad += 1;
        add("rest_short", "high", [id], {
          gap: d1(gap), date: evs[i].date, prev: evs[i - 1].date,
          shift: evs[i].shift, line: evs[i].line,
        });
      }
    }

    /* 연속 근무일 — 하루씩 이어진 묶음을 세고, 6일을 넘긴 날 수만큼 감점 */
    const days = [...new Set(evs.map((e) => e.dateMs))].sort((a, b) => a - b);
    const runs = [];
    let run = [days[0]];
    for (let i = 1; i < days.length; i++) {
      streakChecks += 1;
      if ((days[i] - days[i - 1]) / 86400000 === 1) run.push(days[i]);
      else { runs.push(run); run = [days[i]]; }
    }
    runs.push(run);
    let maxRun = 0;
    for (const r2 of runs) {
      maxRun = Math.max(maxRun, r2.length);
      if (r2.length > 6) {
        streakBad += r2.length - 6;
        add("streak_long", "high", [id], { run: r2.length, date: dayLabel(r2[6]) });
      }
    }

    /* 야간 연속 — 2일을 넘긴 야간 묶음 */
    const nights = evs.filter((e) => e.night);
    const nRuns = [];
    let nrun = nights.length ? [nights[0]] : [];
    for (let i = 1; i < nights.length; i++) {
      nightChecks += 1;
      if ((nights[i].dateMs - nights[i - 1].dateMs) / 86400000 === 1) nrun.push(nights[i]);
      else { nRuns.push(nrun); nrun = [nights[i]]; }
    }
    if (nrun.length) nRuns.push(nrun);
    let maxNightRun = 0;
    for (const r2 of nRuns) {
      maxNightRun = Math.max(maxNightRun, r2.length);
      if (r2.length > 2) {
        nightBad += r2.length - 2;
        add("night_streak", "high", [id], { run: r2.length, date: r2[2].date });
      }
    }

    /* 주당 시간 */
    const weeks = new Map();
    for (const e of evs) {
      const w = weekStart(e.dateMs);
      weeks.set(w, (weeks.get(w) || 0) + e.duration / 60);
    }
    let maxWeek = 0;
    for (const [w, h] of weeks) {
      hourChecks += 1;
      maxWeek = Math.max(maxWeek, h);
      if (h > 52) {
        hourBad += 1;
        add("hours_week", "high", [id], { hours: d1(h), week: dayLabel(w) });
      }
    }

    const totalHours = evs.reduce((a, e) => a + e.duration / 60, 0);
    const weekends = evs.filter((e) => [0, 6].includes(weekday(e.dateMs))).length;

    perPerson.push({
      id, name: (people.get(id) || {}).name || "", shifts: evs.length, days: days.length,
      hours: totalHours, maxWeek, nights: nights.length, weekends,
      maxRun, maxNightRun, restBad: pRestBad,
      first: evs[0], last: evs[evs.length - 1],
    });
  }

  /* ── 날짜 × 교대 ─────────────────────────────────────────── */
  const groups = new Map();
  for (const s of shifts) {
    const key = `${s.date}|${s.shift}`;
    if (!groups.has(key)) groups.set(key, { date: s.date, dateMs: s.dateMs, shift: s.shift, list: [], needRaw: s.needRaw });
    const g = groups.get(key);
    g.list.push(s);
    if (s.needRaw && !g.needRaw) g.needRaw = s.needRaw;
  }

  /* 필요 인원: 대장에 적힌 값(교대별 최대) → 없으면 가장 흔한 편성 인원 */
  const needByShift = new Map();
  for (const g of groups.values()) {
    if (g.needRaw && /^\d+$/.test(g.needRaw)) {
      needByShift.set(g.shift, Math.max(needByShift.get(g.shift) || 0, Number(g.needRaw)));
    }
  }
  const modeByShift = new Map();
  {
    const counts = new Map();
    for (const g of groups.values()) {
      if (!counts.has(g.shift)) counts.set(g.shift, new Map());
      const m = counts.get(g.shift);
      m.set(g.list.length, (m.get(g.list.length) || 0) + 1);
    }
    for (const [shift, m] of counts) {
      const best = [...m.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0];
      modeByShift.set(shift, best[0]);
    }
  }

  let covChecks = 0;
  let covBad = 0;
  const dayRows = [];

  const knownDays = [...new Set(shifts.map((s) => s.dateMs))].sort((a, b) => a - b);
  const spanDays = [];
  if (knownDays.length) {
    for (let t = knownDays[0]; t <= knownDays[knownDays.length - 1]; t += 86400000) spanDays.push(t);
  }
  const knownShifts = [...new Set(shifts.map((s) => s.shift))].sort();

  for (const t of spanDays) {
    const label = dayLabel(t);
    if (!shifts.some((s) => s.date === label)) add("day_empty", "high", [label], { date: label });
    for (const sh of knownShifts) {
      const g = groups.get(`${label}|${sh}`);
      const need = needByShift.get(sh) || modeByShift.get(sh) || 1;
      const staffed = g ? g.list.length : 0;
      covChecks += 1;
      if (staffed < need) {
        covBad += 1;
        add("coverage_hole", "high", [label], { date: label, shift: sh, staffed, need });
      }
      const dayLead = shifts.find((s) => s.date === label && LEAD.test(s.role || ""));
      dayRows.push({
        date: label, dateMs: t, shift: sh, staffed, need,
        lead: dayLead ? (dayLead.name || dayLead.id) : "",
        night: g ? g.list.filter((s) => s.night).length : 0,
        ids: g ? g.list.map((s) => s.id) : [],
      });
    }
  }

  /* 책임자 */
  let leadChecks = 0;
  let leadBad = 0;
  for (const t of spanDays) {
    const label = dayLabel(t);
    const rowsForDay = shifts.filter((s) => s.date === label);
    if (!rowsForDay.length) continue;
    leadChecks += 1;
    if (!rowsForDay.some((s) => LEAD.test(s.role || ""))) {
      leadBad += 1;
      add("lead_missing", "med", [label], { date: label });
    }
  }

  /* 배분 균형: 1인당 편성 수와 야간·주말 부담의 편차 */
  let fairChecks = 0;
  let fairBad = 0;
  {
    const pool = perPerson.filter((p) => p.shifts >= 3);
    if (pool.length >= 3) {
      const meanShifts = pool.reduce((a, p) => a + p.shifts, 0) / pool.length;
      const loads = pool.map((p) => p.nights + p.weekends);
      const meanLoad = loads.reduce((a, b) => a + b, 0) / loads.length;
      pool.forEach((p, i) => {
        fairChecks += 2;
        if (Math.abs(p.shifts - meanShifts) > 2) {
          fairBad += 1;
          add("fair_spread", "med", [p.id], { kind: "shifts", value: p.shifts, mean: d1(meanShifts), diff: d1(Math.abs(p.shifts - meanShifts)) });
        }
        if (Math.abs(loads[i] - meanLoad) > 2.5) {
          fairBad += 1;
          add("fair_load", "med", [p.id], { value: loads[i], mean: d1(meanLoad), diff: d1(Math.abs(loads[i] - meanLoad)) });
        }
      });
    }
  }

  /* 휴가 반영 */
  let leaveChecks = 0;
  let leaveBad = 0;
  for (const lv of leaves) {
    leaveChecks += 1;
    const clash = shifts.filter((s) => s.id === lv.id && s.date === dayLabel(lv.ms));
    if (clash.length) {
      leaveBad += 1;
      add("leave_conflict", "high", [lv.id], { date: dayLabel(lv.ms), shift: clash[0].shift, line: lv.line });
    }
  }

  const axes = {
    rest: pct(restBad, restChecks, AXES[0].max),
    streak: pct(streakBad, streakChecks, AXES[1].max),
    night: pct(nightBad, nightChecks, AXES[2].max),
    hours: pct(hourBad, hourChecks, AXES[3].max),
    coverage: pct(covBad, covChecks, AXES[4].max),
    lead: pct(leadBad, leadChecks, AXES[5].max),
    fair: pct(fairBad, fairChecks, AXES[6].max),
    leave: pct(leaveBad, leaveChecks, AXES[7].max),
  };

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highPeople = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records).filter((r) => people.has(r) || byPerson.has(r)));
  const penalty = cut(45 * (highPeople.size / Math.max(byPerson.size, 1)), 45);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  const maxWeekAll = perPerson.reduce((a, p) => Math.max(a, p.maxWeek), 0);
  const stats = {
    people: byPerson.size,
    shifts: shifts.length,
    hours: d1(shifts.reduce((a, s) => a + s.duration / 60, 0)),
    days: spanDays.length,
    nights: shifts.filter((s) => s.night).length,
    maxWeek: d1(maxWeekAll),
    holes: covBad,
    emptyDays: findings.filter((f) => f.code === "day_empty").length,
    leaves: leaves.length,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    highPeople: highPeople.size,
    rawScore,
    penalty,
    worst: perPerson.reduce((a, p) => (p.maxWeek > (a?.maxWeek ?? -1) ? p : a), null),
  };

  return {
    ok: true, score, grade, band, axes, findings, ruleDate: RULE_DATE, version: VERSION,
    has: parsed.has, stats, people: perPerson.sort((a, b) => b.hours - a.hours), days: dayRows,
    span: spanDays.length ? { from: dayLabel(spanDays[0]), to: dayLabel(spanDays[spanDays.length - 1]) } : null,
  };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "en") {
  const head = lang === "en"
    ? ["date", "shift", "staffed", "required", "lead", "night", "verdict"]
    : ["날짜", "교대", "편성", "필요", "책임자", "야간", "판정"];
  const rows = r.days.map((d) => [
    d.date, d.shift, d.staffed, d.need, d.lead || "",
    d.night, d.staffed < d.need ? (lang === "en" ? "short" : "부족") : (lang === "en" ? "ok" : "충족"),
  ]);
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [head, ...rows].map((r2) => r2.map(esc).join(",")).join("\n") + "\n";
}
