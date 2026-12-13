@echo off
chcp 65001 >nul
title Windows 更新缓存一键清理工具 (纯系统原生命令)

echo ============================================================
echo   Windows 更新缓存重置脚本 (clear-update-cache.bat)
echo   适用报错：0x80070002 / 0x80070020 / 0x80248007 / 更新卡死
echo   仅调用 Windows 原生服务与目录重命名命令，安全可逆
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

echo 本脚本将依次执行以下标准官方维护步骤：
echo   1. 停止 Windows Update 相关 4 个后台服务 (wuauserv/cryptSvc/bits/msiserver)
echo   2. 备份并重建更新下载缓存目录 (SoftwareDistribution ^& catroot2)
echo   3. 重新启动上述 4 个后台服务
echo.
echo [注意] 不会删除你的个人文件和已安装软件，仅清空卡死的更新下载缓存。
echo        按任意键开始清理，或直接关闭窗口取消...
pause >nul

echo.
echo [1/4] 正在停止 Windows 更新相关服务...
net stop wuauserv >nul 2>&1
net stop cryptSvc >nul 2>&1
net stop bits >nul 2>&1
net stop msiserver >nul 2>&1

echo [2/4] 正在清理旧备份目录（如存在）...
if exist "%SystemRoot%\SoftwareDistribution.bak" rd /s /q "%SystemRoot%\SoftwareDistribution.bak" >nul 2>&1
if exist "%SystemRoot%\System32\catroot2.bak" rd /s /q "%SystemRoot%\System32\catroot2.bak" >nul 2>&1

echo [3/4] 正在重置 SoftwareDistribution 与 catroot2 缓存目录...
if exist "%SystemRoot%\SoftwareDistribution" (
    ren "%SystemRoot%\SoftwareDistribution" SoftwareDistribution.bak
    if %errorlevel% neq 0 (
        echo [警告] SoftwareDistribution 正被系统占用，建议重启进入安全模式或重试一次。
    ) else (
        echo        SoftwareDistribution 已重置。
    )
)

if exist "%SystemRoot%\System32\catroot2" (
    ren "%SystemRoot%\System32\catroot2" catroot2.bak
    if %errorlevel% neq 0 (
        echo [警告] catroot2 正被加密服务占用，可忽略或重启后再运行本脚本。
    ) else (
        echo        catroot2 已重置。
    )
)

echo [4/4] 正在重新启动 Windows 更新服务...
net start wuauserv >nul 2>&1
net start cryptSvc >nul 2>&1
net start bits >nul 2>&1
net start msiserver >nul 2>&1

echo.
echo ============================================================
echo   [完成] Windows 更新缓存已重置完毕！
echo   建议先【重启电脑】，再打开「设置 - Windows 更新」重新检查更新。
echo ============================================================
echo.
pause
