import test from "node:test";
import assert from "node:assert/strict";
import { analyze, parseDate, parseTime, parseTable, toCsv, AXES } from "../assets/rota.js";
import { sample } from "../data/samples.js";

const run = (text) => analyze(text, { today: "2026-12-09T23:59:59+09:00" });
const HEAD = "사번,이름,날짜,교대,시작,종료,역할,필요인원,비고\n";

test("the flawed roster fails and names each unworkable place", () => {
  const r = run(sample("bad", "ko"));
  assert.equal(r.ok, true);
  assert.ok(r.score < 60, `score ${r.score}`);
  assert.equal(r.grade, "F");
  assert.equal(r.band, "poor");
  const codes = r.findings.map((f) => f.code);
  for (const c of ["rest_short", "streak_long", "night_streak", "hours_week", "coverage_hole", "lead_missing", "leave_conflict"]) {
    assert.ok(codes.includes(c), c);
  }
  assert.equal(r.stats.people, 6);
  assert.equal(r.stats.days, 14);
  assert.equal(r.stats.holes, 2);
  assert.equal(r.stats.maxWeek, 63);
});

test("a clean roster scores 100 and leaves no finding", () => {
  const r = run(sample("clean", "ko"));
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A");
  assert.equal(r.band, "ready");
  assert.equal(r.findings.length, 0);
  assert.equal(r.stats.shifts, 42);
  assert.equal(r.stats.leaves, 0);
});

test("Korean and English editions of each sample agree", () => {
  for (const kind of ["bad", "clean"]) {
    const ko = run(sample(kind, "ko"));
    const en = run(sample(kind, "en"));
    assert.equal(ko.score, en.score, kind);
    assert.deepEqual(ko.axes, en.axes, kind);
    assert.equal(ko.findings.length, en.findings.length, kind);
  }
});

test("a night followed by a day shift the next morning is a rest finding", () => {
  const text = HEAD +
    "E-1,김,2026-12-01,야간,22:00,07:00,책임,,\n" +
    "E-1,김,2026-12-02,주간,09:00,18:00,책임,,\n" +
    "E-2,이,2026-12-01,주간,09:00,18:00,담당,,\n" +
    "E-2,이,2026-12-02,주간,09:00,18:00,담당,,\n";
  const r = run(text);
  const f = r.findings.find((x) => x.code === "rest_short");
  assert.ok(f);
  assert.equal(f.severity, "high");
  assert.equal(f.data.gap, 2);
  assert.deepEqual(f.records, ["E-1"]);
});

test("three nights in a row is flagged, two are not", () => {
  const two = HEAD +
    "E-1,김,2026-12-01,야간,22:00,07:00,책임,,\n" +
    "E-1,김,2026-12-02,야간,22:00,07:00,책임,,\n" +
    "E-2,이,2026-12-01,주간,09:00,18:00,담당,,\n" +
    "E-2,이,2026-12-02,주간,09:00,18:00,담당,,\n";
  assert.equal(run(two).findings.filter((f) => f.code === "night_streak").length, 0);
  const three = two + "E-1,김,2026-12-03,야간,22:00,07:00,책임,,\n";
  const f = run(three).findings.find((x) => x.code === "night_streak");
  assert.ok(f);
  assert.equal(f.data.run, 3);
});

test("a seventh consecutive day is flagged", () => {
  let text = HEAD;
  for (let d = 1; d <= 7; d++) {
    text += `E-1,김,2026-12-0${d},주간,09:00,18:00,책임,,\n`;
    text += `E-2,이,2026-12-0${d},주간,09:00,18:00,담당,,\n`;
  }
  const f = run(text).findings.find((x) => x.code === "streak_long");
  assert.ok(f);
  assert.equal(f.data.run, 7);
});

test("over 52 hours in one week is flagged", () => {
  let text = HEAD;
  for (const d of ["07", "08", "09", "10", "11", "12"]) {
    text += `E-1,김,2026-12-${d},주간,09:00,18:00,책임,,\n`;
  }
  text += "E-2,이,2026-12-07,주간,09:00,18:00,담당,,\n";
  const f = run(text).findings.find((x) => x.code === "hours_week");
  assert.ok(f);
  assert.equal(f.data.hours, 54);
  assert.equal(f.data.week, "2026-12-07");
});

test("the most common headcount becomes the standard when no required column is given", () => {
  const text = "사번,이름,날짜,교대,시작,종료,역할\n" +
    "E-1,김,2026-12-01,주간,09:00,18:00,책임\n" +
    "E-2,이,2026-12-01,주간,09:00,18:00,담당\n" +
    "E-3,박,2026-12-02,주간,09:00,18:00,책임\n";
  const r = run(text);
  const f = r.findings.find((x) => x.code === "coverage_hole");
  assert.ok(f);
  assert.equal(f.data.date, "2026-12-02");
  assert.equal(f.data.need, 2);
});

