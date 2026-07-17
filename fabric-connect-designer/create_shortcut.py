#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import os
import sys
from pathlib import Path

try:
    from win32com.client import Dispatch
except ImportError:
    print("Required package not found. Installing...")
    os.system("pip install pywin32")
    from win32com.client import Dispatch

# 데스크톱 경로
desktop = Path.home() / "Desktop"

# 바로가기 경로
shortcut_path = desktop / "FabricConnectDesigner.lnk"

# 배치 파일 경로
target_path = r"D:\013_Claude\fabric-connect-designer\FabricConnectDesigner.bat"
working_dir = r"D:\013_Claude\fabric-connect-designer"

# Windows Shell 객체 생성
shell = Dispatch("WScript.Shell")

# 바로가기 생성
shortcut = shell.CreateShortCut(str(shortcut_path))
shortcut.TargetPath = target_path
shortcut.WorkingDirectory = working_dir
shortcut.Description = "FabricConnect Designer"
shortcut.WindowStyle = 1  # Normal window
shortcut.Save()

print(f"✅ 바로가기가 바탕화면에 생성되었습니다!")
print(f"   경로: {shortcut_path}")
print(f"\n바탕화면의 'FabricConnectDesigner' 아이콘을 더블클릭하면 앱이 실행됩니다.")
