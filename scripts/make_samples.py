#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Rota 표본 두 장(고칠 것투성이 / 갖춘)을 만든다. 가상 기관(한빛기록관)·가상 인물.

  python3 scripts/make_samples.py        → data/samples.js

규칙을 만족하는 편성표를 먼저 만들고(제약 탐색), 거기서 결함을 하나씩 심어 '나쁜' 표본을 만든다.
"""
from __future__ import annotations

import datetime
import json
import pathlib
import random

ROOT = pathlib.Path(__file__).resolve().parents[1]

PEOPLE = [
    ("E-101", "김서연", "Kim Seoyeon"),
    ("E-102", "이도현", "Lee Dohyeon"),
    ("E-103", "박정우", "Park Jeongwoo"),
    ("E-104", "최민지", "Choi Minji"),
    ("E-105", "정하람", "Jeong Haram"),
    ("E-106", "한지훈", "Han Jihun"),
]
IDS = [p[0] for p in PEOPLE]
DAYS = ["2026-12-%02d" % d for d in range(1, 15)]
D, N = "D", "N"                     # 주간 / 야간
SHIFT = {
    "ko": {D: ("주간", "09:00", "18:00"), N: ("야간", "22:00", "07:00")},
    "en": {D: ("Day", "09:00", "18:00"), N: ("Night", "22:00", "07:00")},
}
ROLE = {"ko": {True: "책임", False: "담당"}, "en": {True: "Lead", False: "Staff"}}
HEAD = {
    "ko": "사번,이름,날짜,교대,시작,종료,역할,필요인원,비고",
    "en": "staff,name,date,shift,start,end,role,required,note",
}


def weekday(date: str) -> int:
    y, m, d = (int(x) for x in date.split("-"))
    return datetime.date(y, m, d).weekday()      # 월=0, 일=6


def solve(seed: int) -> dict[str, dict[str, str]] | None:
    """날짜 → {사번: D|N}. 같은 교대는 이어도 되고, 교대가 바뀌면 하루를 비운다."""
    rnd = random.Random(seed)
    plan: dict[str, dict[str, str]] = {d: {} for d in DAYS}
    last: dict[str, tuple[str, str] | None] = {p: None for p in IDS}
    streak = {p: 0 for p in IDS}
    nightrun = {p: 0 for p in IDS}
    weekcount: dict[tuple[str, int], int] = {}
    load = {p: 0 for p in IDS}
    night = {p: 0 for p in IDS}
    count = {p: 0 for p in IDS}

    def week_key(date: str) -> int:
        i = DAYS.index(date)
        return (i - (weekday(date))) // 7

    def eligible(pid: str, date: str, kind: str) -> bool:
        prev = last[pid]
        if prev is not None:
            gap = DAYS.index(date) - DAYS.index(prev[0])
            if gap == 0:
                return False
            if gap == 1 and prev[1] != kind:
                return False
        if streak[pid] >= 6:
            return False
        if kind == N and nightrun[pid] >= 2:
            return False
        if weekcount.get((pid, week_key(date)), 0) >= 5:
            return False
        return True

    def place(date: str, kind: str, pid: str) -> None:
        plan[date][pid] = kind
        prev = last[pid]
        gap = 1 if prev and DAYS.index(date) - DAYS.index(prev[0]) == 1 else 0
        streak[pid] = streak[pid] + 1 if gap else 1
        nightrun[pid] = (nightrun[pid] + 1 if gap else 1) if kind == N else 0
        last[pid] = (date, kind)
        weekcount[(pid, week_key(date))] = weekcount.get((pid, week_key(date)), 0) + 1
        count[pid] += 1
        if kind == N:
            night[pid] += 1
            load[pid] += 1
        if weekday(date) >= 5:
            load[pid] += 1

    for date in DAYS:
        for kind, n in ((N, 1), (D, 2)):
            pool = [p for p in IDS if p not in plan[date] and eligible(p, date, kind)]
            pool.sort(key=lambda p: (count[p], load[p], night[p] if kind == N else 0, rnd.random()))
            if len(pool) < n:
                return None
            for pid in pool[:n]:
                place(date, kind, pid)

    loads = [load[p] for p in IDS]
    mean = sum(loads) / len(loads)
    if any(abs(x - mean) > 2.5 for x in loads):
        return None
    if any(abs(count[p] - 7) > 2 for p in IDS):
        return None
    return plan


def build_clean() -> dict[str, dict[str, str]]:
    for seed in range(1, 20000):
        plan = solve(seed)
        if plan:
            print(f"clean plan — seed {seed}")
            return plan
    raise SystemExit("no plan found")


def rows(plan: dict[str, dict[str, str]], lang: str, skip_role: set[tuple[str, str]] = frozenset()) -> list[list[str]]:
    out = []
    for date in DAYS:
        assigned = sorted(plan[date].items(), key=lambda kv: (kv[1] != D, kv[0]))
        lead = next((pid for pid, kind in assigned if kind == D), assigned[0][0] if assigned else None)
        for pid, kind in assigned:
            name = dict((p[0], p[1] if lang == "ko" else p[2]) for p in PEOPLE)[pid]
            label, start, end = SHIFT[lang][kind]
            role = ROLE[lang][pid == lead]
            if (pid, date) in skip_role:
                role = ROLE[lang][False]
            out.append([pid, name, date, label, start, end, role, "", ""])
    return out


def main() -> None:
    plan = build_clean()
    bad = {d: dict(v) for d, v in plan.items()}
    notes: list[str] = []

    def put(date: str, pid: str, kind: str) -> None:
        if bad[date].get(pid) != kind:
            bad[date][pid] = kind
            notes.append(f"{date} {pid} → {'주간' if kind == D else '야간'}")

    def drop(date: str, pid: str) -> None:
        if pid in bad[date]:
            del bad[date][pid]
            notes.append(f"{date} {pid} 자리 비움")

    # 1) 야간 다음 날 주간 — 휴식 2시간 (12-01 야간 → 12-02 주간)
    put("2026-12-02", "E-101", D)

    # 2) 9일 연속 + 주 52시간 초과 (12-05 ~ 12-13)
    for d in ("2026-12-05", "2026-12-07", "2026-12-10", "2026-12-12"):
        put(d, "E-105", D)

    # 3) 야간 4연속 (12-03 ~ 12-06)
    put("2026-12-04", "E-104", N)
    put("2026-12-05", "E-104", N)

    # 4) 야간이 통째로 빈 날 (12-09)
    drop("2026-12-09", "E-103")

    # 5) 주간이 한 명뿐인 날 (12-12)
    drop("2026-12-14", "E-101")

    # 6) 책임자 없는 날 — 12-07 전원 '담당'
    skip_role = {(pid, "2026-12-07") for pid in bad["2026-12-07"]}
    notes.append("12-07 책임자 없음")

    # 7) 휴가인데 근무 — 12-11
    leave_pid = "E-103"
    notes.append(f"12-11 휴가·근무 겹침({leave_pid})")

    payload = {}
    for lang in ("ko", "en"):
        def text(plan_map, skip=frozenset(), extra_leave=False):
            lines = [HEAD[lang]]
            for r in rows(plan_map, lang, skip):
                lines.append(",".join(r))
            if extra_leave and leave_pid:
                name = next(p[1] if lang == "ko" else p[2] for p in PEOPLE if p[0] == leave_pid)
                lines.append(",".join([leave_pid, name, "2026-12-11", "휴가" if lang == "ko" else "Leave",
                                       "", "", ROLE[lang][False], "", "연차" if lang == "ko" else "annual leave"]))
            return "\n".join(lines)
        payload[lang] = {"bad": text(bad, skip_role, True), "clean": text(plan)}

    js = "/*!\n * samples.js — Rota 표본 근무표. 한빛기록관의 가상 당직표다. 가상 기관·가상 인물.\n */\n"
    js += "const KO = " + json.dumps(payload["ko"], ensure_ascii=False, indent=2) + ";\n\n"
    js += "const EN = " + json.dumps(payload["en"], ensure_ascii=False, indent=2) + ";\n\n"
    js += "export function sample(kind, lang = \"ko\") {\n  const box = lang === \"en\" ? EN : KO;\n  return box[kind] || box.bad;\n}\n\n"
    js += "export const SAMPLES = { ko: KO, en: EN };\n"
    (ROOT / "data" / "samples.js").write_text(js, encoding="utf-8")
    print("\n".join("  · " + n for n in notes))
    print("data/samples.js written")


if __name__ == "__main__":
    main()
