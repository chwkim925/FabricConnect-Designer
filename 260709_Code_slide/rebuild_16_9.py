#!/usr/bin/env python3
"""
Rebuild Claude_Code_Tutorial_v2.pptx into 16:9 Extreme Networks branded deck.
Uses extreme.py helper module and extreme_base.pptx template.
"""

import sys
import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

# Add extreme.py to path
extreme_script_path = r"C:\Users\cwkim\AppData\Roaming\Claude\local-agent-mode-sessions\skills-plugin\d112de9b-afab-4f89-a2bd-35979f7390e5\18df92f3-781a-4b28-b216-05537064b030\skills\extreme-deck-builder\scripts"
sys.path.insert(0, extreme_script_path)

try:
    from extreme import *
except ImportError as e:
    print(f"Error importing extreme module: {e}")
    print(f"Path: {extreme_script_path}")
    sys.exit(1)

# Load base template
base_template = os.path.join(extreme_script_path, "..", "assets", "extreme_base.pptx")
prs = Presentation(base_template)

# Set light theme for better content readability
set_theme("light")

# Slide 1: Cover - VS Code Extension Marketplace
s = add_slide(prs, COVER, 
              title="VS Code Extension Marketplace",
              subtitle="Claude Code 시작 가이드",
              author="프로젝트 자동화")

# Slide 2: Claude Code 설치 및 확인 (image placeholder)
s = add_slide(prs, content_layout(), title="Claude Code 설치 및 확인")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "1. VS Code Extension Marketplace에서 Claude Code 검색", "size": 12}]])
add_text(s, 0.6, 2.3, 11.5, 0.5,
         [[{"text": "2. Install 버튼 클릭 후 설치 완료", "size": 12}]])
add_text(s, 0.6, 2.9, 11.5, 0.5,
         [[{"text": "3. Claude Code 로그인 및 API 키 설정", "size": 12}]])

# Slide 3: 추가 확장 프로그램
s = add_slide(prs, content_layout(), title="추가 확장 프로그램")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "추천 설치: Git, Python, Prettier, ESLint 등", "size": 12}]])

# Slide 4: Claude Code 시작하기
s = add_slide(prs, content_layout(), title="Claude Code 시작하기")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "시작 준비 완료! 이제 실제로 사용해봅시다.", "size": 12}]])

# Slide 5: VS Code 핵심 3 영역
s = add_slide(prs, column_layout(3), 
              title="VS Code 핵심 3 영역",
              subtitle="이것만 알면 클로드코드 시작 완료!")
keep_placeholders=True

# Add three columns for File Area, Work Area, AI Panel
fill_columns(s, [
    [
        ("📁 파일 영역", 0, {"bold": True, "size": 14, "color": RGBColor(255, 102, 0)}),
        ("프로젝트의 모든 파일과 폴더", 1, {"size": 11}),
        ("= 사물함", 1, {"size": 11, "color": RGBColor(150, 150, 150)})
    ],
    [
        ("💻 작업 영역", 0, {"bold": True, "size": 14, "color": RGBColor(102, 0, 204)}),
        ("파일 내용 보기", 1, {"size": 11}),
        ("(직접 코드 건드릴 일 거의 없음)", 1, {"size": 10, "color": RGBColor(150, 150, 150)}),
        ("= 책상", 1, {"size": 11, "color": RGBColor(150, 150, 150)})
    ],
    [
        ("🤖 AI 패널", 0, {"bold": True, "size": 14, "color": RGBColor(0, 153, 76)}),
        ("클로드와 대화", 1, {"size": 11}),
        ("계획 & 실행!", 1, {"size": 11}),
        ("⭐ 진짜 알디!", 1, {"size": 11, "bold": True})
    ]
])

# Slide 6: Claude Code 작업 흐름
s = add_slide(prs, content_layout(), title="Claude Code 작업 흐름")
add_text(s, 0.6, 1.7, 11.5, 0.8,
         [[{"text": "1. 요청 → 2. 분석 → 3. 제안 → 4. 승인 → 5. 실행 → 6. 검증", "size": 12}]])

# Slide 7: 작업 모드 4가지 완벽 정리
s = add_slide(prs, column_layout(4),
              title="작업 모드 4가지 완벽 정리",
              subtitle="Shift + Tab 으로 모드 전환!")
