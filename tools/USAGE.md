# 日常 3 分钟同步与一键换链操作说明

## 1. 拿到 GitHub 专属网盘链接 + 定好账号名后（10 秒全仓刷新）

打开 `tools/cta-config.json`，填入你的真实信息：

```json
{
  "site_name": "纯净装机箱",
  "site_url": "https://chunjing-pc-toolkit.pages.dev",
  "site_toolkit_url": "https://chunjing-pc-toolkit.pages.dev/#toolkit",
  "account_name": "你的小红书/闲鱼统一账号名",
  "quark_url": "https://pan.quark.cn/s/你的GitHub报备夸克链接",
  "quark_code": "xxxx",
  "baidu_url": "https://pan.baidu.com/s/你的GitHub报备百度链接",
  "baidu_code": "xxxx"
}
```

然后在仓库根目录运行：

```powershell
node tools/sync-guide.mjs --refresh-cta
```

脚本会自动将 `README.md` 和所有 `guides/*.md` 底部的转化区块批量更新为夸克 + 百度双直链。

---

## 2. 小红书发完笔记后，3 分钟同步一篇新排错文档

```powershell
node tools/sync-guide.mjs --add `
  --slug bsod-0x0000007b `
  --title "开机蓝屏 0x0000007b / INACCESSIBLE_BOOT_DEVICE 修复指南" `
  --category "蓝屏急救" `
  --keywords "`0x0000007b` / INACCESSIBLE_BOOT_DEVICE" `
  --applies-to "Win10 / Win11"
```

如果已经把小红书正文去口语化保存到本地文件（如 `draft.md`），可直接加上 `--body-file draft.md` 导入。

---

## 3. 推送前合规红线扫描

```powershell
node tools/sync-guide.mjs --check
git add .
git commit -m "docs: add new troubleshooting guide"
git push
```
