#!/usr/bin/env python3
"""
Claude Code Tutorial — Extreme Networks Branded Deck (Light theme, 16:9, Korean/English)
28 slides total with custom fonts: 맑은고딕 (Korean), Arial (English)
"""

import sys
from pathlib import Path

# Add current directory to path to import local extreme.py
sys.path.insert(0, str(Path(__file__).parent))

from extreme import *
from pptx.util import Pt
from pptx.enum.shapes import MSO_SHAPE

# Initialize deck with light theme
prs = new_deck()
set_theme("light")

# Font assignments
KOREAN_FONT = "맑은고딕"
ENGLISH_FONT = "Arial"

# Helper function to add styled Korean text
def add_korean(slide, x, y, w, h, text, size=14, bold=False, color=None):
    """Add Korean text with proper font."""
    if color is None:
        color = c_head() if bold else c_body()
    lines = [[{"text": text, "size": size, "bold": bold, "color": color, "font": KOREAN_FONT}]]
    return add_text(slide, x, y, w, h, lines)

def add_english(slide, x, y, w, h, text, size=14, bold=False, color=None):
    """Add English text with Arial."""
    if color is None:
        color = c_head() if bold else c_body()
    lines = [[{"text": text, "size": size, "bold": bold, "color": color, "font": ENGLISH_FONT}]]
    return add_text(slide, x, y, w, h, lines)

# ============================================================================
# SLIDE 1: Cover Slide
# ============================================================================
s = add_slide(prs, COVER,
              title="Claude Code Tutorial\nHarness the Power of AI in Your Terminal",
              subtitle="",
              author="Claude Code Guide")

# ============================================================================
# SLIDES 2-5: Screen Captures (Visual Demonstrations)
# ============================================================================

# Slide 2: VS Code Marketplace Screenshot
s = add_slide(prs, content_layout(), title="VS Code Marketplace — Claude Code Extension")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: VS Code Marketplace with Claude Code extension displayed]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

# Slide 3: Installation & Setup
s = add_slide(prs, content_layout(), title="Installation & Setup")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: Claude Code installation and initial setup process]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

# Slide 4: Key Features Overview
s = add_slide(prs, content_layout(), title="Claude Code Core Features")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: Demonstrating key features — AI panel, code editing, file browser]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

# Slide 5: VS Code 핵심 3 영역
s = add_slide(prs, THREE_COL, title="VS Code 핵심 3 영역", keep_placeholders=True)
fill_columns(s, [
    [("파일 영역", 0, {"bold": True, "font": KOREAN_FONT, "color": c_head(), "size": 13}),
     ("프로젝트 파일 구조 탐색", 1, {"font": KOREAN_FONT, "size": 11})],
    [("작업 영역", 0, {"bold": True, "font": KOREAN_FONT, "color": c_head(), "size": 13}),
     ("코드 편집 및 변경", 1, {"font": KOREAN_FONT, "size": 11})],
    [("AI 패널", 0, {"bold": True, "font": KOREAN_FONT, "color": c_head(), "size": 13}),
     ("Claude와의 상호작용", 1, {"font": KOREAN_FONT, "size": 11})]
])

# ============================================================================
# SLIDE 6: Claude Code Workflow Screenshot
# ============================================================================
s = add_slide(prs, content_layout(), title="Claude Code Workflow in Action")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: Claude Code workflow — asking, reviewing, applying changes]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

# ============================================================================
# SLIDE 7: 작업 모드 4가지
# ============================================================================
s = add_slide(prs, content_layout(), title="작업 모드 4가지 완벽 정리")

# Create 4 colored cards for the 4 modes
modes = [
    ("Ask Before\nEdit", "검토 후\n적용", CARD_LIGHT),
    ("Edit\nAutomatically", "자동\n편집", CARD_LIGHT),
    ("Plan Mode", "계획\n수립", CARD_LIGHT),
    ("Bypass\nPermission", "권한\n우회", CARD_LIGHT)
]

card_w = 2.8
card_h = 1.6
card_spacing = 0.3
total_width = card_w * 4 + card_spacing * 3
start_x = (12.35 - total_width) / 2 + 0.49

