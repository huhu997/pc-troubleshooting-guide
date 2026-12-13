@echo off
chcp 65001 >nul
title Windows 11 / 10 延长暂停更新上限工具 (纯系统原生注册表机制)

echo ============================================================
echo   Windows 延长暂停更新上限脚本 (pause-update-max.bat)
echo   原理：仅修改系统官方 FlightSettingsMaxPauseDays 键值
echo   安全可逆：不破坏更新服务、不影响微软商店，随时可恢复更新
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

echo 本脚本将执行以下操作：
echo   将「设置 - Windows 更新 - 暂停更新」的可选最大暂停天数
echo   从默认的 5 周延长至 3650 天（约 10 年）。
echo.
echo [说明] 执行后，请自行打开「设置 - Windows 更新」，
echo        在「暂停更新」下拉列表中选择你想暂停的周数即可生效；
echo        日后随时可点击「继续更新」，或运行 restore-update-default.bat 还原。
echo.
echo 按任意键写入原生设置，或直接关闭窗口取消...
pause >nul

echo.
echo 正在写入 FlightSettingsMaxPauseDays = 3650 ...
reg add "HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\WindowsUpdate\UX\Settings" /v FlightSettingsMaxPauseDays /t REG_DWORD /d 3650 /f

if %errorlevel% neq 0 (
    echo.
    echo [失败] 写入注册表失败，请确认已右键「以管理员身份运行」且未被安全软件拦截。
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo   [完成] 暂停更新上限已成功延长！
echo   下一步：打开「设置 - Windows 更新 - 暂停更新」下拉框，
echo           直接选择你需要暂停的时长即可。
echo ============================================================
echo.
pause
