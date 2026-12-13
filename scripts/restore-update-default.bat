@echo off
chcp 65001 >nul
title 恢复 Windows 更新默认暂停设置 (纯系统原生命令)

echo ============================================================
echo   恢复 Windows 更新默认暂停上限 (restore-update-default.bat)
echo   原理：删除自定义 FlightSettingsMaxPauseDays 键值，还原系统默认
echo ============================================================
echo.

:: 检测管理员权限
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo [提示] 请右键点击本脚本，选择「以管理员身份运行」。
    echo.
    pause
    exit /b 1
)

echo 正在恢复 Windows 更新暂停天数为系统默认配置...
reg delete "HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\WindowsUpdate\UX\Settings" /v FlightSettingsMaxPauseDays /f >nul 2>&1

echo.
echo ============================================================
echo   [完成] 已恢复微软默认暂停上限！
echo   如需立即恢复系统更新，请在「设置 - Windows 更新」中点击「继续更新」。
echo ============================================================
echo.
pause