for i, (eng, kor, color) in enumerate(modes):
    x = start_x + i * (card_w + card_spacing)
    add_card(s, x, 1.7, card_w, card_h, fill=color, line=PURPLE)
    add_text(s, x + 0.1, 1.9, card_w - 0.2, 0.5, [
        [{"text": eng, "size": 11, "bold": True, "color": INK, "font": ENGLISH_FONT}]
    ])
    add_text(s, x + 0.1, 2.5, card_w - 0.2, 0.6, [
        [{"text": kor, "size": 12, "bold": True, "color": PURPLE, "font": KOREAN_FONT}]
    ])

add_text(s, 0.6, 4.8, 12.0, 1.8, [
    [{"text": "• Ask Before Edit: 각 변경사항을 검토 후 승인", "size": 11, "font": KOREAN_FONT}],
    [{"text": "• Edit Automatically: AI가 자동으로 파일 수정", "size": 11, "font": KOREAN_FONT}],
    [{"text": "• Plan Mode: 구현 계획 먼저 수립", "size": 11, "font": KOREAN_FONT}],
    [{"text": "• Bypass Permission: 모든 변경사항 자동 적용", "size": 11, "font": KOREAN_FONT}]
])

# ============================================================================
# SLIDE 8: Claude Code in Action Screenshot
# ============================================================================
s = add_slide(prs, content_layout(), title="Claude Code in Action")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: Real-time code editing with Claude recommendations]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

# ============================================================================
# SLIDE 9: 콘텐츠 아이디어
# ============================================================================
s = add_slide(prs, content_layout(subhead=True),
              title="콘텐츠 주제에 대한 아이디어를 매주 받아보고 싶어요",
              subtitle="Weekly Content Ideas")

add_text(s, 0.6, 1.8, 12.0, 4.8, [
    [{"text": "1. Claude Code 실전 활용 팁", "size": 13, "bold": True, "font": KOREAN_FONT, "color": PURPLE}],
    [{"text": "   • 다양한 프로젝트 유형에서의 최적 설정", "size": 11, "font": KOREAN_FONT}],
    [],
    [{"text": "2. AI 페어프로그래밍 사례 연구", "size": 13, "bold": True, "font": KOREAN_FONT, "color": PURPLE}],
    [{"text": "   • 개발 속도 향상 & 코드 품질 개선", "size": 11, "font": KOREAN_FONT}],
    [],
    [{"text": "3. MCP 서버 & 자동화 워크플로우", "size": 13, "bold": True, "font": KOREAN_FONT, "color": PURPLE}],
    [{"text": "   • Claude와 외부 도구 통합하기", "size": 11, "font": KOREAN_FONT}]
])

# ============================================================================
# SLIDE 10: CLAUDE.md Editing Screenshot
# ============================================================================
s = add_slide(prs, content_layout(), title="CLAUDE.md — Your Codebase Documentation")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: Editing CLAUDE.md to document project structure]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

# ============================================================================
# SLIDE 11: CLAUDE.md = AI 입사 교육 문서
# ============================================================================
s = add_slide(prs, TWO_COL, title="CLAUDE.md = AI 입사 교육 문서", keep_placeholders=True)
fill_columns(s, [
    [("파일 구조", 0, {"bold": True, "font": KOREAN_FONT, "color": c_head(), "size": 12}),
     ("프로젝트 레이아웃", 1, {"font": KOREAN_FONT, "size": 11}),
     ("주요 모듈 설명", 1, {"font": KOREAN_FONT, "size": 11}),
     ("의존성 & 라이브러리", 1, {"font": KOREAN_FONT, "size": 11}),
     ("설정 & 환경변수", 1, {"font": KOREAN_FONT, "size": 11})],
    [("왜 중요한가?", 0, {"bold": True, "font": KOREAN_FONT, "color": c_head(), "size": 12}),
     ("Claude의 작업 효율 증대", 1, {"font": KOREAN_FONT, "size": 11}),
     ("버그 감소", 1, {"font": KOREAN_FONT, "size": 11}),
     ("코드 검색 및 수정 용이", 1, {"font": KOREAN_FONT, "size": 11}),
     ("프로젝트 일관성 유지", 1, {"font": KOREAN_FONT, "size": 11})]
])

