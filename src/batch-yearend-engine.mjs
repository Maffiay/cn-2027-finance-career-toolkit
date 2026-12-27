/**
 * China 2026-2027 Batch HR Year-End Bonus 6-Cliff Optimizer &
 * Offline Q4 E-Commerce Platform Tax Reconciliation Checker
 * Pure zero-dependency ES Module — works identically in Node.js >=20 and modern browsers.
 *
 * Statutory basis:
 *   - Individual Income Tax Law of the PRC & MOF/STA Announcement No. 30 (2023) (through 2027-12-31)
 *   - Regulations on Tax-Related Information Reporting by Internet Platform Enterprises
 *     (《互联网平台企业涉税信息报送规定》, quarterly platform gross/refund/net reporting)
 */

import {
  BONUS_BLIND_ZONES,
  round2,
  analyzeBonusTax,
} from './bonus-engine.mjs';

export const SMALL_SCALE_QUARTERLY_VAT_FREE_LIMIT = 300000;
export const GENERAL_TAXPAYER_ROLLING_12M_LIMIT = 5000000;

/**
 * 10-employee realistic HR year-end demo roster containing EXACTLY 3 employees
 * trapped inside China's statutory annual bonus tax cliffs (#1 ¥37.5k, #2 ¥152k, #3 ¥308k).
 */
export const HR_BATCH_DEMO_ROSTER = Object.freeze([
  Object.freeze({ name: '林晓峰', department: '研发部', annualSalary: 240000, annualBonus: 37500, annualSocialFund: 36000, annualSpecialDeduction: 24000 }),
  Object.freeze({ name: '陈思琪', department: '产品部', annualSalary: 360000, annualBonus: 152000, annualSocialFund: 52000, annualSpecialDeduction: 24000 }),
  Object.freeze({ name: '周明远', department: '算法部', annualSalary: 480000, annualBonus: 308000, annualSocialFund: 64000, annualSpecialDeduction: 36000 }),
  Object.freeze({ name: '王佳宁', department: '市场部', annualSalary: 168000, annualBonus: 32000, annualSocialFund: 26000, annualSpecialDeduction: 18000 }),
  Object.freeze({ name: '张浩然', department: '测试部', annualSalary: 144000, annualBonus: 24000, annualSocialFund: 22000, annualSpecialDeduction: 12000 }),
  Object.freeze({ name: '刘雨桐', department: '设计部', annualSalary: 192000, annualBonus: 36000, annualSocialFund: 30000, annualSpecialDeduction: 18000 }),
  Object.freeze({ name: '赵宇航', department: '运维部', annualSalary: 264000, annualBonus: 80000, annualSocialFund: 40000, annualSpecialDeduction: 24000 }),
  Object.freeze({ name: '孙悦', department: '财务部', annualSalary: 120000, annualBonus: 20000, annualSocialFund: 19000, annualSpecialDeduction: 18000 }),
  Object.freeze({ name: '吴俊杰', department: '校招研发', annualSalary: 78000, annualBonus: 18000, annualSocialFund: 14000, annualSpecialDeduction: 18000 }),
  Object.freeze({ name: '郑雅雯', department: '销售部', annualSalary: 420000, annualBonus: 144000, annualSocialFund: 58000, annualSpecialDeduction: 24000 }),
]);

/**
 * Format HR_BATCH_DEMO_ROSTER as a clean CSV string ready for textarea prefill.
 */
export function getHrBatchDemoCsv() {
  const header = '姓名,部门,税前年薪,年终奖,全年五险一金,专项附加扣除';
  const lines = HR_BATCH_DEMO_ROSTER.map((r) =>
    [r.name, r.department, r.annualSalary, r.annualBonus, r.annualSocialFund, r.annualSpecialDeduction].join(',')
  );
  return [header, ...lines].join('\n');
}

