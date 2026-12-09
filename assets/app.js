/*!
 * app.js — Rota 화면. 셈은 rota.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, VERSION, RULE_DATE } from "./rota.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `사람 ${NF.format(s.stats.people)}명 · 편성 ${NF.format(s.stats.shifts)}건 · ${NF.format(s.stats.days)}일 · 규칙 ${s.ruleDate}`,
    empty: "근무표를 기다리는 중입니다.",
    noDoc: "판정할 근무표가 없습니다.",
    badHeader: "머리글에서 사번·날짜·교대·시작·종료 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "근무표에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `신호 점수 합 ${d1(p)}`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 실제 결근과 현장 사정을 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      row_unidentified: { title: () => "사번도 이름도 없습니다", text: (d) => `행 ${d.line}에 사람을 가리키는 값이 없습니다. 이 줄은 어느 사람의 근무인지 셀 수 없습니다.` },
      date_unparsable: { title: () => "날짜를 읽지 못했습니다", text: (d) => `행 ${d.line}: “${d.sample || "—"}”. 2026-12-01 또는 2026.12.01 형식으로 적어 주세요.` },
      shift_unknown: { title: () => "무슨 교대인지 모르겠습니다", text: (d) => `행 ${d.line}의 교대 “${d.shift || "—"}”를 주간·야간으로 읽지 못했습니다. 이름을 맞추면 연속 근무를 셀 수 있습니다.` },
      time_unparsable: { title: () => "시작·종료 시각을 읽지 못했습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 09:00처럼 적어 주세요. 시각이 없으면 휴식과 주당 시간을 셀 수 없습니다.` },
      shift_long: { title: () => "한 교대가 12시간을 넘습니다", text: (d) => `행 ${d.line}의 근무가 ${d.hours}시간입니다. 12시간을 넘는 교대는 휴식으로 메우기 어렵습니다.` },
      role_missing: { title: () => "역할이 비었습니다", text: (d) => `행 ${d.line}에 역할이 없습니다. 책임자를 가릴 수 없습니다.` },
      dup_assignment: { title: () => "같은 날 같은 교대에 두 번 섰습니다", text: (d) => `행 ${d.line}: ${d.date} ${d.shift}가 겹칩니다. 한 줄은 지우거나 다른 교대로 옮기세요.` },
      name_conflict: { title: () => "한 사번에 이름이 여럿입니다", text: (d) => `사번 ${d.id || ""}에 이름이 ${NF.format(d.n)}가지입니다. 사번이 잘못 적혔는지 확인하세요.` },
      rest_short: { title: () => "쉬지 못하고 다시 섭니다", text: (d) => `${d.prev} 근무를 마치고 ${d.date} ${d.shift}까지 ${d.gap}시간밖에 남지 않았습니다. 11시간이 기준입니다.` },
      streak_long: { title: () => "연속 근무가 너무 깁니다", text: (d) => `${d.date}까지 ${NF.format(d.run)}일을 쉬지 않고 섰습니다. 6일이 기준입니다.` },
      night_streak: { title: () => "야간이 사흘 넘게 이어집니다", text: (d) => `${d.date}까지 야간을 ${NF.format(d.run)}일 연속 섰습니다. 야간은 이틀까지가 한 묶음입니다.` },
      hours_week: { title: () => "주 52시간을 넘었습니다", text: (d) => `${d.week}로 시작하는 주에 ${d.hours}시간을 섰습니다. 연장 한도는 12시간, 합계 52시간입니다.` },
      coverage_hole: { title: () => "그 자리가 비었습니다", text: (d) => `${d.date} ${d.shift}에 ${NF.format(d.staffed)}명이 섰습니다. 필요 인원은 ${NF.format(d.need)}명입니다.` },
      day_empty: { title: () => "편성이 아예 없는 날입니다", text: (d) => `${d.date}에 근무가 한 건도 없습니다. 그날은 아무도 서지 않습니다.` },
      lead_missing: { title: () => "책임자가 없는 날입니다", text: (d) => `${d.date}에 책임·주임·선임 같은 역할이 한 명도 없습니다. 그날의 판단 책임이 비어 있습니다.` },
      fair_spread: { title: () => "한 사람에게 몰렸습니다", text: (d) => `편성 ${NF.format(d.value)}건으로 사람 평균 ${d1(d.mean)}건에서 ${d1(d.diff)}건 벗어났습니다.` },
      fair_load: { title: () => "야간·주말이 한쪽에 몰렸습니다", text: (d) => `야간과 주말을 합쳐 ${NF.format(d.value)}번으로 평균 ${d1(d.mean)}번에서 ${d1(d.diff)}번 벗어났습니다.` },
      leave_conflict: { title: () => "휴가인데 근무가 있습니다", text: (d) => `${d.date}에 휴가로 적었지만 ${d.shift} 근무가 있습니다(행 ${d.line}).` },
    },
    penaltyNote: (d) => `감점 −${d1(d.penalty)}점 · 높은 지적이 붙은 사람 ${NF.format(d.highPeople)}/${NF.format(d.people)}명`,
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 실제 결근과 현장 사정을 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      rest: "야간 다음 날 주간을 다른 사람과 맞바꾸세요. 하루를 비우면 11시간이 남습니다.",
      streak: "6일을 넘긴 구간에서 하루를 빼 다른 사람에게 넘기세요. 빈자리는 다음 날로 옮겨도 됩니다.",
      night: "야간은 이틀까지가 한 묶음입니다. 사흘째 밤은 다른 사람의 밤과 맞바꾸세요.",
      hours: "52시간을 넘긴 주에서 하루를 덜어 다음 주나 다른 사람에게 넘기세요.",
      coverage: "비어 있는 날짜·교대에 사람을 채우거나, 필요 인원을 규정에 맞게 다시 적으세요.",
      lead: "그날 책임자(책임·주임·선임)를 한 명 지정하세요. 없으면 판단 책임이 비어 있습니다.",
      fair: "한 사람에게 몰린 편성을 덜 선 사람과 바꾸세요. 야간과 주말은 사람마다 비슷해야 오래 갑니다.",
      leave: "휴가로 적은 날의 근무를 다른 사람에게 넘기세요. 그날 두 곳에 서면 둘 다 비게 됩니다.",
    },
    mapNote: (n) => `${NF.format(n)}명`,
    chainNote: (n) => `${NF.format(n)}칸`,
    chainHint: (n) => (n ? `${NF.format(n)}개 날짜·교대 칸을 보여 줍니다. ‘부족’은 필요 인원보다 적게 선 칸, ‘여유’는 더 많이 선 칸입니다.` : "—"),
    verdict: { ok: "충족", bad: "부족", over: "여유" },
    band: {
      ready: "그대로 걸어도 되는 표 — 남은 것은 현장 사정 확인",
      partial: "손볼 자리가 있는 표 — 높은 지적부터",
      poor: "지켜지기 어려운 표 — 빈자리와 연속 근무부터",
    },
    headers: { date: "날짜", shift: "교대", staffed: "편성", need: "필요", lead: "책임자", night: "야간", verdict: "판정" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      const top = r.people[0];
      return [
        `사람 ${NF.format(r.stats.people)}명의 편성 ${NF.format(r.stats.shifts)}건(${NF.format(r.stats.days)}일)을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
        `야간 ${NF.format(r.stats.nights)}건, 휴가 ${NF.format(r.stats.leaves)}건, 빈자리 ${NF.format(r.stats.holes)}칸이고, 가장 많이 선 사람은 ${top ? `${top.name || top.id} ${NF.format(top.shifts)}건(${d1(top.hours)}시간)` : "없음"}입니다.`,
        `지적은 모두 ${NF.format(r.findings.length)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})입니다. 신호 점수 합 ${d1(r.stats.rawScore)}점에서 높은 지적이 붙은 사람 ${NF.format(r.stats.highPeople)}명의 비율만큼 ${d1(r.stats.penalty)}점을 빼 최종 ${r.score.toFixed(1)} ${r.grade}입니다.`,
        lost.length ? `가장 많이 잃은 신호는 ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).ko} ${d1(x.lost)}점`).join(" · ")}입니다.` : "잃은 신호가 없습니다.",
        `이 도구는 근무표에 적힌 값만 봅니다. 실제 결근과 대체 근무, 자격과 건강 상태, 단체협약의 가산 수당은 확인하지 못합니다. 기준은 「근로기준법」 제50조·제53조와 같은 법 시행령 제28조, 「산업안전보건법」 제128조, 고용노동부 교대제 지침입니다.`,
      ].filter(Boolean);
    },
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.people)} staff · ${NF.format(s.stats.shifts)} shifts · ${NF.format(s.stats.days)} days · rules ${s.ruleDate}`,
    empty: "Waiting for a roster.",
    noDoc: "No roster to judge.",
    badHeader: "No staff, date, shift, start or end column was found in the header. Put the column names on the first line.",
    emptyTable: "The roster has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `signal total ${d1(p)}`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking real absences and conditions on the ground.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      row_unidentified: { title: () => "No staff id or name", text: (d) => `Line ${d.line} carries nothing that identifies a person, so the shift cannot be counted for anyone.` },
      date_unparsable: { title: () => "The date cannot be read", text: (d) => `Line ${d.line}: “${d.sample || "—"}”. Write 2026-12-01 or 2026.12.01.` },
      shift_unknown: { title: () => "The shift type is unclear", text: (d) => `Line ${d.line} reads “${d.shift || "—"}”, which is neither day nor night. Name it so consecutive work can be counted.` },
      time_unparsable: { title: () => "Start or end time cannot be read", text: (d) => `Line ${d.line}: “${d.sample}”. Write 09:00. Without times, rest and weekly hours cannot be counted.` },
      shift_long: { title: () => "One shift runs over 12 hours", text: (d) => `Line ${d.line} is ${d.hours} hours. A shift over 12 hours cannot be covered by rest.` },
      role_missing: { title: () => "The role is blank", text: (d) => `Line ${d.line} has no role, so the lead cannot be identified.` },
      dup_assignment: { title: () => "Two shifts on the same day", text: (d) => `Line ${d.line}: ${d.date} ${d.shift} repeats. Delete the line or move it to another shift.` },
      name_conflict: { title: () => "One staff id, several names", text: (d) => `Staff ${d.id || ""} carries ${NF.format(d.n)} names. Check whether the id is wrong.` },
      rest_short: { title: () => "Back on shift without resting", text: (d) => `After the ${d.prev} shift only ${d.gap} hours remain before ${d.date} ${d.shift}. The standard is 11.` },
      streak_long: { title: () => "Consecutive work runs too long", text: (d) => `Working ${NF.format(d.run)} days without a break up to ${d.date}. The standard is six.` },
      night_streak: { title: () => "More than two nights in a row", text: (d) => `${NF.format(d.run)} nights in a row up to ${d.date}. Two is one block.` },
      hours_week: { title: () => "Over 52 hours in a week", text: (d) => `${d.hours} hours in the week starting ${d.week}. Overtime is capped at 12 hours, 52 in total.` },
      coverage_hole: { title: () => "The slot is short", text: (d) => `${d.date} ${d.shift} has ${NF.format(d.staffed)} staff; ${NF.format(d.need)} are required.` },
      day_empty: { title: () => "No one at all that day", text: (d) => `${d.date} has no shift at all. No one is on duty.` },
      lead_missing: { title: () => "No lead that day", text: (d) => `${d.date} has no lead, supervisor or chief role. The judgement for that day has no owner.` },
      fair_spread: { title: () => "One person carries it", text: (d) => `${NF.format(d.value)} shifts against an average of ${d1(d.mean)}, ${d1(d.diff)} away.` },
      fair_load: { title: () => "Nights and weekends land on one side", text: (d) => `${NF.format(d.value)} nights and weekend shifts against an average of ${d1(d.mean)}, ${d1(d.diff)} away.` },
      leave_conflict: { title: () => "Leave day rostered", text: (d) => `${d.date} is recorded as leave, yet a ${d.shift} shift is on the roster (line ${d.line}).` },
    },
    penaltyNote: (d) => `−${d1(d.penalty)} pts · ${NF.format(d.highPeople)} of ${NF.format(d.people)} staff carry a high finding`,
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking real absences and conditions on the ground.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      rest: "Swap the day after a night with another person. One clear day returns 11 hours.",
      streak: "Take one day out of the run past six and hand it to someone else; the gap can move to the next day.",
      night: "Two nights is one block. Swap the third night with another person's night.",
      hours: "Take one day out of the week over 52 hours and move it to the next week or another person.",
      coverage: "Staff the empty date and shift, or write the required headcount to match the actual rule.",
      lead: "Name one lead (chief, supervisor, senior) for that day. Without one, the day has no owner.",
      fair: "Swap the overloaded shifts with someone who carries less. Nights and weekends must be shared to last.",
      leave: "Move the shift on a leave day to another person. Standing in two places leaves both empty.",
    },
    mapNote: (n) => `${NF.format(n)} staff`,
    chainNote: (n) => `${NF.format(n)} slots`,
    chainHint: (n) => (n ? `${NF.format(n)} date-and-shift slots shown. “Short” is below the required headcount; “over” is above it.` : "—"),
    verdict: { ok: "met", bad: "short", over: "over" },
    band: {
      ready: "A roster fit to post — what remains is checking conditions on the ground",
      partial: "A roster with places to fix — start with the high findings",
      poor: "A roster that cannot hold — empty slots and long runs first",
    },
    headers: { date: "Date", shift: "Shift", staffed: "Staffed", need: "Needed", lead: "Lead", night: "Night", verdict: "Verdict" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      const top = r.people[0];
      return [
        `${NF.format(r.stats.shifts)} shifts of ${NF.format(r.stats.people)} staff over ${NF.format(r.stats.days)} days were judged on eight signals, rules ${r.ruleDate}.`,
        `${NF.format(r.stats.nights)} are nights, ${NF.format(r.stats.leaves)} leave records, and ${NF.format(r.stats.holes)} slots are short; the busiest person is ${top ? `${top.name || top.id} with ${NF.format(top.shifts)} shifts (${d1(top.hours)} hours)` : "none"}.`,
        `${NF.format(r.findings.length)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low). From a signal total of ${d1(r.stats.rawScore)}, ${d1(r.stats.penalty)} points were deducted for the share of staff with a high finding, leaving ${r.score.toFixed(1)} ${r.grade}.`,
        lost.length ? `The signals that lost the most are ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).en} ${d1(x.lost)} pts`).join(" · ")}.` : "No signal lost points.",
        "This tool sees only the values written in the roster. It cannot verify real absences, cover arrangements, qualifications, health, or collective-agreement premiums. The rules follow Articles 50 and 53 of the Labour Standards Act, Article 28 of its Enforcement Decree, Article 128 of the Occupational Safety and Health Act, and the Ministry of Employment and Labour's shift-work guidance.",
      ].filter(Boolean);
    },
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-people", "#k-shifts", "#k-holes", "#k-maxweek"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#fix-cards", "#fix-list", "#report-body", "#record-chart"]) $(id).innerHTML = "";
  $("#chain-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#chain-note").textContent = "—";
  $("#chain-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#axes-note").textContent = t.axesNote(r.stats.rawScore);
  $("#penalty-note").textContent = t.penaltyNote(r.stats);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderPeople(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  return { title: c.title(f.data || {}), text: c.text(f.data || {}) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "findings__empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.records && f.records.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      const list2 = f.records.slice(0, 4).join(", ");
      where.textContent = `${list2}${f.records.length > 4 ? ` +${f.records.length - 4}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderPeople(r) {
  const box = $("#record-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.people.length);
  const maxScale = Math.max(52, ...r.people.map((p) => p.hours));
  const sorted = [...r.people].sort((a, b) => b.hours - a.hours);
  for (const p of sorted) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = p.maxWeek > 52 ? "tight" : p.maxWeek > 45 ? "watch" : "ok";
    el.title = `${p.id} · ${p.name}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = p.name || p.id;
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (p.hours / maxScale) * 100))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = `${(52 / maxScale) * 100}%`;
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = `${d1(p.hours)}h`;
    el.append(name, track, val);
    box.appendChild(el);
  }

  $("#k-people").textContent = NF.format(r.stats.people);
  $("#k-shifts").textContent = NF.format(r.stats.shifts);
  $("#k-holes").textContent = NF.format(r.stats.holes);
  $("#k-maxweek").textContent = `${d1(r.stats.maxWeek)}h`;

  const tb = $("#chain-table tbody");
  tb.innerHTML = "";
  $("#chain-note").textContent = t.chainNote(r.days.length);
  $("#chain-hint").textContent = t.chainHint(r.days.length);
  for (const d of r.days) {
    const kind = d.staffed < d.need ? "bad" : d.staffed > d.need ? "over" : "ok";
    const cells = [
      [d.date, "num"],
      [d.shift, "name"],
      [NF.format(d.staffed), "num"],
      [NF.format(d.need), "num"],
      [d.lead || "—", d.lead ? "" : "bad"],
      [NF.format(d.night), "num"],
      [t.verdict[kind], kind === "bad" ? "bad" : kind === "over" ? "" : "ok"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      if (cls === "num") td.className = "num";
      else if (cls === "name") td.className = "name";
      else if (cls === "bad") td.dataset.k = "bad";
      else if (cls === "ok") td.dataset.k = "ok";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = EN ? "Copied." : "복사했습니다.";
  } catch (e) {
    statusEl.textContent = EN ? "Could not copy. Select the text and copy it yourself." : "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.";
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Roster verdict — Rota" : "편성 지속 가능성 판정 — Rota"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("rota-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("rota-slots.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
