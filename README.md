# Windows 电脑系统排错与纯净装机实用指南 (PC Troubleshooting Guide)

> 面向 Windows 10 / Windows 11 日常故障排查与官方原版纯净装机的精简速查手册。  
> **原则声明**：本仓库所有方案仅基于 **微软官方原版系统** 与 **Windows 系统自带命令 / 开源免费工具**，**不包含**任何 KMS 激活脚本、破解补丁或第三方封装镜像。

---

## 高频报错代码与排错指南速查表

<!-- GUIDES_INDEX_START -->
| 分类 | 常见报错代码 / 搜索关键词 | 适用系统 / 机型 | 排错文档 |
| :--- | :--- | :--- | :--- |
| 系统更新 | `0x80070002` / `0x80070020` / `0x800f081f` / 更新卡住 | Win10 / Win11 23H2 & 24H2 | [Win11/Win10 更新失败排查与缓存重置指南](./guides/win11-update-fix.md) |
| 办公打印 | `0x00000709` / `0x0000011b` / `0x00000bcb` / 共享打印机连不上 | Win10 / Win11 22H2~24H2 | [局域网共享打印机报错 0x00000709 / 0x0000011b 修复指南](./guides/printer-0x00000709.md) |
| 机型重装 | 找不到硬盘驱动器 / VMD / 没 WiFi / BitLocker / 跳过联网 | 拯救者 / 天选 / ThinkBook / 战66 / MateBook | [热门笔记本纯净重装避坑清单（拯救者/天选/ThinkBook 等）](./guides/laptop-clean-setup.md) |
| 系统选型 | 旧电脑装 Win10 还是 Win11 / 8G 内存 / TPM 2.0 / 流畅度 | Intel 4~14 代 / 4G~16G 内存老电脑 | [旧电脑重装系统选 Win10 还是 Win11？硬件门槛与决策速查表](./guides/old-pc-win10-vs-win11.md) |
| 系统优化 | Win11 暂停自动更新 / 越更越卡 / 禁止偷跑更新重启 | Win10 / Win11 家庭版 & 专业版 | [Win11 / Win10 彻底暂停自动更新指南（原生延长上限 + 组策略）](./guides/win11-pause-auto-update.md) |
| 版本对比 | Win10 22H2 还是 LTSC 2021 / 8G 老本实测 / 无微软商店避坑 | 4G & 8G 内存老笔记本 / 办公机 | [8G 内存老电脑装 Win10 22H2 还是 Win10 LTSC 2021？组件差异与避坑](./guides/win10-vs-ltsc-8gb-guide.md) |
<!-- GUIDES_INDEX_END -->

---

## 实用安全小脚本（纯系统原生命令，开源透明）

所有批处理脚本均可直接用记事本打开审阅源码，不含任何加密代码、外链下载或第三方静默程序；使用时请**右键 → 以管理员身份运行**。

| 脚本文件 | 解决什么问题 | 核心原生命令 |
| :--- | :--- | :--- |
| [`scripts/network-reset.bat`](./scripts/network-reset.bat) | WiFi 连上但无网络、网页打不开、DNS 异常、代理残留 | `ipconfig /flushdns`、`netsh winsock reset`、`netsh int ip reset`、`netsh winhttp reset proxy` |
| [`scripts/clear-update-cache.bat`](./scripts/clear-update-cache.bat) | Windows Update 报错 `0x80070002` / `0x80070020` / 下载长期卡住 | 停止更新服务 → 备份重建 `SoftwareDistribution` 与 `catroot2` → 重启服务 |
| [`scripts/pause-update-max.bat`](./scripts/pause-update-max.bat) | Win11/Win10 自动更新越更越卡、5 周暂停上限不够用 | 写入官方原生 `FlightSettingsMaxPauseDays` 延长暂停上限（安全可逆） |
| [`scripts/restore-update-default.bat`](./scripts/restore-update-default.bat) | 恢复微软默认 Windows 更新暂停上限设置 | 删除自定义 `FlightSettingsMaxPauseDays` 键值，还原出厂默认 |

---

## 仓库目录结构

```text
├── README.md                    # 总导航、高频报错速查表与使用说明
├── guides/                      # 按报错代码 / 热门机型整理的精简排查文档
├── scripts/                     # 开源透明、纯 Windows 原生命令的修复小脚本
└── tools/                       # 文档模板与自动化维护工具
```

---

## 免责与数据安全提示

- 任何涉及磁盘分区、BIOS 设置或重装系统的操作前，请务必先将 **C 盘桌面、文档、微信/QQ 聊天记录及重要工程文件** 完整备份至移动硬盘或非系统盘。
- 涉及注册表或组策略修改的步骤，建议在操作前先创建系统还原点或导出对应注册表分支。

<!-- CTA_START -->
---
### 纯净工具箱 & 1对1 远程协助
- **纯净装机工具包（无捆绑）**：整理了官方原版镜像获取工具、常见机型离线网卡驱动、PE 工具与常用运行库，免去到处找资源的麻烦 → [点击获取纯净装机工具包（夸克/百度网盘）](https://chunjing-pc-toolkit.pages.dev/#toolkit)
- **在线工具箱与服务说明**：查看完整避坑清单、30 秒选系统诊断器与远程协助说明 → [访问纯净装机箱在线站](https://chunjing-pc-toolkit.pages.dev)
- **1对1 远程排错/装机**：如果按步骤操作仍卡住，或电脑有重要资料不敢动手，支持 ToDesk / 向日葵远程协助（纯官方系统，不装流氓软件），可在 **小红书 / 闲鱼 搜索「待填写你的小红书/闲鱼统一账号名」** 联系我。
<!-- CTA_END -->