# ============================================================================
# SLIDE 12: Project Documentation Screenshot
# ============================================================================
s = add_slide(prs, content_layout(), title="Comprehensive Documentation")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: Well-documented CLAUDE.md file with architecture details]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

# ============================================================================
# SLIDE 13: 자기 개선 루프 (Self-Improvement Loop)
# ============================================================================
s = add_slide(prs, content_layout(), title="자기 개선 루프 — Continuous Improvement Cycle")

# Draw a circular flow diagram
flow_steps = [
    "에러발생",
    "원인분석",
    "코드수정",
    "재테스트",
    "문서업데이트"
]

# Draw arrows and boxes showing the flow
add_text(s, 1.0, 1.6, 11.0, 0.5, [
    [{"text": "에러 발생 → 원인 분석 → 코드 수정 → 재 테스트 → 문서 업데이트 → (다시 에러 발생으로...)",
      "size": 12, "bold": True, "font": KOREAN_FONT, "color": PURPLE}]
])

add_text(s, 0.6, 2.5, 12.0, 3.8, [
    [{"text": "이 루프는 Claude Code와 CLAUDE.md를 통해 자동화됩니다.", "size": 12, "font": KOREAN_FONT}],
    [],
    [{"text": "1. 에러 발생 시 Claude가 원인을 분석", "size": 11, "font": KOREAN_FONT}],
    [{"text": "2. 자동으로 코드를 수정하고 테스트", "size": 11, "font": KOREAN_FONT}],
    [{"text": "3. CLAUDE.md를 업데이트하여 다음 개선을 더 빠르게 진행", "size": 11, "font": KOREAN_FONT}]
])

# ============================================================================
# SLIDE 14: Improvement Loop in Practice Screenshot
# ============================================================================
s = add_slide(prs, content_layout(), title="Self-Improvement Loop in Practice")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: Demonstrating error detection, analysis, and automatic fixing]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

# ============================================================================
# SLIDE 15: 3단계 구조 (3-Layer Architecture)
# ============================================================================
s = add_slide(prs, THREE_COL, title="3 단계 구조: 워크플로우 → 에이전트 → 툴", keep_placeholders=True)
fill_columns(s, [
    [("Workflow", 0, {"bold": True, "font": ENGLISH_FONT, "color": c_head(), "size": 12}),
     ("워크플로우", 1, {"font": KOREAN_FONT, "size": 11}),
     ("전체 작업 흐름 정의", 1, {"font": KOREAN_FONT, "size": 11}),
     ("복합 작업 조율", 1, {"font": KOREAN_FONT, "size": 11})],
    [("Agent", 0, {"bold": True, "font": ENGLISH_FONT, "color": c_head(), "size": 12}),
     ("에이전트", 1, {"font": KOREAN_FONT, "size": 11}),
     ("독립적 의사결정", 1, {"font": KOREAN_FONT, "size": 11}),
     ("자동 실행 능력", 1, {"font": KOREAN_FONT, "size": 11})],
    [("Tools", 0, {"bold": True, "font": ENGLISH_FONT, "color": c_head(), "size": 12}),
     ("도구", 1, {"font": KOREAN_FONT, "size": 11}),
     ("API & MCP 연결", 1, {"font": KOREAN_FONT, "size": 11}),
     ("실제 작업 실행", 1, {"font": KOREAN_FONT, "size": 11})]
])

