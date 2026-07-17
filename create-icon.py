#!/usr/bin/env python3
"""
Create ICO file from SVG for Windows batch file
"""

import os
import subprocess
from pathlib import Path

def create_ico_from_svg():
    svg_path = r"D:\013_Claude\api-client\public\extreme-e-logo.svg"
    ico_path = r"D:\013_Claude\wireless-api-icon.ico"

    # Try using ImageMagick if available
    try:
        # First convert SVG to PNG
        png_path = svg_path.replace('.svg', '.png')
        subprocess.run([
            'magick', 'convert',
            '-background', 'none',
            '-density', '300',
            svg_path,
            '-resize', '256x256',
            png_path
        ], check=True)

        # Convert PNG to ICO
        subprocess.run([
            'magick', 'convert',
            png_path,
            '-define', 'icon:auto-resize=256,128,96,64,48,32,16',
            ico_path
        ], check=True)

        print(f"✅ ICO 파일 생성 완료: {ico_path}")
        return ico_path
    except (FileNotFoundError, subprocess.CalledProcessError):
        print("⚠️  ImageMagick을 찾을 수 없습니다.")
        print("대신 온라인 변환기를 사용하세요:")
        print("1. https://image.online-convert.com/convert-to-ico")
        print(f"2. SVG 파일 업로드: {svg_path}")
        print(f"3. ICO로 변환 후 {ico_path}에 저장하세요")
        return None

if __name__ == "__main__":
    create_ico_from_svg()