keep_placeholders=True

fill_columns(s, [
    [
        ("1️⃣ Ask Before Edit", 0, {"bold": True, "size": 12}),
        ("수정 전 매번 물어봄", 1, {"size": 11}),
        ("'혹시 이거 바꿔도 될까요?'", 1, {"size": 10, "italic": True}),
        ("📋 초보 추천", 1, {"size": 11, "bold": True, "color": RGBColor(0, 102, 204)})
    ],
    [
        ("2️⃣ Edit Automatically", 0, {"bold": True, "size": 12}),
        ("물어보지 않고 수정", 1, {"size": 11}),
        ("알아서 코드 변경", 1, {"size": 11}),
        ("⚡ 빠른 작업", 1, {"size": 11, "bold": True, "color": RGBColor(255, 102, 0)})
    ],
    [
        ("3️⃣ Plan Mode", 0, {"bold": True, "size": 12}),
        ("기획안 제출", 1, {"size": 11}),
        ("승인 후 진행", 1, {"size": 11}),
        ("📋 빠른 사용!", 1, {"size": 11, "bold": True, "color": RGBColor(153, 0, 153)})
    ],
    [
        ("4️⃣ Bypass Permission", 0, {"bold": True, "size": 12}),
        ("모든 권한 위임", 1, {"size": 11}),
        ("완전 자유 작업", 1, {"size": 11}),
        ("🚀 고급", 1, {"size": 11, "bold": True, "color": RGBColor(0, 153, 76)})
    ]
])

# Slide 8: Claude Code 실제 사용 예시
s = add_slide(prs, content_layout(), title="Claude Code 실제 사용 예시")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "실제 업무 자동화 사례들을 살펴봅시다", "size": 12}]])

# Slide 9: 콘텐츠 주제 예제
s = add_slide(prs, content_layout(),
              title="콘텐츠 주제에 대한 아이디어를 매주 받아보고 싶어요")
add_text(s, 0.6, 1.7, 11.5, 0.4,
         [[{"text": "1. 제가 발행하는 주제의 유튜브 영상들을 찾아보고", "size": 11}]])
add_text(s, 0.6, 2.2, 11.5, 0.4,
         [[{"text": "2. 그 유튜브 영상 중에서 좋은 아이디어는 발췌하겠죠", "size": 11}]])
add_text(s, 0.6, 2.7, 11.5, 0.5,
         [[{"text": "3. 영상들을 분석하고 그중 좋은 내용들과 저의 개인적인 의견 + 스토리를 넣어요", "size": 11}]])
add_text(s, 0.6, 3.3, 11.5, 1.5,
         [[{"text": "\"나는 매주 일요일 저녁 8시에, 수익성 브랜드, 콘텐츠 수익화, 1인 사업 런칭 분야의 최신 트렌드를 수집할거야...\"", "size": 10, "italic": True}]])

# Slide 10: CLAUDE.md 파일 작성
s = add_slide(prs, content_layout(), title="CLAUDE.md 파일 작성")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "AI를 위한 프로젝트 입사 교육 문서", "size": 12}]])

# Slide 11: CLAUDE.md = AI 입사 교육 문서
s = add_slide(prs, column_layout(2),
              title="CLAUDE.md = AI 입사 교육 문서",
              subtitle="클로드가 프로젝트를 이해하는 핵심 문서")
keep_placeholders=True

fill_columns(s, [
    [
        ("📄 CLAUDE.md", 0, {"bold": True, "size": 13}),
        ("# 프로젝트 개요", 1, {"size": 10, "bold": True}),
        ("이 프로젝트는 콘텐츠 자동화...", 1, {"size": 9}),
        ("## 핵심 기능", 1, {"size": 10, "bold": True}),
        ("- 유튜브 트렌드 분석", 1, {"size": 9}),
        ("- 아이디어 생성", 1, {"size": 9}),
        ("- 이메일 발송", 1, {"size": 9})
    ],
    [
        ("왜 중요한가?", 0, {"bold": True, "size": 13}),
        ("🧠 클로드가 프로젝트 맥락 파악", 1, {"size": 11}),
        ("⚙️ 일관된 작업 스타일 유지", 1, {"size": 11}),
        ("💭 매번 설명할 필요 없음", 1, {"size": 11}),
        ("✅ 더 정확한 코드 생성", 1, {"size": 11}),
        ("💡 신입원 OT 자료로 사용", 1, {"size": 11})
    ]
])

