#!/usr/bin/env node
/**
 * PC Troubleshooting Guide - 3 分钟日常同步 & 一键刷新转化模板工具
 * 仅依赖 Node.js 内置模块，零第三方依赖，Windows / macOS / Linux 通用。
 *
 * 常见用法:
 *   1. 修改 tools/cta-config.json 后一键刷新全仓转化区块:
 *      node tools/sync-guide.mjs --refresh-cta
 *
 *   2. 新增一篇排错文档并自动更新 README.md 索引表:
 *      node tools/sync-guide.mjs --add --slug bsod-0x0000007b --title "开机蓝屏 0x0000007b 修复指南" --category "蓝屏急救" --keywords "`0x0000007b` / INACCESSIBLE_BOOT_DEVICE" --applies-to "Win10 / Win11"
 *
 *   3. 推送前执行合规红线自检:
 *      node tools/sync-guide.mjs --check
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, "..");
const TOOLS_DIR = path.join(ROOT_DIR, "tools");
const GUIDES_DIR = path.join(ROOT_DIR, "guides");
const SCRIPTS_DIR = path.join(ROOT_DIR, "scripts");
const README_PATH = path.join(ROOT_DIR, "README.md");
const CONFIG_PATH = path.join(TOOLS_DIR, "cta-config.json");
const TEMPLATE_PATH = path.join(TOOLS_DIR, "guide-template.md");

const CTA_START = "<!-- CTA_START -->";
const CTA_END = "<!-- CTA_END -->";
const INDEX_START = "<!-- GUIDES_INDEX_START -->";
const INDEX_END = "<!-- GUIDES_INDEX_END -->";

const FORBIDDEN_PATTERNS = [
  { regex: /\bkms\b/i, reason: "KMS 激活相关词（仅允许出现在负向免责声明中）", allowNegative: true },
  { regex: /激活工具|激活脚本|破解补丁|破解版|盗版镜像|精简魔改版/, reason: "破解/盗版相关词（仅允许出现在负向免责声明中）", allowNegative: true },
  { regex: /微信号|加微信|微信扫码|收款码|vx[:：]|wechat[:：]/i, reason: "个人微信/收款码引流词（GitHub 严禁出现）", allowNegative: false },
];
const SAFE_CONTEXT_HINTS = ["不包含", "严禁", "切勿", "禁止", "远离", "避免", "拒绝", "不要"];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function loadConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(`找不到配置文件: ${CONFIG_PATH}`);
  }
  return JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
}

function buildCtaBlock(cfg) {
  const siteName = (cfg.site_name || "纯净装机箱").trim();
  const siteUrl = (cfg.site_url || "https://chunjing-pc-toolkit.pages.dev").trim();
  const siteToolkitUrl = (cfg.site_toolkit_url || `${siteUrl}/#toolkit`).trim();
  const accountName = (cfg.account_name || "待填写你的小红书/闲鱼统一账号名").trim();

  const quarkUrl = (cfg.quark_url || "").trim();
  const quarkCode = (cfg.quark_code || "").trim();
  const baiduUrl = (cfg.baidu_url || "").trim();
  const baiduCode = (cfg.baidu_code || "").trim();

  const panLinks = [];
  if (quarkUrl) {
    const suffix = quarkCode ? `（提取码：\`${quarkCode}\`）` : "";
    panLinks.push(`[夸克网盘直达](${quarkUrl})${suffix}`);
  }
  if (baiduUrl) {
    const suffix = baiduCode ? `（提取码：\`${baiduCode}\`）` : "";
    panLinks.push(`[百度网盘直达](${baiduUrl})${suffix}`);
  }

  const toolkitEntry =
    panLinks.length > 0
      ? panLinks.join(" ｜ ")
      : `[点击获取纯净装机工具包（夸克/百度网盘）](${siteToolkitUrl})`;

  return [
    CTA_START,
    "---",
    "### 纯净工具箱 & 1对1 远程协助",
    `- **纯净装机工具包（无捆绑）**：整理了官方原版镜像获取工具、常见机型离线网卡驱动、PE 工具与常用运行库，免去到处找资源的麻烦 → ${toolkitEntry}`,
    `- **在线工具箱与服务说明**：查看完整避坑清单、30 秒选系统诊断器与远程协助说明 → [访问${siteName}在线站](${siteUrl})`,
    `- **1对1 远程排错/装机**：如果按步骤操作仍卡住，或电脑有重要资料不敢动手，支持 ToDesk / 向日葵远程协助（纯官方系统，不装流氓软件），可在 **小红书 / 闲鱼 搜索「${accountName}」** 联系我。`,
    CTA_END,
  ].join("\n");
}

function upsertCta(filePath, ctaBlock) {
  const original = fs.readFileSync(filePath, "utf-8");
  const pattern = new RegExp(`${escapeRegExp(CTA_START)}[\\s\\S]*?${escapeRegExp(CTA_END)}`);
  const updated = pattern.test(original)
    ? original.replace(pattern, ctaBlock)
    : `${original.trimEnd()}\n\n${ctaBlock}\n`;

  if (updated !== original) {
    fs.writeFileSync(filePath, updated, "utf-8");
    return true;
  }
  return false;
}

function listMarkdownGuides() {
  if (!fs.existsSync(GUIDES_DIR)) return [];
  return fs
    .readdirSync(GUIDES_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => path.join(GUIDES_DIR, f));
}

function refreshAllCta(cfg) {
  const ctaBlock = buildCtaBlock(cfg);
  const targets = [README_PATH, ...listMarkdownGuides()];
  let changed = 0;

  for (const mdFile of targets) {
    if (!fs.existsSync(mdFile)) continue;
    const rel = path.relative(ROOT_DIR, mdFile);
    if (upsertCta(mdFile, ctaBlock)) {
      changed += 1;
      console.log(`[UPDATED] ${rel}`);
    } else {
      console.log(`[OK]      ${rel} (已是最新)`);
    }
  }
  return changed;
}

function updateReadmeIndex({ slug, title, category, keywords, appliesTo }) {
  const content = fs.readFileSync(README_PATH, "utf-8");
  const pattern = new RegExp(
    `(${escapeRegExp(INDEX_START)}\\r?\\n)([\\s\\S]*?)(\\r?\\n${escapeRegExp(INDEX_END)})`
  );
  const match = content.match(pattern);
  if (!match) {
    throw new Error("README.md 中未找到 GUIDES_INDEX 标记区块");
  }

  const relLink = `./guides/${slug}.md`;
  const newRow = `| ${category} | ${keywords} | ${appliesTo} | [${title}](${relLink}) |`;
  const rows = match[2].split(/\r?\n/);

  let replaced = false;
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i].includes(`](${relLink})`)) {
      rows[i] = newRow;
      replaced = true;
      break;
    }
  }
  if (!replaced) {
    rows.push(newRow);
  }

  const updated = content.replace(pattern, `$1${rows.join("\n")}$3`);
  fs.writeFileSync(README_PATH, updated, "utf-8");
  console.log(`[INDEX]   README.md 已${replaced ? "更新索引行" : "追加索引行"}: ${relLink}`);
}

function addGuide(args, cfg) {
  const slug = (args.slug || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  if (!slug) {
    throw new Error("--slug 不能为空，请使用英文短横线命名，例如 bsod-0x0000007b");
  }

  const targetPath = path.join(GUIDES_DIR, `${slug}.md`);
  if (fs.existsSync(targetPath) && !args.overwrite) {
    throw new Error(`文档已存在: ${targetPath}（如需覆盖请追加 --overwrite）`);
  }

  let content;
  if (args.bodyFile) {
    if (!fs.existsSync(args.bodyFile)) {
      throw new Error(`找不到正文文件: ${args.bodyFile}`);
    }
    content = `${fs.readFileSync(args.bodyFile, "utf-8").trim()}\n`;
  } else {
    const template = fs.readFileSync(TEMPLATE_PATH, "utf-8");
    content = template
      .replaceAll("{{TITLE}}", args.title)
      .replaceAll("{{APPLIES_TO}}", args.appliesTo)
      .replaceAll("{{SYMPTOMS}}", args.symptoms || args.keywords || args.title)
      .replaceAll("{{ESTIMATED_TIME}}", args.time);
  }

  fs.mkdirSync(GUIDES_DIR, { recursive: true });
  fs.writeFileSync(targetPath, content, "utf-8");
  upsertCta(targetPath, buildCtaBlock(cfg));
  updateReadmeIndex({
    slug,
    title: args.title,
    category: args.category,
    keywords: args.keywords || args.title,
    appliesTo: args.appliesTo,
  });
  console.log(`[CREATED] ${path.relative(ROOT_DIR, targetPath)}`);
}

function runComplianceCheck() {
  const scriptFiles = fs.existsSync(SCRIPTS_DIR)
    ? fs
        .readdirSync(SCRIPTS_DIR)
        .map((f) => path.join(SCRIPTS_DIR, f))
        .filter((p) => fs.statSync(p).isFile())
    : [];

  const files = [README_PATH, ...listMarkdownGuides(), ...scriptFiles];
  const warnings = [];

  for (const fpath of files) {
    if (!fs.existsSync(fpath)) continue;
    const lines = fs.readFileSync(fpath, "utf-8").split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const rule of FORBIDDEN_PATTERNS) {
        if (!rule.regex.test(line)) continue;
        const isNegativeDisclaimer = SAFE_CONTEXT_HINTS.some((hint) => line.includes(hint));
        if (rule.allowNegative && isNegativeDisclaimer) continue;
        warnings.push(
          `${path.relative(ROOT_DIR, fpath)}:${idx + 1} -> ${rule.reason}\n    行内容: ${line.trim()}`
        );
      }
    });
  }

  if (warnings.length > 0) {
    console.error("[FAIL] 检测到以下潜在合规红线内容，请核查后修改：");
    for (const item of warnings) {
      console.error(`  - ${item}`);
    }
    return 1;
  }

  console.log(`[PASS] 合规红线自检通过，共扫描 ${files.length} 个文件（0 违规项）。`);
  return 0;
}

function parseCliArgs(argv) {
  const args = {
    refreshCta: false,
    check: false,
    add: false,
    overwrite: false,
    slug: "",
    title: "",
    category: "系统排错",
    keywords: "",
    appliesTo: "Win10 / Win11",
    symptoms: "",
    time: "5 ~ 10 分钟",
    bodyFile: "",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    switch (token) {
      case "--refresh-cta":
        args.refreshCta = true;
        break;
      case "--check":
        args.check = true;
        break;
      case "--add":
        args.add = true;
        break;
      case "--overwrite":
        args.overwrite = true;
        break;
      case "--slug":
        args.slug = argv[++i] || "";
        break;
      case "--title":
        args.title = argv[++i] || "";
        break;
      case "--category":
        args.category = argv[++i] || "系统排错";
        break;
      case "--keywords":
        args.keywords = argv[++i] || "";
        break;
      case "--applies-to":
        args.appliesTo = argv[++i] || "Win10 / Win11";
        break;
      case "--symptoms":
        args.symptoms = argv[++i] || "";
        break;
      case "--time":
        args.time = argv[++i] || "5 ~ 10 分钟";
        break;
      case "--body-file":
        args.bodyFile = argv[++i] || "";
        break;
      case "-h":
      case "--help":
        console.log(`用法:
  node tools/sync-guide.mjs --refresh-cta   # 按 tools/cta-config.json 一键刷新全仓转化模块
  node tools/sync-guide.mjs --check         # 执行 GitHub 合规红线扫描
  node tools/sync-guide.mjs --add --slug <name> --title "<标题>" [--category "<分类>"] [--keywords "<报错词>"] [--applies-to "<系统>"] [--body-file <path>]`);
        process.exit(0);
        break;
      default:
        break;
    }
  }
  return args;
}

function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (!args.refreshCta && !args.check && !args.add) {
    console.log("请指定至少一个操作：--refresh-cta / --add / --check（可用 --help 查看帮助）");
    process.exit(0);
  }

  const cfg = loadConfig();

  if (args.add) {
    if (!args.slug || !args.title) {
      console.error("[ERROR] 使用 --add 时必须提供 --slug 和 --title");
      process.exit(2);
    }
    addGuide(args, cfg);
  }

  if (args.refreshCta) {
    const changed = refreshAllCta(cfg);
    console.log(`[DONE] 转化模块刷新完成，共更新 ${changed} 个文件。`);
  }

  if (args.check || args.add) {
    const code = runComplianceCheck();
    process.exit(code);
  }
}

main();
