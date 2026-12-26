#!/usr/bin/env node
/**
 * cn2027 — 2027 中国个税年终奖 / 电商保本 ROI / Offer 税后总包 CLI 工具 (MIT)
 * Zero external dependencies — Node.js >=20 ESM.
 */

import fs from 'node:fs';
import process from 'node:process';
import {
  BONUS_BLIND_ZONES,
  analyzeBonusTax,
  PLATFORM_PRESETS,
  calculateOrderEconomics,
  buildReturnCliffCurve,
  CITY_PRESETS,
  calculateOffer,
  compareOffers,
} from '../src/index.mjs';

const VERSION = '1.0.0';

function fmtCny(n, decimals = 2) {
  if (!Number.isFinite(n)) return '∞';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(Number(n));
  return `${sign}¥${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function fmtPct(n, decimals = 1) {
  if (!Number.isFinite(n)) return '∞';
  return `${Number(n).toFixed(decimals)}%`;
}

function displayWidth(str) {
  let w = 0;
  for (const ch of String(str)) {
    const code = ch.codePointAt(0);
    // CJK Unified Ideographs, Fullwidth forms, Punctuation, Emoji
    if (
      (code >= 0x1100 && code <= 0x115f) ||
      (code >= 0x2e80 && code <= 0xa4cf && code !== 0x303f) ||
      (code >= 0xac00 && code <= 0xd7a3) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xfe10 && code <= 0xfe6f) ||
      (code >= 0xff00 && code <= 0xff60) ||
      (code >= 0xffe0 && code <= 0xffe6) ||
      code >= 0x1f300
    ) {
      w += 2;
    } else {
      w += 1;
    }
  }
  return w;
}

function padD(str, targetWidth) {
  const s = String(str);
  const w = displayWidth(s);
  return w >= targetWidth ? s : s + ' '.repeat(targetWidth - w);
}

function renderTable(headers, rows) {
  const widths = headers.map((h, i) =>
    Math.max(displayWidth(h), ...rows.map((r) => displayWidth(r[i] ?? '')))
  );
  const lines = [];
  lines.push('| ' + headers.map((h, i) => padD(h, widths[i])).join(' | ') + ' |');
  lines.push('| ' + widths.map((w) => ':' + '-'.repeat(Math.max(1, w - 1))).join(' | ') + ' |');
  for (const row of rows) {
    lines.push('| ' + widths.map((w, i) => padD(row[i] ?? '', w)).join(' | ') + ' |');
  }
  return lines.join('\n');
}

function fmtRoas(n) {
  if (!Number.isFinite(n)) return '∞ (死单)';
  return Number(n).toFixed(2);
}

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      flags.help = true;
    } else if (arg === '-v' || arg === '--version') {
      flags.version = true;
    } else if (arg.startsWith('--')) {
      const eqIdx = arg.indexOf('=');
      if (eqIdx !== -1) {
        const key = arg.slice(2, eqIdx);
        flags[key] = arg.slice(eqIdx + 1);
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positionals.push(arg);
    }
  }
  return { positionals, flags };
}

function parseNonNegNum(flags, key, fallback) {
  if (flags[key] === undefined) return fallback;
  if (flags[key] === true || flags[key] === '') {
    throw new Error(`参数 --${key} 需要提供数字值`);
  }
  const n = Number(flags[key]);
  if (!Number.isFinite(n) || n < 0) {
    throw new Error(`参数 --${key} 必须为非负数字，当前收到: ${flags[key]}`);
  }
  return n;
}

function printMainHelp() {
  console.log(`cn2027 v${VERSION} — 2027 中国个税年终奖 / 电商保本 ROI / Offer 税后总包开源 CLI (MIT)

用法 / Usage:
  cn2027 <command> [options]

子命令 / Commands:
  bonus    2027 年终奖计税盲区检测 & 单独计税 vs 并入综合所得最优拆分
  roas     2027 电商全平台（抖店/拼多多/天猫/TikTok/Amazon）真实保本 ROI & 退货率悬崖
  offer    2027 春招/跳槽 Offer 税后总包（含五险一金/补充公积金/签字费/股票）精算对比

通用选项 / Global Options:
  --json       输出结构化 JSON（便于脚本/CI/Excel 流水线二次处理）
  -h, --help   查看帮助（可配合子命令，如 cn2027 bonus --help）
  -v, --version 查看版本号

快速示例 / Quick Examples:
  cn2027 bonus --salary 180000 --bonus 37000 --social 28000 --deduct 24000
  cn2027 bonus --cliffs
  cn2027 roas --platform douyin --curve
  cn2027 roas --platform pdd --price 59.9 --cogs 21 --return 12 --roas 3.0
  cn2027 offer --compare
  cn2027 offer --city shanghai --monthly 32000 --months 16 --fund-rate 7 --supp-fund 5 --equity 60000

免费网页版可视化计算器:
  https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/`);
}

function printBonusHelp() {
  console.log(`cn2027 bonus — 2027 年终奖计税盲区 & 单独/并入/最优拆分精算

选项 / Options:
  --salary <num>   税前年工资薪金（默认 180000）
  --bonus <num>    税前年终奖总额（默认 37000，命中第 1 盲区示例）
  --social <num>   全年个人五险一金合计（默认 28000）
  --deduct <num>   全年专项附加扣除合计（默认 24000）
  --cliffs         输出 2027 全套 6 档年终奖计税盲区速查表
  --json           输出 JSON 格式结果

示例:
  cn2027 bonus --salary 180000 --bonus 37000 --social 28000 --deduct 24000
  cn2027 bonus --salary 320000 --bonus 150000 --social 48000 --deduct 24000
  cn2027 bonus --cliffs`);
}

function printRoasHelp() {
  console.log(`cn2027 roas — 2027 电商全平台真实保本 ROI & 退货率悬崖精算

选项 / Options:
  --platform <id>     平台预设: douyin | pdd | tmall | tiktok_my | tiktok_us | tiktok_uk | amazon_fba (默认 douyin)
  --price <num>       实付客单价（原币）
  --cogs <num>        采购成本（CNY）
  --first-mile <num>  跨境头程关税（CNY）
  --packaging <num>   包材与仓配杂费（CNY）
  --ship <num>        发货快递/尾程运费（原币）
  --insurance <num>   单笔运费险（CNY）
  --return-fee <num>  退货处理/逆向物流费（原币）
  --other <num>       其他单均固定费（CNY）
  --cancel <pct>      发货前秒退率 (%)
  --return <pct>      发货后退货率 (%)
  --refund-only <pct> 仅退款率 (%)
  --damage <pct>      退货货损折损率 (%)
  --platform-fee <pct> 平台技术服务费/类目佣金 (%)
  --affiliate <pct>   达人/精选联盟佣金 (%)
  --payment-fee <pct> 支付/软件服务费 (%)
  --fx <rate>         汇率（原币兑 CNY，仅跨境生效）
  --fx-loss <pct>     汇损/提现费 (%)
  --tax <pct>         综合税负/VAT (%)
  --roas <num>        当前广告实投 ROAS
  --cpa <num>         改用 CPA 出价模式（原币/单）
  --organic <pct>     自然流订单占比 (%)
  --orders <int>      月预估支付订单量
  --curve             附带输出 0%–60% 退货率悬崖曲线与 1/(1-r) 放大倍数表
  --list-platforms    列出全部 7 个平台默认费率预设
  --json              输出 JSON 格式结果`);
}

function printOfferHelp() {
  console.log(`cn2027 offer — 2027 春招/跳槽 Offer 税后总包与谈薪倒推精算

单 Offer 精算选项:
  --city <id>         城市预设: beijing|shanghai|shenzhen|hangzhou|guangzhou|chengdu|suzhou|nanjing|wuhan|custom
  --name <str>        Offer 名称（默认 "Offer A"）
  --monthly <num>     税前月薪 Base（默认 25000）
  --months <num>      全年发薪月数，如 14 / 15 / 16（默认 14）
  --extra-bonus <num> 额外现金年终奖/绩效奖（CNY，默认 0）
  --sign-on <num>     签字费与年度现金补贴（CNY，默认 0）
  --equity <num>      年度归属股票/RSU 价值（CNY，默认 0）
  --equity-mode <str> 股票计税方式: separate | merged（默认 separate）
  --fund-rate <pct>   基本公积金个人比例（默认按城市预设）
  --supp-fund <pct>   补充公积金个人比例（如上海 0–5%，默认 0）
  --deduct <num>      每月专项附加扣除（默认 1500）
  --hours <num>       每周实际工时（默认 45）
  --switch-cost <num> 跳槽隐性成本/放弃未归属奖金（CNY，默认 0）
  --bonus-mode <str>  年终奖计税模式: auto | separate | merged（默认 auto）

多 Offer 对比选项:
  --compare           运行经典双 Offer 对比示例（上海 25k×14 vs 大厂 32k×16+5%补充公积金+6万股票）
  --a <spec> --b <spec> 自定义双 Offer 快捷对比，格式: city:monthly:months[:fundRate[:suppFund[:signOn[:equity[:hours[:switchCost]]]]]]
  --file <offers.json> 从 JSON 数组文件批量对比 N 个 Offer
  --list-cities       查看 9 大核心城市 2026–2027 五险一金基数上下限参考表
  --json              输出 JSON 格式结果

示例:
  cn2027 offer --compare
  cn2027 offer --a beijing:28000:14:12:0:0:0:45:0 --b hangzhou:34000:16:12:0:20000:50000:55:30000`);
}

function handleBonus(flags) {
  if (flags.help) {
    printBonusHelp();
    return;
  }

  if (flags.cliffs) {
    if (flags.json) {
      console.log(JSON.stringify({ blindZones: BONUS_BLIND_ZONES }, null, 2));
      return;
    }
    console.log('=== 2027 中国年终奖单独计税 6 大跳档盲区速查表（政策有效期至 2027-12-31） ===\n');
    console.log(
      renderTable(
        ['档位', '盲区区间 (元)', '安全临界额', '税率跳档', '最多倒亏到手'],
        BONUS_BLIND_ZONES.map((z) => [
          `第${z.id}档`,
          `${fmtCny(z.from)} ~ ${fmtCny(z.to)}`,
          fmtCny(z.safeCap, 0),
          `${Math.round(z.fromRate * 100)}% -> ${Math.round(z.toRate * 100)}%`,
          `-${fmtCny(z.maxDrop, 0)}`,
        ])
      )
    );
    console.log('\n在线交互盲区曲线: https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/china-2027-bonus-tax-calc/');
    return;
  }

  const annualSalary = parseNonNegNum(flags, 'salary', 180000);
  const annualBonus = parseNonNegNum(flags, 'bonus', 37000);
  const annualSocialFund = parseNonNegNum(flags, 'social', 28000);
  const annualSpecialDeduction = parseNonNegNum(flags, 'deduct', 24000);

  const res = analyzeBonusTax({
    annualSalary,
    annualBonus,
    annualSocialFund,
    annualSpecialDeduction,
  });

  if (flags.json) {
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  const planNames = {
    separate: '方案 A：年终奖全部单独计税',
    merged: '方案 B：年终奖全部并入综合所得',
    split: '方案 C：最优拆分（部分单独 + 部分并入）',
  };

  console.log('=== 2027 年终奖计税盲区 & 单独/并入最优拆分精算 ===');
  console.log(
    `输入: 年薪 ${fmtCny(res.input.annualSalary, 0)} | 年终奖 ${fmtCny(res.input.annualBonus, 0)} | 五险一金 ${fmtCny(res.input.annualSocialFund, 0)} | 专项扣除 ${fmtCny(res.input.annualSpecialDeduction, 0)}\n`
  );

  if (res.blindZone) {
    const bz = res.blindZone;
    console.log(`⚠️  [警报] 命中第 ${bz.id} 档年终奖跳档盲区 (${fmtCny(bz.from)} ~ ${fmtCny(bz.to)})!`);
    console.log(
      `   单独计税税率从 ${Math.round(bz.fromRate * 100)}% 跳至 ${Math.round(bz.toRate * 100)}%，比发 ${fmtCny(bz.safeCap, 0)} 多发 ${fmtCny(bz.excessOverSafeCap)}，实得反而少拿 ${fmtCny(bz.netDropVsSafeCap)}！\n`
    );
  } else {
    console.log('✅ 未落入年终奖单独计税 6 大倒挂盲区。\n');
  }

  console.log(
    renderTable(
      ['计税方案', '工资个税', '年终奖个税', '全年总个税', '全年税后实发'],
      [
        [
          'A. 全部单独计税',
          fmtCny(res.planSeparate.salaryTax),
          fmtCny(res.planSeparate.bonusTax),
          fmtCny(res.planSeparate.totalTax),
          fmtCny(res.planSeparate.annualNetCash),
        ],
        [
          'B. 全部并入综合所得',
          fmtCny(res.planMerged.totalTax),
          fmtCny(0),
          fmtCny(res.planMerged.totalTax),
          fmtCny(res.planMerged.annualNetCash),
        ],
        [
          `C. 最优拆分 (${fmtCny(res.planOptimalSplit.standalonePart, 0)}单+${fmtCny(res.planOptimalSplit.mergedPart, 0)}并)`,
          fmtCny(res.planOptimalSplit.salaryTax),
          fmtCny(res.planOptimalSplit.bonusTax),
          fmtCny(res.planOptimalSplit.totalTax),
          fmtCny(res.planOptimalSplit.annualNetCash),
        ],
      ]
    )
  );

  console.log(`\n★ 推荐方案: ${planNames[res.recommendation.plan]}`);
  console.log(
    `  最优总个税: ${fmtCny(res.recommendation.bestTax)} | 较单独计税省: ${fmtCny(res.recommendation.savedVsSeparate)} | 较并入计税省: ${fmtCny(res.recommendation.savedVsMerged)}`
  );
  if (res.recommendation.splitExtraSaveOverAB > 0) {
    console.log(
      `  💡 拆分红利: 将 ${fmtCny(res.planOptimalSplit.standalonePart, 0)} 单独计税 + ${fmtCny(res.planOptimalSplit.mergedPart, 0)} 并入综合所得，比 A/B 整发均多拿回 ${fmtCny(res.recommendation.splitExtraSaveOverAB)}！`
    );
  }
  console.log('\n在线可视版计算器: https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/china-2027-bonus-tax-calc/');
}

function handleRoas(flags) {
  if (flags.help) {
    printRoasHelp();
    return;
  }

  if (flags['list-platforms']) {
    if (flags.json) {
      console.log(JSON.stringify({ platforms: PLATFORM_PRESETS }, null, 2));
      return;
    }
    console.log('=== 2027 电商全平台默认费率与退货率预设 (7 套) ===\n');
    console.log(
      renderTable(
        ['平台 ID', '名称', '币种', '平台佣金', '达人佣金', '支付费', '退货率', '仅退款'],
        Object.values(PLATFORM_PRESETS).map((p) => {
          const d = p.defaults;
          return [
            p.id,
            p.name,
            p.currency,
            fmtPct(d.platformFeePct),
            fmtPct(d.affiliateFeePct),
            fmtPct(d.paymentFeePct, 2),
            fmtPct(d.returnRatePct),
            fmtPct(d.refundOnlyRatePct),
          ];
        })
      )
    );
    return;
  }

  const platform = typeof flags.platform === 'string' ? flags.platform.toLowerCase() : 'douyin';
  if (!PLATFORM_PRESETS[platform]) {
    throw new Error(
      `未知平台 "${platform}"。支持: ${Object.keys(PLATFORM_PRESETS).join(', ')}`
    );
  }

  const overrides = { platform };
  if (flags.price !== undefined) overrides.priceLocal = parseNonNegNum(flags, 'price');
  if (flags.cogs !== undefined) overrides.cogsCny = parseNonNegNum(flags, 'cogs');
  if (flags['first-mile'] !== undefined) overrides.firstMileCny = parseNonNegNum(flags, 'first-mile');
  if (flags.packaging !== undefined) overrides.packagingCny = parseNonNegNum(flags, 'packaging');
  if (flags.ship !== undefined) overrides.shippingOutLocal = parseNonNegNum(flags, 'ship');
  if (flags.insurance !== undefined) overrides.shippingInsuranceCny = parseNonNegNum(flags, 'insurance');
  if (flags['return-fee'] !== undefined) overrides.returnHandlingLocal = parseNonNegNum(flags, 'return-fee');
  if (flags.other !== undefined) overrides.otherFixedCny = parseNonNegNum(flags, 'other');
  if (flags.cancel !== undefined) overrides.cancelRatePct = parseNonNegNum(flags, 'cancel');
  if (flags.return !== undefined) overrides.returnRatePct = parseNonNegNum(flags, 'return');
  if (flags['refund-only'] !== undefined) overrides.refundOnlyRatePct = parseNonNegNum(flags, 'refund-only');
  if (flags.damage !== undefined) overrides.returnDamageRatePct = parseNonNegNum(flags, 'damage');
  if (flags['platform-fee'] !== undefined) overrides.platformFeePct = parseNonNegNum(flags, 'platform-fee');
  if (flags.affiliate !== undefined) overrides.affiliateFeePct = parseNonNegNum(flags, 'affiliate');
  if (flags['payment-fee'] !== undefined) overrides.paymentFeePct = parseNonNegNum(flags, 'payment-fee');
  if (flags.fx !== undefined) overrides.fxRate = parseNonNegNum(flags, 'fx');
  if (flags['fx-loss'] !== undefined) overrides.fxLossPct = parseNonNegNum(flags, 'fx-loss');
  if (flags.tax !== undefined) overrides.taxRatePct = parseNonNegNum(flags, 'tax');
  if (flags.organic !== undefined) overrides.organicSharePct = parseNonNegNum(flags, 'organic');
  if (flags.orders !== undefined) overrides.monthlyOrders = parseNonNegNum(flags, 'orders');

  if (flags.cpa !== undefined) {
    overrides.adMode = 'cpa';
    overrides.currentCpaLocal = parseNonNegNum(flags, 'cpa');
  } else if (flags.roas !== undefined) {
    overrides.adMode = 'roas';
    overrides.currentRoas = parseNonNegNum(flags, 'roas');
  }

  const econ = calculateOrderEconomics(overrides);
  const curve = flags.curve ? buildReturnCliffCurve(econ.input) : null;

  if (flags.json) {
    console.log(JSON.stringify(curve ? { economics: econ, returnCliffCurve: curve } : econ, null, 2));
    return;
  }

  const { input, preset, rates, cny, local, metrics } = econ;
  console.log(`=== 2027 电商真实保本 ROI & 退货率悬崖精算 [${preset.name}] ===`);
  console.log(`SKU: ${input.skuName}`);
  console.log(
    `客单价: ${preset.symbol}${input.priceLocal} (${fmtCny(cny.grossGmv)}) | 采购+头程: ${fmtCny(cny.landedUnit)} | 总退货/退款率: ${fmtPct(rates.totalRefundRate * 100)} [1/(1-r) = ${Number.isFinite(rates.returnMultiplier) ? rates.returnMultiplier.toFixed(2) + 'x' : '∞'}]\n`
  );

  console.log(
    renderTable(
      ['核心经营指标', '测算结果'],
      [
        ['经营状态判定', `${metrics.statusLabel} (${metrics.status})`],
        ['伪保本 ROAS (忽略退货/运费险/折损)', fmtRoas(metrics.naiveBreakevenRoas)],
        [
          '真实保本 ROAS (计入全链路退货悬崖)',
          `${fmtRoas(metrics.breakevenRoas)}${Number.isFinite(metrics.roasInflationPct) ? ` (比伪保本暴涨 +${metrics.roasInflationPct.toFixed(0)}%)` : ''}`,
        ],
        ['广告前单均贡献毛利 / 最高保本 CPA', `${fmtCny(cny.preAdMargin)} (${preset.symbol}${local.maxBreakevenCpa.toFixed(2)})`],
        ['退货隐性吞噬成本 (沉没物流+货损)', `${fmtCny(cny.totalRefundHiddenDrag)} / 支付单`],
        ['当前实投 ROAS / 单笔纯付费净利', `ROAS ${fmtRoas(metrics.impliedRoas)} -> ${fmtCny(cny.netProfitPaid)} / 单 (${fmtPct(metrics.netMarginPaidGrossPct)})`],
        [
          `含 ${input.organicSharePct}% 自然流混合单均净利 / 月预估净利`,
          `${fmtCny(cny.netProfitBlended)} / 单 -> ${fmtCny(cny.monthlyProfit, 0)} / 月 (${input.monthlyOrders}单)`,
        ],
      ]
    )
  );

  if (curve) {
    console.log('\n--- 退货率悬崖曲线（固定当前定价/秒退/仅退款/扣点） ---');
    console.log(
      renderTable(
        ['发货后退货率', '总退款率', '1/(1-r)倍数', '广告前毛利', '真实保本ROAS', '纯付费单均净利', '状态'],
        curve.map((row) => [
          fmtPct(row.returnRatePct, 0),
          fmtPct(row.totalRefundRatePct),
          Number.isFinite(row.returnMultiplier) ? `${row.returnMultiplier.toFixed(2)}x` : '∞',
          fmtCny(row.preAdMarginCny),
          fmtRoas(row.breakevenRoas),
          fmtCny(row.netProfitPaidCny),
          row.statusLabel,
        ])
      )
    );
  }

  console.log('\n在线可视版计算器: https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/ecommerce-roas-cliff-calc/');
}

function parseOfferSpec(spec, defaultName, id) {
  // Format: city:monthly:months[:fundRate[:suppFund[:signOn[:equity[:hours[:switchCost]]]]]]
  const parts = String(spec).split(':');
  if (parts.length < 3) {
    throw new Error(`Offer 快捷格式错误 "${spec}"，至少需要 city:monthly:months，例如 shanghai:32000:16`);
  }
  const city = parts[0].toLowerCase();
  if (!CITY_PRESETS[city]) {
    throw new Error(`未知城市 "${city}"，支持: ${Object.keys(CITY_PRESETS).join(', ')}`);
  }
  const toNum = (idx, def) => {
    if (parts[idx] === undefined || parts[idx] === '') return def;
    const v = Number(parts[idx]);
    if (!Number.isFinite(v) || v < 0) throw new Error(`Offer "${spec}" 第 ${idx + 1} 项必须为非负数字`);
    return v;
  };
  const preset = CITY_PRESETS[city];
  return {
    id,
    name: `${defaultName} (${preset.name} ${toNum(1, 0) / 1000}k×${toNum(2, 12)})`,
    city,
    monthlySalary: toNum(1, 20000),
    salaryMonths: toNum(2, 12),
    fundRatePersonal: toNum(3, preset.defaultFundRate),
    supplementaryFundRate: toNum(4, 0),
    signOnAndCashAllowance: toNum(5, 0),
    annualEquityValue: toNum(6, 0),
    weeklyHours: toNum(7, 45),
    switchingCost: toNum(8, 0),
    monthlySpecialDeduction: 1500,
    bonusTaxMode: 'auto',
  };
}

function handleOffer(flags) {
  if (flags.help) {
    printOfferHelp();
    return;
  }

  if (flags['list-cities']) {
    if (flags.json) {
      console.log(JSON.stringify({ cities: CITY_PRESETS }, null, 2));
      return;
    }
    console.log('=== 2026–2027 中国 9 大核心城市五险一金基数上下限参考表 ===\n');
    console.log(
      renderTable(
        ['城市 ID', '城市', '社保下限', '社保上限', '公积金上限', '个人社保比例', '默认公积金'],
        Object.values(CITY_PRESETS)
          .filter((c) => c.id !== 'custom')
          .map((c) => [
            c.id,
            c.name,
            fmtCny(c.socialMin, 0),
            fmtCny(c.socialMax, 0),
            fmtCny(c.fundMax, 0),
            `${c.socialRatePersonal}%${c.socialFixedMonthly ? `+¥${c.socialFixedMonthly}` : ''}`,
            `${c.defaultFundRate}%`,
          ])
      )
    );
    return;
  }

  // Multi-Offer comparison mode
  if (flags.compare || flags.a || flags.b || flags.file) {
    let offers;
    if (flags.file) {
      const raw = fs.readFileSync(String(flags.file), 'utf8');
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('--file 必须为非空 JSON Offer 数组');
      }
      offers = parsed;
    } else if (flags.a || flags.b) {
      if (!flags.a || !flags.b) {
        throw new Error('自定义对比需同时提供 --a 和 --b 参数');
      }
      offers = [parseOfferSpec(flags.a, 'Offer A', 'a'), parseOfferSpec(flags.b, 'Offer B', 'b')];
    } else {
      // Built-in realistic Shanghai jump demo (mirrors verified Pack 44 & Live Web Calc)
      offers = [
        {
          id: 'a',
          name: '现状 / Offer A (上海 25k×14)',
          city: 'shanghai',
          monthlySalary: 25000,
          salaryMonths: 14,
          fundRatePersonal: 7,
          supplementaryFundRate: 0,
          monthlySpecialDeduction: 1500,
          weeklyHours: 45,
          switchingCost: 0,
        },
        {
          id: 'b',
          name: '跳槽 / Offer B (上海大厂 32k×16+6万股)',
          city: 'shanghai',
          monthlySalary: 32000,
          salaryMonths: 16,
          annualEquityValue: 60000,
          fundRatePersonal: 7,
          supplementaryFundRate: 5,
          monthlySpecialDeduction: 1500,
          weeklyHours: 56,
          switchingCost: 45000,
        },
      ];
    }

    const cmp = compareOffers(offers);
    if (flags.json) {
      console.log(JSON.stringify(cmp, null, 2));
      return;
    }

    console.log('=== 2027 春招/跳槽多 Offer 税后总包与真实时薪精算对比 ===\n');
    console.log(
      renderTable(
        ['Offer 名称', '税前总包', '双边公积金', '全年个税', '税后现金到手', '税后总财富', '真实时薪'],
        cmp.results.map((r) => [
          r.input.name,
          fmtCny(r.gross.annualTotalGross, 0),
          fmtCny(r.deductions.annualBilateralFund, 0),
          fmtCny(r.tax.annualIncomeTax, 0),
          fmtCny(r.net.annualNetCash, 0),
          fmtCny(r.net.annualTotalNetWealth, 0),
          fmtCny(r.net.effectiveHourlyNetCash, 1),
        ])
      )
    );

    console.log('\n--- 相对基线 (Offer A) 增量与谈薪底牌倒推 ---');
    for (let i = 1; i < cmp.comparisons.length; i++) {
      const c = cmp.comparisons[i];
      const r = cmp.results[i];
      const sign = c.netCashDiff >= 0 ? '+' : '';
      console.log(`• ${c.name}:`);
      console.log(
        `  税后现金增量: ${sign}${fmtCny(c.netCashDiff, 0)} (${sign}${c.netCashDiffPct}%) | 税后总财富(含双边公积金)增量: ${c.netWealthDiff >= 0 ? '+' : ''}${fmtCny(c.netWealthDiff, 0)}`
      );
      if (r.input.switchingCost > 0) {
        const pb = Number.isFinite(c.paybackMonths) ? `${c.paybackMonths} 个月回本` : '无法回本（净现金为负增量）';
        console.log(`  跳槽沉没成本 ${fmtCny(r.input.switchingCost, 0)}: ${pb}`);
      }
      console.log(
        `  谈薪反推月薪 Base: 持平需 ${fmtCny(c.reqMonthlyBreakEven, 0)}/月 | 净现金+15%需 ${fmtCny(c.reqMonthlyPlus15, 0)}/月 | 净现金+25%需 ${fmtCny(c.reqMonthlyPlus25, 0)}/月`
      );
      if (r.tax.bonusTrapWarning) {
        console.log(`  ⚠️  年终奖触发盲区警报: ${r.tax.bonusTrapWarning.note}`);
      }
    }
    console.log(
      `\n★ 胜出摘要: 税后现金最高 [${cmp.winners.bestNetCashName}] | 总财富最高 [${cmp.winners.bestNetWealthName}] | 真实时薪最高 [${cmp.winners.bestHourlyName}]`
    );
    console.log('\n在线可视版计算器: https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/china-2027-offer-net-calc/');
    return;
  }

  // Single Offer mode
  const city = typeof flags.city === 'string' ? flags.city.toLowerCase() : 'beijing';
  if (!CITY_PRESETS[city]) {
    throw new Error(`未知城市 "${city}"，支持: ${Object.keys(CITY_PRESETS).join(', ')}`);
  }

  const offerInput = {
    id: 'single',
    name: typeof flags.name === 'string' ? flags.name : `Offer (${CITY_PRESETS[city].name})`,
    city,
    monthlySalary: parseNonNegNum(flags, 'monthly', 25000),
    salaryMonths: parseNonNegNum(flags, 'months', 14),
    extraBonus: parseNonNegNum(flags, 'extra-bonus', 0),
    signOnAndCashAllowance: parseNonNegNum(flags, 'sign-on', 0),
    annualEquityValue: parseNonNegNum(flags, 'equity', 0),
    equityTaxMode: flags['equity-mode'] === 'merged' ? 'merged' : 'separate',
    monthlySpecialDeduction: parseNonNegNum(flags, 'deduct', 1500),
    weeklyHours: parseNonNegNum(flags, 'hours', 45),
    switchingCost: parseNonNegNum(flags, 'switch-cost', 0),
    bonusTaxMode: typeof flags['bonus-mode'] === 'string' ? flags['bonus-mode'] : 'auto',
  };
  if (flags['fund-rate'] !== undefined) offerInput.fundRatePersonal = parseNonNegNum(flags, 'fund-rate');
  if (flags['supp-fund'] !== undefined) offerInput.supplementaryFundRate = parseNonNegNum(flags, 'supp-fund');

  const res = calculateOffer(offerInput);
  if (flags.json) {
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  console.log(`=== 2027 Offer 税后总包精算 [${res.input.name}] ===`);
  console.log(
    `城市: ${res.input.cityName} | 月薪 ${fmtCny(res.input.monthlySalary, 0)} × ${res.input.salaryMonths} 薪 | 公积金 ${res.input.fundRatePersonal}% + 补充 ${res.input.supplementaryFundRate}% | 社保基数 ${fmtCny(res.input.socialBase, 0)} / 公积金基数 ${fmtCny(res.input.fundBase, 0)}\n`
  );
  console.log(`税前总包 (Gross):       ${fmtCny(res.gross.annualTotalGross)}`);
  console.log(`个人五险一金年缴:       -${fmtCny(res.deductions.annualDeductionsSocialFund)} (社保 ${fmtCny(res.deductions.annualSocialPersonal)} + 公积金 ${fmtCny(res.deductions.annualFundPersonal)})`);
  console.log(`双边公积金资产 (免税):  +${fmtCny(res.deductions.annualBilateralFund)}`);
  console.log(`全年个税 (${res.tax.appliedStrategy === 'separate' ? '年终奖单独' : '年终奖并入'}):    -${fmtCny(res.tax.annualIncomeTax)} (综合税负 ${res.tax.effectiveTaxRate}%，最优策略省税 ${fmtCny(res.tax.taxSavedByOptimal)})`);
  console.log(`全年税后现金到手:       ${fmtCny(res.net.annualNetCash)} (常规月均实发约 ${fmtCny(res.net.estimatedRegularMonthlyTakeHome)})`);
  console.log(`全年税后总财富 (含双边): ${fmtCny(res.net.annualTotalNetWealth)}`);
  console.log(`真实税后时薪 (${res.input.weeklyHours}h/周):  ${fmtCny(res.net.effectiveHourlyNetCash)}/h (含公积金 ${fmtCny(res.net.effectiveHourlyNetWealth)}/h)`);
  if (res.tax.bonusTrapWarning) {
    console.log(`\n⚠️  年终奖触发盲区警报: ${res.tax.bonusTrapWarning.note}`);
  }
  console.log('\n在线可视版计算器: https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/china-2027-offer-net-calc/');
}

function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const cmd = (positionals[0] || '').toLowerCase();

  if (flags.version) {
    console.log(`cn2027 v${VERSION}`);
    return;
  }
  if (!cmd || cmd === 'help' || (flags.help && !['bonus', 'roas', 'offer'].includes(cmd))) {
    printMainHelp();
    return;
  }

  try {
    if (cmd === 'bonus') {
      handleBonus(flags);
    } else if (cmd === 'roas') {
      handleRoas(flags);
    } else if (cmd === 'offer') {
      handleOffer(flags);
    } else {
      console.error(`错误: 未知子命令 "${cmd}"。请使用 bonus / roas / offer，或运行 cn2027 --help 查看用法。`);
      process.exitCode = 1;
    }
  } catch (err) {
    console.error(`错误: ${err.message}`);
    process.exitCode = 1;
  }
}

main();