# Slide 12: CLAUDE.md 편집 중
s = add_slide(prs, content_layout(), title="CLAUDE.md 편집 중")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "실제 CLAUDE.md 작성 과정", "size": 12}]])

# Slide 13: 자기 개선 루프 (Self-Improvement Loop)
s = add_slide(prs, content_layout(),
              title="자기 개선 루프 (Self-Improvement Loop)",
              subtitle="에러가 나면 스스로 분석하고, 고치고, 학습합니다")

# 5-step cards in a row
steps = [
    ("1", "🚨 에러 발생", "작업 중 문제 감지", RGBColor(255, 0, 0)),
    ("2", "🔍 원인 분석", "뭐가 잘못됐는지 파악", RGBColor(255, 102, 0)),
    ("3", "🔧 코드 수정", "문제 부분 자동 수정", RGBColor(102, 102, 255)),
    ("4", "🔄 재테스트", "수정된 코드 검증", RGBColor(102, 204, 0)),
    ("5", "📄 문서 업데이트", "워크플로우에 반영", RGBColor(102, 0, 153))
]

for i, (num, title, desc, color) in enumerate(steps):
    x = 0.6 + i * 2.25
    add_card(s, x, 1.7, 2.0, 3.5, title=title, content=desc, color=color)

add_text(s, 0.6, 5.4, 11.5, 0.4,
         [[{"text": "🔄 성공할 때까지 반복 → 같은 실수 방지!", "size": 11, "bold": True}]])
add_text(s, 0.6, 5.9, 11.5, 0.8,
         [[{"text": "📋 속도 비교 | 👤 사람이 하면: ❌ 반나절 이상 | 🤖 클로드코드: ✅ 단 몇 분!", "size": 10}]])

# Slide 14: 코드 작성 흐름
s = add_slide(prs, content_layout(), title="코드 작성 흐름")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "AI가 어떻게 코드를 작성하는지 이해하기", "size": 12}]])

# Slide 15: 3 단계 구조
s = add_slide(prs, column_layout(3),
              title="3 단계 구조: 워크플로우 → 에이전트 → 툴",
              subtitle="AI 자동화의 핵심 아키텍처")
keep_placeholders=True

fill_columns(s, [
    [
        ("1️⃣ 워크플로우", 0, {"bold": True, "size": 13, "color": RGBColor(0, 102, 204)}),
        ("Workflow", 1, {"size": 10, "color": RGBColor(150, 150, 150)}),
        ("업무 매뉴얼 / SOP", 1, {"size": 11}),
        ("목표, 입력값", 1, {"size": 11}),
        ("실행 순서, 결과물", 1, {"size": 11}),
        ("예외 처리 정의", 1, {"size": 11}),
        ("📋 업무 자산서", 1, {"size": 10, "bold": True})
    ],
    [
        ("2️⃣ 에이전트", 0, {"bold": True, "size": 13, "color": RGBColor(255, 102, 0)}),
        ("Agent", 1, {"size": 10, "color": RGBColor(150, 150, 150)}),
        ("= 클로드코드", 1, {"size": 11}),
        ("매뉴얼을 읽고", 1, {"size": 11}),
        ("필요한 도구를", 1, {"size": 11}),
        ("선택해서 업무 처리", 1, {"size": 11}),
        ("🧠 똑똑한 신입사원", 1, {"size": 10, "bold": True})
    ],
    [
        ("3️⃣ 툴", 0, {"bold": True, "size": 13, "color": RGBColor(102, 204, 0)}),
        ("Tools", 1, {"size": 10, "color": RGBColor(150, 150, 150)}),
        ("파이썬 파일들", 1, {"size": 11}),
        ("API 호출, 데이터", 1, {"size": 11}),
        ("수집, 리포트 생성", 1, {"size": 11}),
        ("이메일 발송 등", 1, {"size": 11}),
        ("🔧 직업 도구", 1, {"size": 10, "bold": True})
    ]
])