# ============================================================================
# SLIDES 16-21: Implementation Details Screenshots (6 slides)
# ============================================================================
for i in range(16, 22):
    s = add_slide(prs, content_layout(), title=f"Implementation Details — Part {i-15}")
    add_text(s, 0.6, 1.5, 12.0, 5.0, [
        [{"text": f"[Screenshot: Implementation step {i-15} — {['Agent Setup', 'Tool Configuration', 'Workflow Integration', 'Testing & Validation', 'Performance Optimization', 'Deployment'][i-16]}]",
          "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
    ])

# ============================================================================
# SLIDE 22: MCP = 클로드의 손과 발
# ============================================================================
s = add_slide(prs, content_layout(), title="MCP = 클로드의 손과 발 (Claude's Hands and Feet)")

# Draw a circular diagram with Claude in center
center_x, center_y = 6.67, 3.75
center_r = 0.6

# Add center circle with Claude
center_circle = s.shapes.add_shape(MSO_SHAPE.OVAL,
                                   Inches(center_x - center_r/2),
                                   Inches(center_y - center_r/2),
                                   Inches(center_r), Inches(center_r))
center_circle.fill.solid()
center_circle.fill.fore_color.rgb = PURPLE
center_circle.line.color.rgb = PURPLE
add_text(s, center_x - 0.4, center_y - 0.15, 0.8, 0.3, [
    [{"text": "Claude", "size": 11, "bold": True, "color": WHITE, "font": ENGLISH_FONT}]
])

# Add 4 surrounding elements
elements = [
    ("YouTube API", "비디오 접근", -1.8, -1.8),
    ("Gmail", "이메일 관리", 1.8, -1.8),
    ("파일시스템", "파일 조작", 1.8, 1.8),
    ("웹브라우저", "웹 탐색", -1.8, 1.8)
]

for eng, kor, dx, dy in elements:
    x = center_x + dx
    y = center_y + dy
    # Draw connecting line
    line = s.shapes.add_connector(1, Inches(center_x + 0.2 * dx / abs(dx)),
                                  Inches(center_y + 0.2 * dy / abs(dy)),
                                  Inches(x - 0.3), Inches(y))
    line.line.color.rgb = PURPLE
    line.line.width = Pt(2)

    # Draw surrounding box
    elem_card = add_card(s, x - 0.65, y - 0.35, 1.3, 0.7, fill=CARD_LIGHT, line=VIOLET)
    add_text(s, x - 0.6, y - 0.25, 1.2, 0.3, [
        [{"text": eng, "size": 10, "bold": True, "color": INK, "font": ENGLISH_FONT}]
    ])
    add_text(s, x - 0.6, y + 0.05, 1.2, 0.25, [
        [{"text": kor, "size": 9, "color": PURPLE, "font": KOREAN_FONT}]
    ])

add_text(s, 0.6, 6.0, 12.0, 0.8, [
    [{"text": "MCP (Model Context Protocol)를 통해 Claude는 다양한 외부 시스템과 상호작용할 수 있습니다.",
      "size": 11, "font": KOREAN_FONT, "color": GRAY}]
])

# ============================================================================
# SLIDE 23: API vs MCP 비교
# ============================================================================
s = add_slide(prs, TWO_COL, title="API vs MCP 서버 차이점", keep_placeholders=True)
fill_columns(s, [
    [("API", 0, {"bold": True, "font": ENGLISH_FONT, "color": c_head(), "size": 12}),
     ("직접 호출", 1, {"font": KOREAN_FONT, "size": 11}),
     ("인증 관리 필요", 1, {"font": KOREAN_FONT, "size": 11}),
     ("개별 구현", 1, {"font": KOREAN_FONT, "size": 11}),
     ("유지보수 필요", 1, {"font": KOREAN_FONT, "size": 11})],
    [("MCP 서버", 0, {"bold": True, "font": ENGLISH_FONT, "color": c_head(), "size": 12}),
     ("표준 인터페이스", 1, {"font": KOREAN_FONT, "size": 11}),
     ("자동 인증 처리", 1, {"font": KOREAN_FONT, "size": 11}),
     ("재사용 가능", 1, {"font": KOREAN_FONT, "size": 11}),
     ("커뮤니티 지원", 1, {"font": KOREAN_FONT, "size": 11})]
])

# ============================================================================
# SLIDE 24: 자동 실행 스케줄러 비교
# ============================================================================
s = add_slide(prs, content_layout(subhead=True),
              title="자동 실행 스케줄러 비교",
              subtitle="Scheduler Options Across Platforms")

add_text(s, 0.6, 1.9, 12.0, 4.8, [
    [{"text": "macOS", "size": 13, "bold": True, "font": KOREAN_FONT, "color": PURPLE}],
    [{"text": "  • Crontab — 간단한 반복 작업", "size": 11, "font": KOREAN_FONT}],
    [{"text": "  • Launchd — macOS 네이티브 스케줄러 (권장)", "size": 11, "font": KOREAN_FONT}],
    [],
    [{"text": "Linux / Unix", "size": 13, "bold": True, "font": KOREAN_FONT, "color": PURPLE}],
    [{"text": "  • Crontab — 표준 시스템 스케줄러", "size": 11, "font": KOREAN_FONT}],
    [{"text": "  • Systemd Timer — 현대적 대안", "size": 11, "font": KOREAN_FONT}],
    [],
    [{"text": "Windows", "size": 13, "bold": True, "font": KOREAN_FONT, "color": PURPLE}],
    [{"text": "  • Task Scheduler — Windows 기본 도구", "size": 11, "font": KOREAN_FONT}],
    [{"text": "  • PowerShell 기반 자동화", "size": 11, "font": KOREAN_FONT}]
])

# ============================================================================
# SLIDE 25: 최종 체크리스트
# ============================================================================
s = add_slide(prs, content_layout(), title="최종 체크리스트 6가지")

checklist = [
    "✓ Claude Code 설치 및 API 키 설정",
    "✓ 프로젝트 CLAUDE.md 작성",
    "✓ 작업 모드 (Ask Before Edit) 선택",
    "✓ MCP 서버 또는 API 통합",
    "✓ 자동화 스케줄러 구성",
    "✓ 테스트 및 검증 완료"
]

for i, item in enumerate(checklist):
    row = i // 2
    col = i % 2
    x = 0.6 + col * 6.3
    y = 1.6 + row * 1.0

    add_card(s, x, y, 5.8, 0.8, fill=CARD_LIGHT, line=PURPLE)
    add_text(s, x + 0.15, y + 0.1, 5.5, 0.6, [
        [{"text": item, "size": 12, "bold": True, "color": PURPLE, "font": KOREAN_FONT}]
    ])

# ============================================================================
# SLIDES 26-27: Final Implementation Screenshots
# ============================================================================
s = add_slide(prs, content_layout(), title="Deployment & Testing")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: Production deployment with monitoring and validation]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

s = add_slide(prs, content_layout(), title="Monitoring & Optimization")
add_text(s, 0.6, 1.5, 12.0, 5.0, [
    [{"text": "[Screenshot: System monitoring, performance metrics, and optimization]",
      "size": 14, "italic": True, "color": GRAY, "font": ENGLISH_FONT}]
])

# ============================================================================
# SLIDE 28: Closing Slide — 코딩은 AI가 합니다
# ============================================================================
s = add_slide(prs, content_layout(), title="코딩은 AI가 합니다")

# 3 closing cards with key takeaways
closing_cards = [
    ("명확하게 설계", "Design Clearly"),
    ("결과를 검토", "Review Results"),
    ("최종책임", "Take Responsibility")
]

card_w = 3.6
card_h = 1.8
spacing = 0.35
total_w = card_w * 3 + spacing * 2
start_x = (12.35 - total_w) / 2 + 0.49

for i, (kor, eng) in enumerate(closing_cards):
    x = start_x + i * (card_w + spacing)
    add_card(s, x, 1.8, card_w, card_h, fill=CARD_LIGHT, line=VIOLET)

    add_text(s, x + 0.15, 2.0, card_w - 0.3, 0.5, [
        [{"text": kor, "size": 14, "bold": True, "color": PURPLE, "font": KOREAN_FONT}]
    ])
    add_text(s, x + 0.15, 2.6, card_w - 0.3, 0.8, [
        [{"text": eng, "size": 11, "italic": True, "color": INK, "font": ENGLISH_FONT}]
    ])

add_text(s, 0.6, 4.9, 12.0, 1.8, [
    [{"text": "Claude Code와 AI 에이전트의 최적 활용법", "size": 12, "bold": True, "font": KOREAN_FONT, "color": PURPLE}],
    [{"text": "당신의 아이디어를 명확하게 설계하고, AI가 구현한 결과를 꼼꼼히 검토하고, 최종 책임은 당신이 집니다.",
      "size": 11, "font": KOREAN_FONT}]
])

# ============================================================================
# END SLIDE
# ============================================================================
add_slide(prs, END)

# ============================================================================
# Save the presentation
# ============================================================================
output_path = r"D:\013_Claude\260709_Code_slide\Claude_Code_Tutorial_Extreme.pptx"
prs.save(output_path)
print(f"✓ Presentation saved to: {output_path}")
print(f"✓ Total slides: {len(prs.slides)}")
