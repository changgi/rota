#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Rota 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Rota — can this duty roster hold",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Can this duty roster hold",
        "og:description": "Paste a duty or shift roster and Rota judges it on rest between shifts, consecutive days, consecutive nights, weekly hours, daily headcount, shift lead, fair share of nights and weekends, and leave — with the unworkable slots pointed out by row. The roster is never sent.",
        "twitter:title": "Rota — can this duty roster hold",
        "twitter:description": "Where someone stands four nights running or returns without rest, by row. In the browser only.",
        "description": "Judge a duty or shift roster on rest, consecutive days, consecutive nights, weekly hours, daily headcount, shift lead, fair share and leave, and see unworkable slots by row. The roster never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Rota 홈": "Rota home",
    "당직·교대 편성 판정": "Duty roster check",
    "주요 섹션": "Main sections",
    "근무표": "Roster",
    "판정": "Verdict",
    "사람": "People",
    "할 일": "To do",
    "보고서": "Report",
    "기준": "Rules",
    "근무표 넣기로 바로 가기": "Skip to the roster",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 당직표는": "Can this duty roster",
    "지켜질 수 있는가": "actually hold",
    "당직·교대 근무표를 그대로 넣으면 사람마다 여덟 신호 — 교대 사이의 휴식, 연속 근무일, 야간 연속, 주당 시간, 날마다 필요한 인원, 책임자, 야간과 주말의 배분, 휴가 반영 — 를 견주어 지켜지지 않을 자리를 행 번호로 짚습니다. 한 사람이 나흘 밤을 이어 서거나 쉬지 못한 채 다시 서면 그 표는 그 주에 이미 무너집니다. 근무표는 저장되지도 전송되지도 않습니다.": "Paste a duty or shift roster as it is: for each person eight signals — rest between shifts, consecutive working days, consecutive nights, weekly hours, the headcount each day needs, the shift lead, the share of nights and weekends, and respect for leave — are compared, and the places that cannot hold are pointed out by row. If one person stands four nights running or returns without resting, the roster has already broken that week. The roster is neither stored nor sent.",
    "바로 판정하기": "Judge the sample",
    "내 근무표 넣기": "Try my own roster",
    "판정 기준": "Verdict rules",
    "판정 신호": "decision signals",
    "시간 휴식": "hours of rest",
    "주당 상한": "weekly cap",
    "전송": "sent",
    "표본 · 한빛기록관 2026년 12월 당직표": "Sample · Hanbit Records Centre, December 2026 duty roster",
    "6명 · 14일 · 47건": "6 staff · 14 days · 47 shifts",
    "지적 11건": "11 findings",
    "휴식 간격": "Rest gap",
    "연속 근무": "Consecutive days",
    "날마다 인원": "Daily headcount",
    "야간 연속": "Consecutive nights",
    "사람": "Person",
    "정하람": "Jeong Haram",
    "최민지": "Choi Minji",
    "10일 연속": "10 days straight",
    "야간 4연속": "4 nights straight",
    "12월 9일": "9 December",
    "야간 결원": "night short",
    "주 52시간 초과": "over 52 h a week",
    "빈자리": "short slots",
    "높음": "High",
    # ── 01 근무표 ────────────────────────────────────────────────
    "01 — 근무표": "01 — Roster",
    "근무표를 그대로 넣으세요": "Paste the roster as it is",
    "머리글 한 줄과 편성 한 건마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 그대로 붙여넣어도 됩니다. 사번이 같은 줄끼리 한 사람으로 묶어 날짜와 시각 차례로 읽습니다. 근무표는 브라우저 안에서만 읽습니다.": "One header line and one line per shift is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Lines with the same staff id are read as one person, in date and time order. The roster is read in the browser only.",
    "당직·교대 근무표": "Duty and shift roster",
    "근무표 파일 고르기": "Choose a roster file",
    "표본 — 지켜지지 않는 표": "Sample — a roster that cannot hold",
    "표본 — 지켜지는 표": "Sample — a roster that holds",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 사번, 이름, 날짜, 교대, 시작, 종료, 역할, 필요인원, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다. 휴가는 교대 칸에 ‘휴가’로 한 줄 적으면 됩니다.": "Header example — staff id, name, date, shift, start, end, role, required, note. Column names may differ slightly; absent columns are skipped. Record leave as one line with “leave” in the shift column.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 표는 그대로 지켜지는가": "Can this roster be worked as written",
    "신호별 점수는 사람과 날짜마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 사람의 비율만큼 감점을 적용합니다 — 한 사람이라도 지킬 수 없는 표라면 평균이 높아도 그대로 걸 수 없기 때문입니다. 점수와 별도로, 높은 지적은 게시 전에 반드시 고칩니다.": "Each signal score sums the pass rate across people and days. A deduction is then applied for the share of people carrying a high finding — a roster one person cannot work cannot be posted just because the average is high. Apart from the score, every high finding must be fixed before posting.",
    "편성 지속 가능성 점수": "Roster sustainability score",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    # ── 03 사람과 날짜 ───────────────────────────────────────────
    "03 — 사람과 날짜": "03 — People and days",
    "누가 너무 많이 서고, 어디가 비었나": "Who stands too much, and where the gap is",
    "막대 하나가 사람 한 명이고, 길이는 그 사람의 총 근무시간입니다. 막대 위의 흰 세로선이 주 52시간 자리이고, 그것을 넘긴 사람은 주당 한도도 넘겼습니다. 표는 날짜와 교대마다 실제로 몇 명이 서는지 보여 줍니다 — 필요 인원보다 적은 칸이 그날의 빈자리입니다.": "One bar is one person and its length is that person's total hours. The white line on each bar marks 52 hours a week; anyone past it has also passed the weekly cap. The table shows how many people actually stand on each date and shift — a slot below the required headcount is that day's gap.",
    "편성": "Shifts",
    "최대 주당 시간": "Max weekly hours",
    "사람별 근무시간": "Hours by person",
    "주 45시간 이내": "within 45 h a week",
    "45–52시간": "45–52 h",
    "52시간 초과": "over 52 h",
    "날짜·교대별 편성": "Roster by date and shift",
    "날짜": "Date",
    "교대": "Shift",
    "필요": "Needed",
    "책임자": "Lead",
    "야간": "Night",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 바꿀 세 가지": "Three things to change now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 사람을 바꾸는 것이 아니라 자리를 바꾸는 것이 먼저입니다 — 같은 인원으로도 빈자리와 연속 근무는 대개 사흘치만 옮겨도 풀립니다. 고친 뒤 같은 표를 다시 넣어 점수와 빈자리가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. Moving slots comes before moving people — with the same staff, empty slots and long runs usually clear by shifting three days. After fixing, put the same roster in again and record how the score and the short slots move.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(사람 수, 편성 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 근무표를 대신 고치지 않고, 게시 전 점검과 다음 달 편성 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — staff count, shift count, the rules applied and their source. This report does not rewrite the roster; it leaves the evidence to bring to a pre-posting check and next month's rostering meeting.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 기준 ──────────────────────────────────────────────────
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "휴식은 교대 사이에 실제로 남아야 한다": "Rest must actually remain between shifts",
    "「근로기준법」 제50조(근로시간)·제53조(연장 근로의 제한)와 같은 법 시행령 제28조는 주 12시간을 넘는 연장을 금지하므로 주 52시간을 상한으로 잡고, 한 교대는 12시간을 넘지 않는 것으로 봅니다. 교대 사이 11시간 휴식은 「산업안전보건법」 제128조(야간작업의 건강보호)와 고용노동부의 교대제 지침이 권고하는 선입니다. 기관 규정이 더 길면 기관 값을 따르세요. 야간 교대는 시작이 22시 이후이거나 끝이 6시 이전인 편성입니다.": "Articles 50 (working hours) and 53 (limits on overtime) of the Labour Standards Act and Article 28 of its Enforcement Decree forbid overtime beyond 12 hours a week, so 52 hours is the weekly cap and one shift is taken not to exceed 12 hours. Eleven hours of rest between shifts is the line recommended by Article 128 (health protection for night work) of the Occupational Safety and Health Act and the Ministry of Employment and Labour's shift-work guidance. Where an institution's own rule is longer, follow it. A night shift is one starting at or after 22:00 or ending before 06:00.",
    "세우는 사람이 아니라 서는 사람을 본다": "Look at who stands, not who writes the roster",
    "연속 근무는 6일, 야간 연속은 2일까지 봅니다. 날마다 필요한 인원은 표에 적힌 필요인원 값을 쓰고, 없으면 그 교대에서 가장 흔한 편성 인원을 기준으로 삼습니다. 하루에 책임자(책임·주임·선임·당직관 등)가 한 명도 없으면 그날의 판단 책임이 비어 있는 것으로 봅니다. 휴가로 적은 날에 근무가 겹치면 그 사람은 그날 두 곳에 서게 됩니다.": "Consecutive work is read up to six days and consecutive nights up to two. The headcount a day needs comes from the required column when present, otherwise from the most common headcount for that shift. A day with no lead (chief, supervisor, senior, duty officer) is read as having no owner for its judgement. A shift falling on a day recorded as leave puts that person in two places at once.",
    "근무표는 남지 않는다": "The roster does not stay",
    "붙여넣은 근무표는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 인물과 가상 편성입니다.": "A pasted roster is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented institution, invented people and an invented roster.",
    "이 도구는 근무표에 적힌 값만 봅니다. 실제 결근과 대체 근무, 서는 사람의 자격과 건강 상태, 현장의 인원 사정, 단체협약의 가산 수당은 확인하지 못합니다. 기관의 복무 규정이 이 기준과 다르면 기관 규정을 먼저 따르세요.": "This tool sees only the values written in the roster. It cannot check real absences, cover arrangements, the qualifications or health of the person standing, staffing conditions on the ground, or collective-agreement premiums. Where an institution's own service rules differ, follow those first.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "당직·교대 근무표를 휴식 간격·연속 근무·야간 연속·주당 시간·날마다 필요한 인원·책임자·야간과 주말의 배분·휴가 반영의 여덟 신호로 판정하고, 지켜지지 않을 자리를 행 번호로 짚는 정적 페이지입니다. 근무표를 저장하거나 어디로 보내지 않습니다.": "A static page that judges a duty or shift roster on eight signals — rest gaps, consecutive days, consecutive nights, weekly hours, daily headcount, shift lead, fair share of nights and weekends, and leave — and points at the places that cannot hold by row. It neither stores nor sends the roster.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 근무표를 셉니다. JavaScript를 켜 주세요.": "This tool counts the roster in your browser. Please turn on JavaScript.",
    # ── 속성 ─────────────────────────────────────────────────────
    "표본 당직표 판정 요약": "Sample duty roster verdict summary",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "심각도 필터": "Filter by severity",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