add_text(s, 0.6, 6.7, 11.5, 0.4,
         [[{"text": "💡 에이전트가 워크플로우를 읽고 → 툴을 선택해서 실행 → 결과를 전달", "size": 11, "italic": True}]])

# Slide 16: 초기화 작업
s = add_slide(prs, content_layout(), title="초기화 작업")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "Claude Code 설정 및 초기화 단계", "size": 12}]])

# Slide 17: 실행 모드 설정
s = add_slide(prs, content_layout(), title="실행 모드 설정")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "작업 모드를 선택하고 설정합니다", "size": 12}]])

# Slide 18: 채널 선택
s = add_slide(prs, content_layout(), title="채널 선택")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "작업 채널을 선택합니다", "size": 12}]])

# Slide 19: 자동 실행 설정
s = add_slide(prs, content_layout(), title="자동 실행 설정")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "정기적 자동 실행을 설정합니다", "size": 12}]])

# Slide 20: 프로젝트 구조
s = add_slide(prs, content_layout(), title="프로젝트 구조")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "프로젝트의 폴더 및 파일 구조 이해하기", "size": 12}]])

# Slide 21: MCP = 클로드의 손과 발
s = add_slide(prs, content_layout(),
              title="MCP = 클로드의 손과 발",
              subtitle="Model Context Protocol - 외부 도구와 연결하는 기술")

add_text(s, 0.6, 1.7, 11.5, 0.4,
         [[{"text": "클로드를 외부 도구들과 연결하는 프로토콜", "size": 11}]])

# Add integration icons and labels
integrations = [
    ("🎬", "YouTube API", 2.0, 2.5),
    ("📁", "파일 시스템", 6.0, 2.5),
    ("✉️", "Gmail", 2.0, 4.5),
    ("💻", "웹 브라우저", 6.0, 4.5)
]

for icon, label, x, y in integrations:
    add_text(s, x, y, 2.0, 0.6,
             [[{"text": icon, "size": 24}],
              [{"text": label, "size": 10}]])

add_text(s, 0.6, 5.9, 11.5, 0.5,
         [[{"text": "🟢 MCP로 연결! (Gmail에도 MCP 서버가 있고...)", "size": 11, "bold": True}]])

# Slide 22: API vs MCP 서버 차이점
s = add_slide(prs, column_layout(2),
              title="API vs MCP 서버 차이점",
              subtitle="MCP = AI 한테 '손'을 달아주는 것")
keep_placeholders=True

fill_columns(s, [
    [
        ("[API 방식] 전통적", 0, {"bold": True, "size": 12, "color": RGBColor(255, 102, 0)}),
        ("캘린더 기능마다 따로 호출:", 1, {"size": 10}),
        ("• POST /events - 일정 만들기", 1, {"size": 10}),
        ("• GET /events - 일정 조회", 1, {"size": 10}),
        ("• PUT /events - 일정 수정", 1, {"size": 10}),
        ("• DELETE /events - 일정 삭제", 1, {"size": 10})
    ],
    [
        ("[MCP 방식] 신세계!", 0, {"bold": True, "size": 12, "color": RGBColor(0, 153, 76)}),
        ("MCP 서버 하나만 연결:", 1, {"size": 10}),
        ("• Calendar MCP 서버 연결!", 1, {"size": 10}),
        ("💻 클로드가 알아서", 1, {"size": 10}),
        ("만들기/수정/삭제 다 처리!", 1, {"size": 10}),
        ("⇒ 자연어로 말하면 끝!", 1, {"size": 10, "bold": True})
    ]
])

# Slide 23: 자동 실행 스케줄러 비교
s = add_slide(prs, content_layout(),
              title="자동 실행 스케줄러 비교",
              subtitle="매주 일요일 밤 8시에 자동 실행하려면?")

add_text(s, 0.6, 1.7, 11.5, 0.3,
         [[{"text": "[macOS 사용자]", "size": 12, "bold": True}]])

# Two column comparison for macOS
add_text(s, 0.6, 2.15, 5.5, 0.3,
         [[{"text": "Crontab (기본)", "size": 11, "bold": True}]])
