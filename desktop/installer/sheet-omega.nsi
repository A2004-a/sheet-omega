!include "MUI2.nsh"
!include "FileFunc.nsh"

!define APP_NAME "Sheet Omega"
!define APP_EXE "Sheet Omega.exe"
!ifndef APP_VERSION
  !define APP_VERSION "1.0.0"
!endif
!define APP_PUBLISHER "Sheet Omega"
!define UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SheetOmega"
!ifndef APP_OUT
  !define APP_OUT "..\..\dist\Sheet-Omega-Setup.exe"
!endif

Name "${APP_NAME} ${APP_VERSION}"
OutFile "${APP_OUT}"
InstallDir "$LOCALAPPDATA\Sheet Omega"
InstallDirRegKey HKCU "${UNINST_KEY}" "InstallLocation"
RequestExecutionLevel user
SetCompressor /SOLID lzma
Unicode True

!define MUI_ICON "..\src-tauri\icons\icon.ico"
!define MUI_UNICON "..\src-tauri\icons\icon.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Launch ${APP_NAME}"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

VIProductVersion "${APP_VERSION}.0"
VIAddVersionKey "ProductName" "${APP_NAME}"
VIAddVersionKey "CompanyName" "${APP_PUBLISHER}"
VIAddVersionKey "FileDescription" "${APP_NAME} Installer"
VIAddVersionKey "FileVersion" "${APP_VERSION}"
VIAddVersionKey "ProductVersion" "${APP_VERSION}"
VIAddVersionKey "LegalCopyright" "Copyright (C) 2026 Sheet Omega"

!macro EnsureAppNotRunning _UID
  IfFileExists "$INSTDIR\${APP_EXE}" 0 _done_unlock_${_UID}
    SetFileAttributes "$INSTDIR\${APP_EXE}" NORMAL
    ClearErrors
    FileOpen $0 "$INSTDIR\${APP_EXE}" a
    IfErrors 0 _close_unlock_${_UID}
      DetailPrint "Closing running ${APP_NAME}..."
      nsExec::Exec '"$SYSDIR\taskkill.exe" /IM "${APP_EXE}"'
      Pop $1
      Sleep 800
      ClearErrors
      FileOpen $0 "$INSTDIR\${APP_EXE}" a
      IfErrors 0 _close_unlock_${_UID}
        nsExec::Exec '"$SYSDIR\taskkill.exe" /F /T /IM "${APP_EXE}"'
        Pop $1
        Sleep 800
    _retry_unlock_${_UID}:
      ClearErrors
      FileOpen $0 "$INSTDIR\${APP_EXE}" a
      IfErrors 0 _close_unlock_${_UID}
        MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Please close ${APP_NAME} (${APP_EXE}) so setup can continue." IDRETRY _retry_unlock_${_UID}
        Abort
    _close_unlock_${_UID}:
      FileClose $0
  _done_unlock_${_UID}:
!macroend

Section "Install"
  SetOutPath "$INSTDIR"
  !insertmacro EnsureAppNotRunning inst
  !if /FileExists "..\src-tauri\target\release\sheet-omega.exe"
    File "/oname=${APP_EXE}" "..\src-tauri\target\release\sheet-omega.exe"
  !else
    File "/oname=${APP_EXE}" "..\..\dist\Sheet-Omega.exe"
  !endif
  File "..\src-tauri\icons\icon.ico"

  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateDirectory "$SMPROGRAMS\${APP_NAME}"
  CreateShortCut "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\icon.ico" 0
  CreateShortCut "$SMPROGRAMS\${APP_NAME}\Uninstall ${APP_NAME}.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\icon.ico" 0
  CreateShortCut "$DESKTOP\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\icon.ico" 0

  WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "${APP_PUBLISHER}"
  WriteRegStr HKCU "${UNINST_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoRepair" 1

  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${UNINST_KEY}" "EstimatedSize" "$0"
SectionEnd

Section "Uninstall"
  !insertmacro EnsureAppNotRunning uninst
  Delete "$INSTDIR\${APP_EXE}"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"

  Delete "$DESKTOP\${APP_NAME}.lnk"
  Delete "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk"
  Delete "$SMPROGRAMS\${APP_NAME}\Uninstall ${APP_NAME}.lnk"
  RMDir "$SMPROGRAMS\${APP_NAME}"

  DeleteRegKey HKCU "${UNINST_KEY}"
SectionEnd
