@echo off
chcp 65001 >nul
title Windows 网络一键重置工具 (纯系统原生命令)

echo ============================================================
echo   Windows 网络与 DNS 一键重置脚本 (network-reset.bat)
echo   仅调用系统自带 ipconfig / netsh 命令，开源透明无第三方组件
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

echo 本脚本将依次执行以下官方网络重置命令：
echo   1. 刷新本地 DNS 缓存 (ipconfig /flushdns)
echo   2. 重置 Winsock 网络目录 (netsh winsock reset)
echo   3. 重置 TCP/IP 协议栈 (netsh int ip reset)
echo   4. 清除系统 WinHTTP 异常代理 (netsh winhttp reset proxy)
echo   5. 释放并重新获取 DHCP IP 地址 (ipconfig /release ^& /renew)
echo.
echo [注意] 执行过程中网络会短暂断开，建议保存正在进行的网页或传输任务。
echo        按任意键继续，或直接关闭窗口取消...
pause >nul

echo.
echo [1/5] 正在刷新 DNS 解析缓存...
ipconfig /flushdns

echo.
echo [2/5] 正在重置 Winsock 目录...
netsh winsock reset

echo.
echo [3/5] 正在重置 TCP/IP 协议栈...
netsh int ip reset

echo.
echo [4/5] 正在重置 WinHTTP 代理设置...
netsh winhttp reset proxy

echo.
echo [5/5] 正在重新向路由器申请 IP 地址...
ipconfig /release >nul 2>&1
ipconfig /renew

echo.
echo ============================================================
echo   [完成] 网络栈重置已执行完毕！
echo   请【重启电脑】使 Winsock 与 TCP/IP 重置完全生效。
echo ============================================================
echo.
pause