add_text(s, 0.6, 2.5, 5.5, 1.0,
         [[{"text": "• 컴퓨터 켜져있을 때만 동작\n• 꺼져있으면 작업 스킵됨\n• 밀린 작업 실행 안 됨", "size": 10}]])

add_text(s, 6.35, 2.15, 5.5, 0.3,
         [[{"text": "Launchd (추천!)", "size": 11, "bold": True, "color": RGBColor(0, 153, 76)}]])
add_text(s, 6.35, 2.5, 5.5, 1.0,
         [[{"text": "• 컴퓨터 꺼져있다가 켜지면\n• 밀린 작업도 실행됨!\n• macOS 전용 스케줄러", "size": 10}]])

add_text(s, 0.6, 3.7, 11.5, 0.3,
         [[{"text": "[다른 OS/환경은?] 클로드가 알아서 추천해줍니다!", "size": 11, "italic": True}]])

# OS grid
os_options = [
    ("Windows", "Task Scheduler\n(작업 스케줄러)", 0.6),
    ("Linux", "systemd timers\n또는 cron", 2.9),
    ("클라우드", "AWS CloudWatch\nGoogle Scheduler", 5.2),
    ("무료 서버리스", "GitHub Actions\nRender Cron", 7.5)
]

for label, tools, x in os_options:
    add_text(s, x, 4.2, 1.8, 0.3,
             [[{"text": label, "size": 11, "bold": True}]])
    add_text(s, x, 4.55, 1.8, 1.0,
             [[{"text": tools, "size": 10}]])

# Slide 24: 최종 체크리스트 6가지
s = add_slide(prs, content_layout(),
              title="최종 체크리스트 6가지",
              subtitle="이것만 지키면 클로드코드 완전 정복!")

checklist_items = [
    ("1️⃣", "기획 정확히", "명확한 내용 전달이 핵심"),
    ("2️⃣", "모르면 물어보기", "클로드는 전자, 질문이 성장"),
    ("3️⃣", "Plan Mode 필수", "더 정확한 구현 가능"),
    ("4️⃣", "API는 .env 에", "코드에 입력 X (요금폭탄 방지)"),
    ("5️⃣", "보안 리뷰 필수", "배포 전 반드시 확인"),
    ("6️⃣", "콘텐츠 70% 클리어", "대화 길이면 새로 시작")
]

for i, (emoji, title, desc) in enumerate(checklist_items):
    row = i // 2
    col = i % 2
    x = 0.6 + col * 5.9
    y = 1.7 + row * 0.95
    
    add_text(s, x, y, 0.4, 0.35,
             [[{"text": emoji, "size": 16}]])
    add_text(s, x + 0.5, y, 5.0, 0.35,
             [[{"text": title, "size": 11, "bold": True}]])
    add_text(s, x + 0.5, y + 0.4, 5.0, 0.45,
             [[{"text": desc, "size": 10, "color": RGBColor(100, 100, 100)}]])

add_text(s, 0.6, 5.5, 11.5, 0.8,
         [[{"text": "⚠️ 한 번에 모든 걸 바꾸려 하지 마세요! 작은 것부터 자주 시작해서 나가는 게 핵심입니다.", "size": 11, "italic": True}]])

# Slide 25: PDF 생성
s = add_slide(prs, content_layout(), title="PDF 생성")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "Claude Code로 생성한 결과물을 PDF로 저장", "size": 12}]])

# Slide 26: 템플릿 검색
s = add_slide(prs, content_layout(), title="템플릿 검색")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "프로젝트에 맞는 템플릿을 찾아서 활용", "size": 12}]])

# Slide 27: 테스트 리포트
s = add_slide(prs, content_layout(), title="테스트 리포트")
add_text(s, 0.6, 1.7, 11.5, 0.5,
         [[{"text": "생성된 리포트를 검증하고 테스트", "size": 12}]])

# Slide 28: 코딩은 AI가 합니다 (Final slide)
s = add_slide(prs, END)

# Save the presentation
output_path = os.path.join(os.path.dirname(__file__), "Claude_Code_Tutorial_16-9.pptx")
prs.save(output_path)
print(f"✅ Created: {output_path}")
print(f"   Slides: {len(prs.slides)}")
print(f"   Size: 16:9 Extreme Networks Branded")

