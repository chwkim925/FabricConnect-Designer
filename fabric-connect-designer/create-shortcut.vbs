Set oWS = WScript.CreateObject("WScript.Shell")
strDesktopPath = oWS.SpecialFolders("Desktop")

Set oLink = oWS.CreateShortcut(strDesktopPath & "\FabricConnectDesigner.lnk")
oLink.TargetPath = "D:\013_Claude\fabric-connect-designer\FabricConnectDesigner.bat"
oLink.WorkingDirectory = "D:\013_Claude\fabric-connect-designer"
oLink.Description = "Extreme FabricConnect Designer"
oLink.Save

' 바로가기 만들기 완료
MsgBox "바로가기가 바탕화면에 생성되었습니다!" & vbCrLf & "바로가기 아이콘은 설정 > 바로가기 속성에서 변경할 수 있습니다.", 64, "완료"