test("an explicit required column overrides the mode", () => {
  const text = HEAD +
    "E-1,김,2026-12-01,야간,22:00,07:00,책임,2,\n" +
    "E-2,이,2026-12-02,야간,22:00,07:00,책임,2,\n";
  const r = run(text);
  assert.equal(r.stats.holes, 2);
});

test("a leave line on a working day is flagged", () => {
  const text = HEAD +
    "E-1,김,2026-12-01,주간,09:00,18:00,책임,,\n" +
    "E-2,이,2026-12-01,주간,09:00,18:00,담당,,\n" +
    "E-1,김,2026-12-01,휴가,,,담당,,연차\n";
  const f = run(text).findings.find((x) => x.code === "leave_conflict");
  assert.ok(f);
  assert.deepEqual(f.records, ["E-1"]);
});

test("a day without a lead is flagged", () => {
  const text = HEAD +
    "E-1,김,2026-12-01,주간,09:00,18:00,담당,,\n" +
    "E-2,이,2026-12-02,주간,09:00,18:00,책임,,\n";
  const f = run(text).findings.find((x) => x.code === "lead_missing");
  assert.ok(f);
  assert.equal(f.data.date, "2026-12-01");
});

test("a shift over twelve hours is flagged", () => {
  const text = HEAD + "E-1,김,2026-12-01,주간,07:00,21:00,책임,,\n";
  const f = run(text).findings.find((x) => x.code === "shift_long");
  assert.ok(f);
  assert.equal(f.data.hours, 14);
});

test("a missing required column is reported as a header error", () => {
  const r = run("사번,이름,날짜\nE-1,김,2026-12-01\n");
  assert.equal(r.ok, false);
  assert.equal(r.error, "header");
  assert.deepEqual(r.missing, ["shift", "start", "end"]);
});

test("an empty table is reported as empty", () => {
  assert.equal(run("").error, "empty");
  assert.equal(run("사번,이름,날짜,교대,시작,종료\n").error, "empty");
});

test("dates and times accept the formats a Korean office writes", () => {
  assert.equal(parseDate("2026-12-01"), Date.UTC(2026, 11, 1));
  assert.equal(parseDate("2026.12.01"), Date.UTC(2026, 11, 1));
  assert.equal(parseDate("2026년 12월 1일"), Date.UTC(2026, 11, 1));
  assert.equal(parseDate("2026-02-31"), null);
  assert.equal(parseTime("09:00"), 540);
  assert.equal(parseTime("9시"), 540);
  assert.equal(parseTime("2200"), 1320);
  assert.equal(parseTime("밤"), null);
});

test("a night shift that crosses midnight keeps its length", () => {
  const text = HEAD + "E-1,김,2026-12-01,야간,22:00,07:00,책임,,\nE-2,이,2026-12-01,주간,09:00,18:00,담당,,\n";
  const r = run(text);
  assert.equal(r.stats.hours, 18);
});

test("tab separated input is read the same as commas", () => {
  const tsv = HEAD.replace(/,/g, "\t") + "E-1\t김\t2026-12-01\t주간\t09:00\t18:00\t책임\t\t\n";
  const r = run(tsv);
  assert.equal(r.ok, true);
  assert.equal(r.stats.people, 1);
});

test("an unknown shift name is a low finding but still counted", () => {
  const text = HEAD + "E-1,김,2026-12-01,A조,09:00,18:00,책임,,\n";
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "shift_unknown" && f.severity === "low"));
  assert.equal(r.stats.shifts, 1);
});

test("the CSV export carries every date and shift", () => {
  const r = run(sample("clean", "ko"));
  const csv = toCsv(r, "en").trim().split("\n");
  assert.equal(csv.length, r.days.length + 1);
  assert.ok(csv[0].startsWith("date,shift,staffed"));
  const ko = toCsv(r, "ko").trim().split("\n");
  assert.ok(ko[0].startsWith("날짜,교대"));
});

test("no axis can exceed its own ceiling and the sum is 100", () => {
  assert.equal(AXES.reduce((a, s) => a + s.max, 0), 100);
  const r = run(sample("bad", "ko"));
  for (const s of AXES) {
    assert.ok(r.axes[s.key] >= 0 && r.axes[s.key] <= s.max, s.key);
  }
});

test("parsing keeps row numbers so a finding can point at a line", () => {
  const p = parseTable(HEAD + "E-1,김,2026-12-01,주간,09:00,18:00,책임,,\n");
  assert.equal(p.ok, true);
  assert.equal(p.rows[0].line, 2);
});