function parseCnyNumber(raw, fallback = 0) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? Math.max(0, raw) : fallback;
  const cleaned = String(raw ?? '')
    .trim()
    .replace(/[¥￥,\s]/g, '')
    .replace(/元$/g, '');
  if (!cleaned) return fallback;
  if (/万$/u.test(cleaned)) {
    const n = Number(cleaned.slice(0, -1));
    return Number.isFinite(n) ? Math.max(0, round2(n * 10000)) : fallback;
  }
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.max(0, round2(n)) : fallback;
}

function splitDelimitedLine(line) {
  if (line.includes('\t')) {
    return line.split('\t').map((c) => c.trim().replace(/^"(.*)"$/, '$1'));
  }
  const normalized = line.replace(/，/g, ',');
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (ch === '"') {
      if (inQuotes && normalized[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function isHeaderRow(cells) {
  const joined = cells.join(' ').toLowerCase();
  return /姓名|员工|name|年薪|工资|年终奖|salary|bonus/.test(joined) && !/\d{4,}/.test(joined);
}

/**
 * Parse pasted CSV or Excel/WPS TSV roster text into structured employee rows.
 * Supported column layouts:
 *   - 6 cols: 姓名, 部门, 税前年薪, 年终奖, 全年五险一金, 专项附加扣除
 *   - 5 cols: 姓名, 税前年薪, 年终奖, 全年五险一金, 专项附加扣除
 *   - 4 cols: 姓名, 税前年薪, 年终奖, 全年五险一金
 *   - 3 cols: 姓名, 税前年薪, 年终奖
 */
export function parseBatchRosterText(rawText) {
  const lines = String(rawText ?? '').split(/\r?\n/);
  const rows = [];
  const skippedLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#')) continue;

    const cells = splitDelimitedLine(line);
    if (rows.length === 0 && isHeaderRow(cells)) continue;

    if (cells.length < 3) {
      skippedLines.push({ lineNumber: i + 1, raw: line, reason: '至少需要 3 列（姓名, 税前年薪, 年终奖）' });
      continue;
    }

    let name = cells[0] || `员工${rows.length + 1}`;
    let department = '—';
    let annualSalary = 0;
    let annualBonus = 0;
    let annualSocialFund = 0;
    let annualSpecialDeduction = 0;

    // Detect whether col[1] is a text department or numeric salary
    const col1NumericCheck = cells[1].replace(/[¥￥,\s元万]/g, '');
    const col1IsNumber = col1NumericCheck !== '' && Number.isFinite(Number(col1NumericCheck));

    if (!col1IsNumber && cells.length >= 4) {
      department = cells[1] || '—';
      annualSalary = parseCnyNumber(cells[2], NaN);
      annualBonus = parseCnyNumber(cells[3], NaN);
      annualSocialFund = cells.length >= 5 ? parseCnyNumber(cells[4], 0) : 0;
      annualSpecialDeduction = cells.length >= 6 ? parseCnyNumber(cells[5], 0) : 0;
    } else {
      annualSalary = parseCnyNumber(cells[1], NaN);
      annualBonus = parseCnyNumber(cells[2], NaN);
      annualSocialFund = cells.length >= 4 ? parseCnyNumber(cells[3], 0) : 0;
      annualSpecialDeduction = cells.length >= 5 ? parseCnyNumber(cells[4], 0) : 0;
    }

    if (!Number.isFinite(annualSalary) || !Number.isFinite(annualBonus)) {
      skippedLines.push({ lineNumber: i + 1, raw: line, reason: '年薪或年终奖金额格式无法识别' });
      continue;
    }

    rows.push({
      name,
      department,
      annualSalary,
      annualBonus,
      annualSocialFund,
      annualSpecialDeduction,
    });
  }

  return { rows, skippedLines };
}

/**
 * Batch-analyze an HR roster (CSV/TSV string or array of employee objects) against all 6
 * statutory China annual bonus tax cliffs and compute exact optimal bonus/salary splits.
 */
export function analyzeBatchBonusRoster(rowsOrText) {
  let rows = [];
  let skippedLines = [];

  if (typeof rowsOrText === 'string') {
    const parsed = parseBatchRosterText(rowsOrText);
    rows = parsed.rows;
    skippedLines = parsed.skippedLines;
  } else if (Array.isArray(rowsOrText)) {
    rows = rowsOrText.map((r, idx) => ({
      name: String(r?.name ?? `员工${idx + 1}`).trim() || `员工${idx + 1}`,
      department: String(r?.department ?? '—').trim() || '—',
      annualSalary: parseCnyNumber(r?.annualSalary, 0),
      annualBonus: parseCnyNumber(r?.annualBonus, 0),
      annualSocialFund: parseCnyNumber(r?.annualSocialFund, 0),
      annualSpecialDeduction: parseCnyNumber(r?.annualSpecialDeduction, 0),
    }));
  }

  const cliffBreakdown = BONUS_BLIND_ZONES.map((z) => ({
    id: z.id,
    safeCap: z.safeCap,
    from: z.from,
    to: z.to,
    count: 0,
  }));

  let cliffTrapCount = 0;
  let splitRecommendedCount = 0;
  let mergedRecommendedCount = 0;
  let totalBonusGross = 0;
  let totalTaxIfAllSeparate = 0;
  let totalTaxIfAllMerged = 0;
  let totalTaxOptimal = 0;
  let totalSavedVsSeparate = 0;
  let totalSavedVsWorst = 0;

  const employees = rows.map((row, idx) => {
    const analysis = analyzeBonusTax({
      annualSalary: row.annualSalary,
      annualBonus: row.annualBonus,
      annualSocialFund: row.annualSocialFund,
      annualSpecialDeduction: row.annualSpecialDeduction,
    });

    const opt = analysis.planOptimalSplit;
    const rec = analysis.recommendation;
    const z = analysis.blindZone;

    if (z) {
      cliffTrapCount += 1;
      const bucket = cliffBreakdown.find((c) => c.id === z.id);
      if (bucket) bucket.count += 1;
    }
    if (rec.plan === 'split') splitRecommendedCount += 1;
    if (rec.plan === 'merged') mergedRecommendedCount += 1;

    totalBonusGross = round2(totalBonusGross + row.annualBonus);
    totalTaxIfAllSeparate = round2(totalTaxIfAllSeparate + analysis.planSeparate.totalTax);
    totalTaxIfAllMerged = round2(totalTaxIfAllMerged + analysis.planMerged.totalTax);
    totalTaxOptimal = round2(totalTaxOptimal + rec.bestTax);
    totalSavedVsSeparate = round2(totalSavedVsSeparate + rec.savedVsSeparate);
    totalSavedVsWorst = round2(totalSavedVsWorst + rec.savedVsWorst);

    let actionAdvice = '保持全部单独计税即可';
    if (rec.plan === 'split') {
      actionAdvice = `拆分：¥${opt.standalonePart.toLocaleString('zh-CN')} 单独计税 + ¥${opt.mergedPart.toLocaleString('zh-CN')} 并入当月工资`;
    } else if (rec.plan === 'merged') {
      actionAdvice = '全部并入综合所得计税（利用免税额或低税率档）';
    }

    return {
      index: idx + 1,
      name: row.name,
      department: row.department,
      annualSalary: row.annualSalary,
      annualBonus: row.annualBonus,
      annualSocialFund: row.annualSocialFund,
      annualSpecialDeduction: row.annualSpecialDeduction,
      cliffId: z ? z.id : null,
      cliffLabel: z ? `第${z.id}档盲区` : '安全',
      blindZone: z,
      planSeparateTax: analysis.planSeparate.totalTax,
      planMergedTax: analysis.planMerged.totalTax,
      optimalTax: rec.bestTax,
      recommendedPlan: rec.plan,
      standalonePart: opt.standalonePart,
      mergedPart: opt.mergedPart,
      savedVsSeparate: rec.savedVsSeparate,
      savedVsMerged: rec.savedVsMerged,
      savedVsWorst: rec.savedVsWorst,
      netDropIfUnfixed: z ? z.netDropVsSafeCap : 0,
      actionAdvice,
    };
  });

  return {
    employees,
    skippedLines,
    summary: {
      totalEmployees: employees.length,
      cliffTrapCount,
      splitRecommendedCount,
      mergedRecommendedCount,
      totalBonusGross,
      totalTaxIfAllSeparate,
      totalTaxIfAllMerged,
      totalTaxOptimal,
      totalSavedVsSeparate,
      totalSavedVsWorst,
      cliffBreakdown,
    },
  };
}

function escapeCsvCell(val, protectFormula = false) {
  let str = String(val ?? '');
  if (protectFormula && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Export batch HR bonus optimization report as UTF-8 BOM CSV (opens in Excel/WPS without garbled Chinese).
 */
export function exportBatchBonusCsv(batchResult) {
  const planText = {
    separate: '全部单独计税',
    merged: '全部并入综合所得',
    split: '最优拆分(单+并)',
  };
  const header = [
    '序号',
    '姓名',
    '部门',
    '税前年薪(元)',
    '年终奖总额(元)',
    '全年五险一金(元)',
    '专项附加扣除(元)',
    '盲区状态',
    '推荐方案',
    '单独计税额(元)',
    '并入工资额(元)',
    '全部单独个税(元)',
    '优化后个税(元)',
    '较单独立省(元)',
    'HR执行建议',
  ];

  const lines = [header.map((c) => escapeCsvCell(c, false)).join(',')];
  for (const emp of batchResult.employees || []) {
    lines.push(
      [
        emp.index,
        escapeCsvCell(emp.name, true),
        escapeCsvCell(emp.department, true),
        emp.annualSalary.toFixed(2),
        emp.annualBonus.toFixed(2),
        emp.annualSocialFund.toFixed(2),
        emp.annualSpecialDeduction.toFixed(2),
        escapeCsvCell(emp.cliffLabel, false),
        escapeCsvCell(planText[emp.recommendedPlan] || emp.recommendedPlan, false),
        emp.standalonePart.toFixed(2),
        emp.mergedPart.toFixed(2),
        emp.planSeparateTax.toFixed(2),
        emp.optimalTax.toFixed(2),
        emp.savedVsSeparate.toFixed(2),
        escapeCsvCell(emp.actionAdvice, true),
      ].join(',')
    );
  }
  return `\uFEFF${lines.join('\r\n')}`;
}

/**
 * Demo multi-store Q4 e-commerce platform reporting dataset under
 * 《互联网平台企业涉税信息报送规定》 (same legal entity operating across 4 platforms).
 */
export const Q4_ECOM_DEMO_STORES = Object.freeze([
  Object.freeze({
    platform: '抖音小店',
    storeName: '主营服饰旗舰店',
    grossSales: 268000,
    refundAmount: 102000,
    invoicedAmount: 68000,
    declaredAmount: 120000,
    subsidyAdjustment: 0,
  }),
  Object.freeze({
    platform: '拼多多',
    storeName: '百货专卖店',
    grossSales: 145000,
    refundAmount: 21000,
    invoicedAmount: 35000,
    declaredAmount: 124000,
    subsidyAdjustment: 0,
  }),
  Object.freeze({
    platform: '天猫/淘宝',
    storeName: '品牌企业店',
    grossSales: 112000,
    refundAmount: 18500,
    invoicedAmount: 72000,
    declaredAmount: 93500,
    subsidyAdjustment: 0,
  }),
  Object.freeze({
    platform: '小红书',
    storeName: '买手自营店',
    grossSales: 48000,
    refundAmount: 6500,
    invoicedAmount: 12000,
    declaredAmount: 31000,
    subsidyAdjustment: 0,
  }),
]);

/**
 * Offline Q4 E-Commerce Platform Tax Reconciliation Checker
 * Reconciles platform-reported quarterly Gross Sales - Refunds = Platform Net Revenue
 * against Invoiced Amount and Declared Tax Revenue across multiple stores under one entity.
 */
export function analyzeQ4EcomTaxReconciliation({
  stores = [],
  taxpayerType = 'small_scale',
  prior3QuartersRevenue = 920000,
  vatRatePct = null,
} = {}) {
  const isSmallScale = taxpayerType !== 'general';
  const effectiveVatRatePct =
    vatRatePct != null && Number.isFinite(Number(vatRatePct))
      ? Math.max(0, Number(vatRatePct))
      : isSmallScale
        ? 1
        : 13;
  const prior3Q = parseCnyNumber(prior3QuartersRevenue, 0);

  let totalGross = 0;
  let totalRefund = 0;
  let totalPlatformNet = 0;
  let totalInvoiced = 0;
  let totalDeclared = 0;
  let totalSubsidyAdj = 0;
  let totalUninvoiced = 0;
  let totalOverInvoiced = 0;
  let highRiskStoreCount = 0;
  let mediumRiskStoreCount = 0;

  const storeResults = (stores || []).map((s, idx) => {
    const grossSales = parseCnyNumber(s?.grossSales, 0);
    const refundAmount = Math.min(grossSales, parseCnyNumber(s?.refundAmount, 0));
    const platformNet = round2(Math.max(0, grossSales - refundAmount));
    const invoicedAmount = parseCnyNumber(s?.invoicedAmount, 0);
    const declaredAmount = parseCnyNumber(s?.declaredAmount, 0);
    const subsidyAdjustment = parseCnyNumber(s?.subsidyAdjustment, 0);

    const adjustedPlatformNet = round2(Math.max(0, platformNet - subsidyAdjustment));
    const uninvoicedRevenue = round2(Math.max(0, adjustedPlatformNet - invoicedAmount));
    const overInvoicedAmount = round2(Math.max(0, invoicedAmount - adjustedPlatformNet));
    const declaredDiscrepancy = round2(adjustedPlatformNet - declaredAmount); // >0 means under-declared
    const discrepancyPct = adjustedPlatformNet > 0 ? round2((Math.abs(declaredDiscrepancy) / adjustedPlatformNet) * 100) : 0;
    const refundRatePct = grossSales > 0 ? round2((refundAmount / grossSales) * 100) : 0;

    let riskLevel = 'low';
    let riskLabel = '基本一致';
    let diagnosis = '平台净收与拟申报收入基本吻合，保留后台季度结算单备查即可。';

    if (declaredDiscrepancy > 1000 && discrepancyPct >= 5) {
      riskLevel = 'high';
      riskLabel = '少报高危预警';
      diagnosis = `拟申报收入低于平台报送净收 ¥${declaredDiscrepancy.toLocaleString('zh-CN')}（差异 ${discrepancyPct.toFixed(1)}%），极易触发税务比对预警，请核实未开票收入补报或留存跨期/刷单/平台补贴证明。`;
      highRiskStoreCount += 1;
    } else if (overInvoicedAmount > 1000 && adjustedPlatformNet > 0 && overInvoicedAmount / adjustedPlatformNet >= 0.1) {
      riskLevel = 'high';
      riskLabel = '超开/跨期预警';
      diagnosis = `已开票金额超出平台报送净收 ¥${overInvoicedAmount.toLocaleString('zh-CN')}，请核查是否存在退货未红冲发票或线下私域开票混入。`;
      highRiskStoreCount += 1;
    } else if (Math.abs(declaredDiscrepancy) > 100 && discrepancyPct >= 1) {
      riskLevel = 'medium';
      riskLabel = '存在小额差异';
      diagnosis =
        declaredDiscrepancy > 0
          ? `存在 ¥${declaredDiscrepancy.toLocaleString('zh-CN')} 未覆盖差额（${discrepancyPct.toFixed(1)}%），建议核对 Q4 跨月未确认收货订单或补足未开票申报。`
          : `拟申报收入高于平台净收 ¥${Math.abs(declaredDiscrepancy).toLocaleString('zh-CN')}，请核实是否含线下/其他渠道收入。`;
      mediumRiskStoreCount += 1;
    } else if (uninvoicedRevenue > 0) {
      riskLevel = 'medium';
      riskLabel = '需填未开票栏';
      diagnosis = `总申报额已对齐，但含 ¥${uninvoicedRevenue.toLocaleString('zh-CN')} 未开票收入，申报增值税时务必填入「未开具发票销售额」栏位。`;
      mediumRiskStoreCount += 1;
    }

    totalGross = round2(totalGross + grossSales);
    totalRefund = round2(totalRefund + refundAmount);
    totalPlatformNet = round2(totalPlatformNet + platformNet);
    totalInvoiced = round2(totalInvoiced + invoicedAmount);
    totalDeclared = round2(totalDeclared + declaredAmount);
    totalSubsidyAdj = round2(totalSubsidyAdj + subsidyAdjustment);
    totalUninvoiced = round2(totalUninvoiced + uninvoicedRevenue);
    totalOverInvoiced = round2(totalOverInvoiced + overInvoicedAmount);

    return {
      index: idx + 1,
      platform: String(s?.platform ?? '其他平台').trim() || '其他平台',
      storeName: String(s?.storeName ?? `店铺${idx + 1}`).trim() || `店铺${idx + 1}`,
      grossSales,
      refundAmount,
      refundRatePct,
      platformNet,
      subsidyAdjustment,
      adjustedPlatformNet,
      invoicedAmount,
      declaredAmount,
      uninvoicedRevenue,
      overInvoicedAmount,
      declaredDiscrepancy,
      discrepancyPct,
      riskLevel,
      riskLabel,
      diagnosis,
    };
  });

  const totalAdjustedPlatformNet = round2(Math.max(0, totalPlatformNet - totalSubsidyAdj));
  const totalDeclaredDiscrepancy = round2(totalAdjustedPlatformNet - totalDeclared);
  const totalDiscrepancyPct =
    totalAdjustedPlatformNet > 0 ? round2((Math.abs(totalDeclaredDiscrepancy) / totalAdjustedPlatformNet) * 100) : 0;

  // Tax-exclusive quarterly sales calculation
  const vatDivisor = 1 + effectiveVatRatePct / 100;
  const q4ExclTaxPlatformNet = round2(totalAdjustedPlatformNet / vatDivisor);
  const exceedsSmallScale30w = isSmallScale && q4ExclTaxPlatformNet > SMALL_SCALE_QUARTERLY_VAT_FREE_LIMIT;
  const estimatedQ4Vat = isSmallScale
    ? exceedsSmallScale30w
      ? round2(q4ExclTaxPlatformNet * (effectiveVatRatePct / 100))
      : 0
    : round2(q4ExclTaxPlatformNet * (effectiveVatRatePct / 100));

  const rolling12mInclTax = round2(prior3Q + totalAdjustedPlatformNet);
  const rolling12mExclTax = round2(rolling12mInclTax / vatDivisor);
  const exceedsGeneral500w = isSmallScale && rolling12mExclTax > GENERAL_TAXPAYER_ROLLING_12M_LIMIT;
  const approachingGeneral500w =
    isSmallScale && !exceedsGeneral500w && rolling12mExclTax >= GENERAL_TAXPAYER_ROLLING_12M_LIMIT * 0.85;

  const thresholdAlerts = [];
  if (exceedsSmallScale30w) {
    thresholdAlerts.push({
      level: 'warn',
      code: 'SMALL_SCALE_OVER_30W',
      message: `多店合并 Q4 不含税净收约 ¥${q4ExclTaxPlatformNet.toLocaleString('zh-CN')}，已超小规模季度 ¥300,000 免征线，全额预计需缴增值税约 ¥${estimatedQ4Vat.toLocaleString('zh-CN')}（按 ${effectiveVatRatePct}% 计）。`,
    });
  } else if (isSmallScale) {
    thresholdAlerts.push({
      level: 'ok',
      code: 'SMALL_SCALE_UNDER_30W',
      message: `多店合并 Q4 不含税净收约 ¥${q4ExclTaxPlatformNet.toLocaleString('zh-CN')}，仍在小规模季度 ¥300,000 免税线内（距红线余量 ¥${round2(SMALL_SCALE_QUARTERLY_VAT_FREE_LIMIT - q4ExclTaxPlatformNet).toLocaleString('zh-CN')}）。`,
    });
  }

  if (exceedsGeneral500w) {
    thresholdAlerts.push({
      level: 'danger',
      code: 'OVER_500W_GENERAL_TAXPAYER',
      message: `连续 12 个月累计不含税销售额约 ¥${rolling12mExclTax.toLocaleString('zh-CN')}，已突破 ¥5,000,000 一般纳税人强制转登记线，请立即筹备进项专票与一般纳税人核算！`,
    });
  } else if (approachingGeneral500w) {
    thresholdAlerts.push({
      level: 'warn',
      code: 'NEAR_500W_GENERAL_TAXPAYER',
      message: `连续 12 个月累计不含税销售额已达 ¥${rolling12mExclTax.toLocaleString('zh-CN')}（超 85% 警戒线），距 ¥5,000,000 强制升一般纳税人仅余 ¥${round2(GENERAL_TAXPAYER_ROLLING_12M_LIMIT - rolling12mExclTax).toLocaleString('zh-CN')}。`,
    });
  }

  const overallRisk =
    highRiskStoreCount > 0 || exceedsGeneral500w || (totalDeclaredDiscrepancy > 1000 && totalDiscrepancyPct >= 5)
      ? 'high'
      : mediumRiskStoreCount > 0 || exceedsSmallScale30w || approachingGeneral500w
        ? 'medium'
        : 'low';

  return {
    taxpayerType: isSmallScale ? 'small_scale' : 'general',
    effectiveVatRatePct,
    prior3QuartersRevenue: prior3Q,
    stores: storeResults,
    summary: {
      storeCount: storeResults.length,
      totalGross,
      totalRefund,
      overallRefundRatePct: totalGross > 0 ? round2((totalRefund / totalGross) * 100) : 0,
      totalPlatformNet,
      totalSubsidyAdj,
      totalAdjustedPlatformNet,
      totalInvoiced,
      totalDeclared,
      totalUninvoiced,
      totalOverInvoiced,
      totalDeclaredDiscrepancy,
      totalDiscrepancyPct,
      q4ExclTaxPlatformNet,
      estimatedQ4Vat,
      rolling12mInclTax,
      rolling12mExclTax,
      exceedsSmallScale30w,
      exceedsGeneral500w,
      approachingGeneral500w,
      highRiskStoreCount,
      mediumRiskStoreCount,
      overallRisk,
    },
    thresholdAlerts,
  };
}

/**
 * Export Q4 E-Commerce Platform Tax Reconciliation report as UTF-8 BOM CSV.
 */
export function exportQ4EcomTaxCsv(reconResult) {
  const header = [
    '序号',
    '电商平台',
    '店铺名称',
    '平台报送收入总额(元)',
    '平台退款金额(元)',
    '退款率(%)',
    '平台报送净收(元)',
    '补贴/跨期核减(元)',
    '已开票含税额(元)',
    '待补未开票收入(元)',
    '拟申报含税额(元)',
    '净收vs申报差额(元)',
    '差异率(%)',
    '风险判定',
    '自查建议',
  ];

  const lines = [header.map((c) => escapeCsvCell(c, false)).join(',')];
  for (const s of reconResult.stores || []) {
    lines.push(
      [
        s.index,
        escapeCsvCell(s.platform, true),
        escapeCsvCell(s.storeName, true),
        s.grossSales.toFixed(2),
        s.refundAmount.toFixed(2),
        s.refundRatePct.toFixed(1),
        s.platformNet.toFixed(2),
        s.subsidyAdjustment.toFixed(2),
        s.invoicedAmount.toFixed(2),
        s.uninvoicedRevenue.toFixed(2),
        s.declaredAmount.toFixed(2),
        s.declaredDiscrepancy.toFixed(2),
        s.discrepancyPct.toFixed(1),
        escapeCsvCell(s.riskLabel, false),
        escapeCsvCell(s.diagnosis, true),
      ].join(',')
    );
  }
  return `\uFEFF${lines.join('\r\n')}`;
}
