/**
 * cn-2027-finance-career-toolkit — Synced Browser ES Module Bundle for GitHub Pages (/docs root)
 * AUTO-SYNCED 1:1 from src/bonus-engine.mjs + src/roas-engine.mjs + src/offer-engine.mjs + src/batch-yearend-engine.mjs.
 * Verified by deterministic source-parity and runtime-parity unit tests in test/cn2027.test.mjs.
 * Zero external dependencies. Works natively in modern browsers and Node.js >= 20.
 */
// ==================== 1. BONUS ENGINE (src/bonus-engine.mjs) ====================
/**
 * China 2027 Individual Income Tax (IIT) & Annual Bonus Cliff Optimizer Engine
 * Pure zero-dependency ES Module — works identically in Node.js >=20 and modern browsers.
 *
 * Statutory basis:
 *   - Individual Income Tax Law of the PRC (7-tier progressive comprehensive income brackets)
 *   - MOF / STA Announcement No. 30 (2023): preferential one-time annual bonus separate
 *     taxation extended through December 31, 2027.
 */

export const ANNUAL_BASIC_DEDUCTION = 60000;

export const ANNUAL_TAX_BRACKETS = Object.freeze([
  Object.freeze({ tier: 1, limit: 36000, rate: 0.03, quick: 0 }),
  Object.freeze({ tier: 2, limit: 144000, rate: 0.10, quick: 2520 }),
  Object.freeze({ tier: 3, limit: 300000, rate: 0.20, quick: 16920 }),
  Object.freeze({ tier: 4, limit: 420000, rate: 0.25, quick: 31920 }),
  Object.freeze({ tier: 5, limit: 660000, rate: 0.30, quick: 52920 }),
  Object.freeze({ tier: 6, limit: 960000, rate: 0.35, quick: 85920 }),
  Object.freeze({ tier: 7, limit: Infinity, rate: 0.45, quick: 181920 }),
]);

export const BONUS_MONTHLY_BRACKETS = Object.freeze([
  Object.freeze({ tier: 1, limit: 3000, rate: 0.03, quick: 0 }),
  Object.freeze({ tier: 2, limit: 12000, rate: 0.10, quick: 210 }),
  Object.freeze({ tier: 3, limit: 25000, rate: 0.20, quick: 1410 }),
  Object.freeze({ tier: 4, limit: 35000, rate: 0.25, quick: 2660 }),
  Object.freeze({ tier: 5, limit: 55000, rate: 0.30, quick: 4410 }),
  Object.freeze({ tier: 6, limit: 80000, rate: 0.35, quick: 7160 }),
  Object.freeze({ tier: 7, limit: Infinity, rate: 0.45, quick: 15160 }),
]);

export const BONUS_SAFE_CAPS = Object.freeze([0, 36000, 144000, 300000, 420000, 660000, 960000]);

/**
 * All 6 official China one-time annual bonus separate-taxation cliff ("blind") zones.
 * Inside [from, to], receiving MORE pre-tax bonus yields STRICTLY LESS after-tax cash
 * than receiving exactly safeCap under standalone bonus taxation.
 */
export const BONUS_BLIND_ZONES = Object.freeze([
  Object.freeze({
    id: 1,
    from: 36000.01,
    to: 38566.67,
    safeCap: 36000,
    fromRate: 0.03,
    toRate: 0.10,
    maxDrop: 2310,
    note: '3.6万临界点：发 36,001 元比发 36,000 元税后反而少到手约 2,309.10 元',
  }),
  Object.freeze({
    id: 2,
    from: 144000.01,
    to: 160500.00,
    safeCap: 144000,
    fromRate: 0.10,
    toRate: 0.20,
    maxDrop: 13200,
    note: '14.4万临界点：发 144,001 元比发 144,000 元税后反而少到手约 13,199.20 元',
  }),
  Object.freeze({
    id: 3,
    from: 300000.01,
    to: 318333.33,
    safeCap: 300000,
    fromRate: 0.20,
    toRate: 0.25,
    maxDrop: 13750,
    note: '30万临界点：发 300,001 元比发 300,000 元税后反而少到手约 13,749.25 元',
  }),
  Object.freeze({
    id: 4,
    from: 420000.01,
    to: 447500.00,
    safeCap: 420000,
    fromRate: 0.25,
    toRate: 0.30,
    maxDrop: 19250,
    note: '42万临界点：发 420,001 元比发 420,000 元税后反而少到手约 19,249.30 元',
  }),
  Object.freeze({
    id: 5,
    from: 660000.01,
    to: 706538.46,
    safeCap: 660000,
    fromRate: 0.30,
    toRate: 0.35,
    maxDrop: 30250,
    note: '66万临界点：发 660,001 元比发 660,000 元税后反而少到手约 30,249.35 元',
  }),
  Object.freeze({
    id: 6,
    from: 960000.01,
    to: 1120000.00,
    safeCap: 960000,
    fromRate: 0.35,
    toRate: 0.45,
    maxDrop: 88000,
    note: '96万临界点：发 960,001 元比发 960,000 元税后反而少到手约 87,999.45 元',
  }),
]);

export function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

/**
 * Calculate annual comprehensive personal income tax (综合所得年度个税).
 */
export function calcComprehensiveTax(taxableIncome) {
  const t = Math.max(0, Number(taxableIncome) || 0);
  if (t <= 0) {
    return { taxableIncome: 0, tax: 0, marginalRate: 0, quickDeduction: 0, tier: 0 };
  }
  for (const b of ANNUAL_TAX_BRACKETS) {
    if (t <= b.limit) {
      return {
        taxableIncome: round2(t),
        tax: round2(Math.max(0, t * b.rate - b.quick)),
        marginalRate: b.rate,
        quickDeduction: b.quick,
        tier: b.tier,
      };
    }
  }
  const last = ANNUAL_TAX_BRACKETS[ANNUAL_TAX_BRACKETS.length - 1];
  return {
    taxableIncome: round2(t),
    tax: round2(Math.max(0, t * last.rate - last.quick)),
    marginalRate: last.rate,
    quickDeduction: last.quick,
    tier: last.tier,
  };
}

/**
 * Detect whether a standalone annual bonus falls inside one of the 6 tax-cliff blind zones.
 */
export function detectBonusBlindZone(bonusAmount) {
  const b = Math.max(0, Number(bonusAmount) || 0);
  if (b <= 0) return null;
  const zone = BONUS_BLIND_ZONES.find((z) => b >= z.from && b <= z.to);
  if (!zone) return null;

  const capTax = calcBonusTaxRaw(zone.safeCap).tax;
  const capNet = round2(zone.safeCap - capTax);
  const curTax = calcBonusTaxRaw(b).tax;
  const curNet = round2(b - curTax);
  const netDropVsSafeCap = round2(capNet - curNet);
  const excessOverSafeCap = round2(b - zone.safeCap);

  return {
    ...zone,
    bonusAmount: round2(b),
    safeCapNet: capNet,
    currentNet: curNet,
    excessOverSafeCap,
    netDropVsSafeCap,
  };
}

function calcBonusTaxRaw(bonusAmount) {
  const b = Math.max(0, Number(bonusAmount) || 0);
  if (b <= 0) {
    return { tax: 0, rate: 0, quickDeduction: 0, tier: 0 };
  }
  const monthlyAvg = b / 12;
  let bracket = BONUS_MONTHLY_BRACKETS[BONUS_MONTHLY_BRACKETS.length - 1];
  for (const item of BONUS_MONTHLY_BRACKETS) {
    if (monthlyAvg <= item.limit) {
      bracket = item;
      break;
    }
  }
  return {
    tax: round2(Math.max(0, b * bracket.rate - bracket.quick)),
    rate: bracket.rate,
    quickDeduction: bracket.quick,
    tier: bracket.tier,
  };
}

/**
 * Calculate standalone one-time annual bonus tax (全年一次性奖金单独计税).
 */
export function calcBonusSeparateTax(bonusAmount) {
  const b = Math.max(0, Number(bonusAmount) || 0);
  const raw = calcBonusTaxRaw(b);
  const inTrapZone = detectBonusBlindZone(b);
  return {
    bonusAmount: round2(b),
    tax: raw.tax,
    netBonus: round2(b - raw.tax),
    rate: raw.rate,
    quickDeduction: raw.quickDeduction,
    tier: raw.tier,
    inTrapZone,
  };
}

/**
 * Exact global optimum split of annualBonus = standalonePart + mergedPart.
 *
 * Because totalTax(s) = calcComprehensiveTax(max(0, baseTaxable + bon - s)) + calcBonusSeparateTax(s)
 * is piecewise linear on s in [0, bon], its global minimum MUST occur at one of the finite
 * boundary / kink points:
 *   1. Endpoints: s = 0 (all merged), s = bon (all standalone)
 *   2. Bonus bracket safe caps: s in {36k, 144k, 300k, 420k, 660k, 960k}
 *   3. Comprehensive bracket fills (including B = 0 to absorb unused 60k + social + deductions)
 */
export function findOptimalBonusSplit({
  annualSalary = 0,
  annualBonus = 0,
  annualSocialFund = 0,
  annualSpecialDeduction = 0,
} = {}) {
  const sal = Math.max(0, Number(annualSalary) || 0);
  const bon = Math.max(0, Number(annualBonus) || 0);
  const soc = Math.max(0, Number(annualSocialFund) || 0);
  const ded = Math.max(0, Number(annualSpecialDeduction) || 0);

  const baseTaxable = sal - ANNUAL_BASIC_DEDUCTION - soc - ded;
  const candidates = new Set([0, round2(bon)]);

  for (const cap of BONUS_SAFE_CAPS) {
    if (cap > 0 && cap < bon) candidates.add(cap);
  }

  const comprehensiveKinks = [0, 36000, 144000, 300000, 420000, 660000, 960000];
  for (const boundary of comprehensiveKinks) {
    const mergeFill = boundary - baseTaxable;
    if (mergeFill > 0 && mergeFill < bon) {
      candidates.add(round2(bon - mergeFill));
    }
  }

  let best = null;
  for (const standalonePart of candidates) {
    const mergedPart = round2(bon - standalonePart);
    const compTaxable = Math.max(0, round2(baseTaxable + mergedPart));
    const salRes = calcComprehensiveTax(compTaxable);
    const bonRes = calcBonusTaxRaw(standalonePart);
    const totalTax = round2(salRes.tax + bonRes.tax);

    // Deterministic tie-breaker: prefer simpler unsplit plan (all standalone or all merged) on equal tax
    const isUnsplit = standalonePart === 0 || standalonePart === round2(bon);
    const bestIsUnsplit = best ? best.standalonePart === 0 || best.standalonePart === round2(bon) : false;

    if (
      !best ||
      totalTax < best.totalTax - 1e-9 ||
      (Math.abs(totalTax - best.totalTax) <= 1e-9 && isUnsplit && !bestIsUnsplit)
    ) {
      best = {
        standalonePart: round2(standalonePart),
        mergedPart,
        comprehensiveTaxable: compTaxable,
        salaryTax: salRes.tax,
        salaryMarginalRate: salRes.marginalRate,
        bonusTax: bonRes.tax,
        bonusRate: bonRes.rate,
        totalTax,
      };
    }
  }

  return best;
}

/**
 * Full 2027 Annual Bonus Tax Analysis comparing:
 *   - Plan A: 100% Standalone Bonus Taxation (单独计税)
 *   - Plan B: 100% Merged into Comprehensive Income (并入综合所得)
 *   - Plan C: Mathematically Exact Optimal Split (单独 + 并入最优拆分)
 */
export function analyzeBonusTax({
  annualSalary = 180000,
  annualBonus = 37000,
  annualSocialFund = 28000,
  annualSpecialDeduction = 24000,
} = {}) {
  const sal = Math.max(0, Number(annualSalary) || 0);
  const bon = Math.max(0, Number(annualBonus) || 0);
  const soc = Math.max(0, Number(annualSocialFund) || 0);
  const ded = Math.max(0, Number(annualSpecialDeduction) || 0);
  const grossTotal = round2(sal + bon);

  // Plan A: All standalone
  const salTaxableA = Math.max(0, round2(sal - ANNUAL_BASIC_DEDUCTION - soc - ded));
  const salResA = calcComprehensiveTax(salTaxableA);
  const bonResA = calcBonusSeparateTax(bon);
  const totalTaxA = round2(salResA.tax + bonResA.tax);
  const netCashA = round2(grossTotal - soc - totalTaxA);

  // Plan B: All merged
  const mergedTaxableB = Math.max(0, round2(sal + bon - ANNUAL_BASIC_DEDUCTION - soc - ded));
  const mergedResB = calcComprehensiveTax(mergedTaxableB);
  const totalTaxB = mergedResB.tax;
  const netCashB = round2(grossTotal - soc - totalTaxB);

  // Plan C: Exact optimal split
  const split = findOptimalBonusSplit({
    annualSalary: sal,
    annualBonus: bon,
    annualSocialFund: soc,
    annualSpecialDeduction: ded,
  });
  const netCashC = round2(grossTotal - soc - split.totalTax);

  const minAB = Math.min(totalTaxA, totalTaxB);
  const maxAB = Math.max(totalTaxA, totalTaxB);
  const bestTax = Math.min(minAB, split.totalTax);

  let recommendedPlan = 'separate';
  if (split.totalTax < minAB - 1e-9) {
    recommendedPlan = 'split';
  } else if (totalTaxB < totalTaxA - 1e-9) {
    recommendedPlan = 'merged';
  } else {
    recommendedPlan = 'separate';
  }

  return {
    input: {
      annualSalary: round2(sal),
      annualBonus: round2(bon),
      annualSocialFund: round2(soc),
      annualSpecialDeduction: round2(ded),
      annualBasicDeduction: ANNUAL_BASIC_DEDUCTION,
      grossTotal,
    },
    planSeparate: {
      salaryTaxable: salTaxableA,
      salaryTax: salResA.tax,
      salaryMarginalRate: salResA.marginalRate,
      bonusTax: bonResA.tax,
      bonusRate: bonResA.rate,
      bonusNet: bonResA.netBonus,
      totalTax: totalTaxA,
      annualNetCash: netCashA,
    },
    planMerged: {
      mergedTaxable: mergedTaxableB,
      marginalRate: mergedResB.marginalRate,
      totalTax: totalTaxB,
      annualNetCash: netCashB,
    },
    planOptimalSplit: {
      ...split,
      annualNetCash: netCashC,
    },
    blindZone: bonResA.inTrapZone,
    recommendation: {
      plan: recommendedPlan,
      bestTax,
      bestAnnualNetCash: round2(grossTotal - soc - bestTax),
      savedVsSeparate: round2(totalTaxA - bestTax),
      savedVsMerged: round2(totalTaxB - bestTax),
      savedVsWorst: round2(maxAB - bestTax),
      splitExtraSaveOverAB: round2(minAB - split.totalTax),
    },
  };
}

// ==================== 2. ROAS ENGINE (src/roas-engine.mjs) ====================
/**
 * 2027 Multi-Platform E-Commerce True Breakeven ROAS & Return-Rate Cliff Engine
 * Pure zero-dependency ES Module — works identically in Node.js >=20 and modern browsers.
 *
 * Covers 5 major platforms (7 presets):
 *   Douyin (抖店), Pinduoduo (拼多多), Tmall/Taobao (天猫淘宝),
 *   TikTok Shop (MY / US / UK), and Amazon FBA (North America).
 */

export const PLATFORM_PRESETS = Object.freeze({
  douyin: {
    id: 'douyin',
    name: '抖音小店',
    shortName: '抖店',
    region: 'CN',
    currency: 'CNY',
    symbol: '¥',
    isCrossBorder: false,
    fxRate: 1,
    feeNote: '2026-2027 抖店类目技术服务费 2%–5%（服饰多为 5%），精选联盟达人佣金按有效结算 GMV 扣除；运费险按每笔发货单刚性扣费。',
    defaults: {
      skuName: '法式重工针织连衣裙（女装高退货示例）',
      platform: 'douyin',
      priceLocal: 199,
      fxRate: 1,
      cogsCny: 62,
      firstMileCny: 0,
      packagingCny: 2.5,
      shippingOutLocal: 4.5,
      shippingInsuranceCny: 3.2,
      returnHandlingLocal: 1.5,
      otherFixedCny: 1.0,
      cancelRatePct: 8,
      returnRatePct: 42,
      refundOnlyRatePct: 1,
      returnDamageRatePct: 8,
      platformFeePct: 5,
      affiliateFeePct: 10,
      paymentFeePct: 0,
      fxLossPct: 0,
      taxRatePct: 3,
      adMode: 'roas',
      currentRoas: 4.5,
      currentCpaLocal: 44.2,
      organicSharePct: 15,
      monthlyOrders: 3000,
    },
  },
  pdd: {
    id: 'pdd',
    name: '拼多多',
    shortName: '拼多多',
    region: 'CN',
    currency: 'CNY',
    symbol: '¥',
    isCrossBorder: false,
    fxRate: 1,
    feeNote: '2026-2027 拼多多基础技术服务费 0.6%（百亿补贴/先用后付另有活动扣点），需重点盯防「发货后仅退款」造成的货值全损。',
    defaults: {
      skuName: '65W氮化镓三口快充头（3C标品示例）',
      platform: 'pdd',
      priceLocal: 59.9,
      fxRate: 1,
      cogsCny: 21,
      firstMileCny: 0,
      packagingCny: 1.2,
      shippingOutLocal: 2.8,
      shippingInsuranceCny: 0.6,
      returnHandlingLocal: 1.0,
      otherFixedCny: 0.5,
      cancelRatePct: 4,
      returnRatePct: 6,
      refundOnlyRatePct: 3.5,
      returnDamageRatePct: 15,
      platformFeePct: 0.6,
      affiliateFeePct: 0,
      paymentFeePct: 0.4,
      fxLossPct: 0,
      taxRatePct: 1.5,
      adMode: 'roas',
      currentRoas: 3.2,
      currentCpaLocal: 18.7,
      organicSharePct: 20,
      monthlyOrders: 5000,
    },
  },
  tmall: {
    id: 'tmall',
    name: '天猫 / 淘宝',
    shortName: '天猫淘宝',
    region: 'CN',
    currency: 'CNY',
    symbol: '¥',
    isCrossBorder: false,
    fxRate: 1,
    feeNote: '2026-2027 淘宝与天猫均按确收订单收取 0.6% 基础软件服务费；天猫另收 2%–5% 类目佣金（淘宝C店可将平台佣金设为 0%）。',
    defaults: {
      skuName: '氨基酸净透洁面慕斯 150ml（美妆个护示例）',
      platform: 'tmall',
      priceLocal: 129,
      fxRate: 1,
      cogsCny: 32,
      firstMileCny: 0,
      packagingCny: 2.2,
      shippingOutLocal: 3.8,
      shippingInsuranceCny: 1.6,
      returnHandlingLocal: 1.2,
      otherFixedCny: 1.5,
      cancelRatePct: 5,
      returnRatePct: 14,
      refundOnlyRatePct: 1,
      returnDamageRatePct: 20,
      platformFeePct: 4.0,
      affiliateFeePct: 5,
      paymentFeePct: 0.6,
      fxLossPct: 0,
      taxRatePct: 3,
      adMode: 'roas',
      currentRoas: 3.4,
      currentCpaLocal: 37.9,
      organicSharePct: 25,
      monthlyOrders: 2400,
    },
  },
  tiktok_my: {
    id: 'tiktok_my',
    name: 'TikTok Shop 马来 (MY)',
    shortName: 'TikTok MY',
    region: 'MY',
    currency: 'MYR',
    symbol: 'RM',
    isCrossBorder: true,
    fxRate: 1.65,
    feeNote: '2026-2027 TikTok Shop 马来西亚站类目佣金约 5%–8% + 交易手续费 3.24%（含SST），低客单跨境退货折损率建议 60%–90%。',
    defaults: {
      skuName: '便携无线榨汁杯 380ml（TikTok 马来站）',
      platform: 'tiktok_my',
      priceLocal: 54.9,
      fxRate: 1.65,
      cogsCny: 19.5,
      firstMileCny: 7.5,
      packagingCny: 1.8,
      shippingOutLocal: 4.5,
      shippingInsuranceCny: 0,
      returnHandlingLocal: 2.0,
      otherFixedCny: 1.2,
      cancelRatePct: 5,
      returnRatePct: 8,
      refundOnlyRatePct: 1.5,
      returnDamageRatePct: 75,
      platformFeePct: 8.0,
      affiliateFeePct: 10,
      paymentFeePct: 3.24,
      fxLossPct: 1.5,
      taxRatePct: 1.0,
      adMode: 'roas',
      currentRoas: 3.8,
      currentCpaLocal: 14.4,
      organicSharePct: 20,
      monthlyOrders: 2800,
    },
  },
  tiktok_us: {
    id: 'tiktok_us',
    name: 'TikTok Shop 美区 (US)',
    shortName: 'TikTok US',
    region: 'US',
    currency: 'USD',
    symbol: '$',
    isCrossBorder: true,
    fxRate: 7.25,
    feeNote: '2026-2027 TikTok Shop 美国站标准佣金 6%，达人短视频/直播带货佣金普遍 10%–20%，尾程 FBT/USPS 约 $3.8–$5.5/单。',
    defaults: {
      skuName: '折叠补光LED化妆镜（TikTok 美区）',
      platform: 'tiktok_us',
      priceLocal: 29.99,
      fxRate: 7.25,
      cogsCny: 34,
      firstMileCny: 18,
      packagingCny: 3.5,
      shippingOutLocal: 4.6,
      shippingInsuranceCny: 0,
      returnHandlingLocal: 2.2,
      otherFixedCny: 2.0,
      cancelRatePct: 4,
      returnRatePct: 10,
      refundOnlyRatePct: 2,
      returnDamageRatePct: 45,
      platformFeePct: 6.0,
      affiliateFeePct: 15,
      paymentFeePct: 0,
      fxLossPct: 1.2,
      taxRatePct: 0,
      adMode: 'roas',
      currentRoas: 3.5,
      currentCpaLocal: 8.57,
      organicSharePct: 15,
      monthlyOrders: 1500,
    },
  },
  tiktok_uk: {
    id: 'tiktok_uk',
    name: 'TikTok Shop 英区 (UK)',
    shortName: 'TikTok UK',
    region: 'UK',
    currency: 'GBP',
    symbol: '£',
    isCrossBorder: true,
    fxRate: 9.15,
    feeNote: '2026-2027 TikTok Shop 英国站标准佣金 9%，售价含 20% VAT（相当于含税价 16.67% 税负），尾程约 £2.8–£3.8。',
    defaults: {
      skuName: '静电自洁宠物除毛滚筒（TikTok 英国站）',
      platform: 'tiktok_uk',
      priceLocal: 22.99,
      fxRate: 9.15,
      cogsCny: 24,
      firstMileCny: 16,
      packagingCny: 3.0,
      shippingOutLocal: 3.2,
      shippingInsuranceCny: 0,
      returnHandlingLocal: 1.8,
      otherFixedCny: 1.5,
      cancelRatePct: 4,
      returnRatePct: 11,
      refundOnlyRatePct: 1.5,
      returnDamageRatePct: 40,
      platformFeePct: 9.0,
      affiliateFeePct: 12,
      paymentFeePct: 0,
      fxLossPct: 1.2,
      taxRatePct: 16.67,
      adMode: 'roas',
      currentRoas: 4.2,
      currentCpaLocal: 5.47,
      organicSharePct: 15,
      monthlyOrders: 1200,
    },
  },
  amazon_fba: {
    id: 'amazon_fba',
    name: 'Amazon FBA (北美)',
    shortName: 'Amazon FBA',
    region: 'US',
    currency: 'USD',
    symbol: '$',
    isCrossBorder: true,
    fxRate: 7.25,
    feeNote: '2026-2027 亚马逊标准类目佣金 15%，FBA 尾程派送费按尺寸段计收（标准件约 $3.8–$5.5），退货含佣金留存及退货处理费。',
    defaults: {
      skuName: '便携不锈钢手摇咖啡磨豆机（Amazon US FBA）',
      platform: 'amazon_fba',
      priceLocal: 34.99,
      fxRate: 7.25,
      cogsCny: 42,
      firstMileCny: 22,
      packagingCny: 5.0,
      shippingOutLocal: 4.75,
      shippingInsuranceCny: 0,
      returnHandlingLocal: 2.5,
      otherFixedCny: 2.5,
      cancelRatePct: 2,
      returnRatePct: 9,
      refundOnlyRatePct: 1,
      returnDamageRatePct: 35,
      platformFeePct: 15.0,
      affiliateFeePct: 0,
      paymentFeePct: 0,
      fxLossPct: 1.0,
      taxRatePct: 0,
      adMode: 'roas',
      currentRoas: 3.6,
      currentCpaLocal: 9.72,
      organicSharePct: 30,
      monthlyOrders: 1800,
    },
  },
});

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Pure return-rate dilution multiplier: 1 / (1 - r).
 * Shows the baseline minimum inflation factor on gross paid GMV required per 1 settled order
 * before even accounting for sunk outbound shipping, insurance, and return damage.
 */
export function calcReturnDilutionMultiplier(totalRefundRate) {
  const r = clamp(num(totalRefundRate, 0), 0, 1);
  if (r >= 1) return Infinity;
  return 1 / (1 - r);
}

export function normalizeOrderInput(raw = {}) {
  const platformId = PLATFORM_PRESETS[raw.platform] ? raw.platform : 'douyin';
  const preset = PLATFORM_PRESETS[platformId];
  const d = preset.defaults;

  const fxRate = preset.isCrossBorder ? Math.max(0.01, num(raw.fxRate, d.fxRate)) : 1;
  const priceLocal = Math.max(0.01, num(raw.priceLocal, d.priceLocal));
  const cogsCny = Math.max(0, num(raw.cogsCny, d.cogsCny));
  const firstMileCny = preset.isCrossBorder ? Math.max(0, num(raw.firstMileCny, d.firstMileCny)) : 0;
  const packagingCny = Math.max(0, num(raw.packagingCny, d.packagingCny));
  const shippingOutLocal = Math.max(0, num(raw.shippingOutLocal, d.shippingOutLocal));
  const shippingInsuranceCny = Math.max(0, num(raw.shippingInsuranceCny, d.shippingInsuranceCny));
  const returnHandlingLocal = Math.max(0, num(raw.returnHandlingLocal, d.returnHandlingLocal));
  const otherFixedCny = Math.max(0, num(raw.otherFixedCny, d.otherFixedCny));

  const cancelRatePct = clamp(num(raw.cancelRatePct, d.cancelRatePct), 0, 95);
  const returnRatePct = clamp(num(raw.returnRatePct, d.returnRatePct), 0, 95);
  const refundOnlyRatePct = clamp(num(raw.refundOnlyRatePct, d.refundOnlyRatePct), 0, 95);
  const returnDamageRatePct = clamp(num(raw.returnDamageRatePct, d.returnDamageRatePct), 0, 100);

  const platformFeePct = clamp(num(raw.platformFeePct, d.platformFeePct), 0, 60);
  const affiliateFeePct = clamp(num(raw.affiliateFeePct, d.affiliateFeePct), 0, 60);
  const paymentFeePct = clamp(num(raw.paymentFeePct, d.paymentFeePct), 0, 30);
  const fxLossPct = preset.isCrossBorder ? clamp(num(raw.fxLossPct, d.fxLossPct), 0, 15) : 0;
  const taxRatePct = clamp(num(raw.taxRatePct, d.taxRatePct), 0, 40);

  const adMode = raw.adMode === 'cpa' ? 'cpa' : 'roas';
  const currentRoas = Math.max(0.1, num(raw.currentRoas, d.currentRoas));
  const currentCpaLocal = Math.max(0, num(raw.currentCpaLocal, d.currentCpaLocal));
  const organicSharePct = clamp(num(raw.organicSharePct, d.organicSharePct), 0, 95);
  const monthlyOrders = Math.max(0, Math.round(num(raw.monthlyOrders, d.monthlyOrders)));

  return {
    skuName: String(raw.skuName ?? d.skuName).trim() || d.skuName,
    platform: platformId,
    priceLocal,
    fxRate,
    cogsCny,
    firstMileCny,
    packagingCny,
    shippingOutLocal,
    shippingInsuranceCny,
    returnHandlingLocal,
    otherFixedCny,
    cancelRatePct,
    returnRatePct,
    refundOnlyRatePct,
    returnDamageRatePct,
    platformFeePct,
    affiliateFeePct,
    paymentFeePct,
    fxLossPct,
    taxRatePct,
    adMode,
    currentRoas,
    currentCpaLocal,
    organicSharePct,
    monthlyOrders,
  };
}

/**
 * Core Per-Paid-Order Profit & True Breakeven ROAS Calculator.
 *
 * Accounting identity per 1 Paid GMV Order:
 *   GrossPaidGMV       = priceLocal * fxRate
 *   shippedRate        = max(0, 1 - rCancel)
 *   effectiveRate      = max(0, 1 - min(1, rCancel + rReturn + rRefundOnly))
 *   returnMultiplier   = 1 / effectiveRate = 1 / (1 - rTotalRefund)
 *   EffectiveRev       = GrossPaidGMV * effectiveRate
 *   goodsCost          = (effectiveRate + rRefundOnly + rReturn * rDamage) * (cogs + firstMile)
 *   logisticsCost      = shippedRate * (shippingOut + packaging + insurance) + rReturn * returnHandling
 *   channelFees        = EffectiveRev * (platformFee + affiliateFee + paymentFee)
 *   fxLoss             = max(0, EffectiveRev - channelFees) * fxLossPct
 *   taxAndOther        = EffectiveRev * taxRate + shippedRate * otherFixed
 *   preAdMargin        = EffectiveRev - (goodsCost + logisticsCost + channelFees + fxLoss + taxAndOther)
 *   trueBreakevenRoas  = preAdMargin > 0 ? GrossPaidGMV / preAdMargin : Infinity
 */
export function calculateOrderEconomics(rawInput = {}) {
  const input = normalizeOrderInput(rawInput);
  const preset = PLATFORM_PRESETS[input.platform];
  const fx = input.fxRate;

  const grossGmvCny = input.priceLocal * fx;
  const rCancel = input.cancelRatePct / 100;
  const rReturn = input.returnRatePct / 100;
  const rRefundOnly = input.refundOnlyRatePct / 100;
  const rDamage = input.returnDamageRatePct / 100;

  const totalRefundRate = Math.min(1, rCancel + rReturn + rRefundOnly);
  const shippedRate = Math.max(0, 1 - rCancel);
  const effectiveRate = Math.max(0, 1 - totalRefundRate);
  const returnMultiplier = calcReturnDilutionMultiplier(totalRefundRate);

  const effectiveRevCny = grossGmvCny * effectiveRate;
  const refundDeductCny = grossGmvCny - effectiveRevCny;

  // 1. Goods + head-haul + refund-only full burn + return damage
  const landedUnitCny = input.cogsCny + input.firstMileCny;
  const effectiveGoodsCny = effectiveRate * landedUnitCny;
  const refundOnlyGoodsLossCny = rRefundOnly * landedUnitCny;
  const returnDamageLossCny = rReturn * rDamage * landedUnitCny;
  const goodsCostCny = effectiveGoodsCny + refundOnlyGoodsLossCny + returnDamageLossCny;

  // 2. Logistics, packaging, shipping insurance, return handling
  const shippingOutCny = input.shippingOutLocal * fx;
  const returnHandlingCny = input.returnHandlingLocal * fx;
  const outboundShipCostCny = shippedRate * shippingOutCny;
  const packagingCostCny = shippedRate * input.packagingCny;
  const insuranceCostCny = shippedRate * input.shippingInsuranceCny;
  const returnFeeCostCny = rReturn * returnHandlingCny;
  const logisticsCostCny = outboundShipCostCny + packagingCostCny + insuranceCostCny + returnFeeCostCny;

  // 3. Platform, affiliate, payment fees (on settled effective GMV)
  const platformFeeCny = effectiveRevCny * (input.platformFeePct / 100);
  const affiliateFeeCny = effectiveRevCny * (input.affiliateFeePct / 100);
  const paymentFeeCny = effectiveRevCny * (input.paymentFeePct / 100);
  const channelFeesCny = platformFeeCny + affiliateFeeCny + paymentFeeCny;

  // 4. Cross-border FX / PSP withdrawal loss
  const remittableCny = Math.max(0, effectiveRevCny - channelFeesCny);
  const fxLossCny = remittableCny * (input.fxLossPct / 100);

  // 5. Tax & other per-shipped overhead
  const taxCostCny = effectiveRevCny * (input.taxRatePct / 100);
  const otherCostCny = shippedRate * input.otherFixedCny;
  const taxAndFxCostCny = fxLossCny + taxCostCny + otherCostCny;

  // 6. Pre-ad contribution margin
  const totalPreAdCostCny = goodsCostCny + logisticsCostCny + channelFeesCny + taxAndFxCostCny;
  const preAdMarginCny = effectiveRevCny - totalPreAdCostCny;
  const preAdMarginPctOfGross = grossGmvCny > 0 ? (preAdMarginCny / grossGmvCny) * 100 : 0;

  // Naive beginner breakeven ROAS (ignoring cancellations, returns, insurance & damage)
  const naiveFeeRate = (input.platformFeePct + input.affiliateFeePct + input.paymentFeePct + input.taxRatePct) / 100;
  const naiveFx =
    Math.max(0, grossGmvCny * (1 - (input.platformFeePct + input.affiliateFeePct + input.paymentFeePct) / 100)) *
    (input.fxLossPct / 100);
  const naiveMarginCny =
    grossGmvCny * (1 - naiveFeeRate) - landedUnitCny - shippingOutCny - input.packagingCny - naiveFx - input.otherFixedCny;
  const naiveBreakevenRoas = naiveMarginCny > 0 ? grossGmvCny / naiveMarginCny : Infinity;

  // True Breakeven Metrics
  const isDeadSku = preAdMarginCny <= 0 || effectiveRate <= 0;
  const breakevenRoas = isDeadSku ? Infinity : grossGmvCny / preAdMarginCny;
  const effectiveBreakevenRoas = isDeadSku ? Infinity : effectiveRevCny / preAdMarginCny;
  const breakevenAcosPct = isDeadSku ? 0 : (preAdMarginCny / grossGmvCny) * 100;
  const maxBreakevenCpaCny = Math.max(0, preAdMarginCny);
  const maxBreakevenCpaLocal = maxBreakevenCpaCny / fx;
  const roasInflationPct =
    !isDeadSku && Number.isFinite(naiveBreakevenRoas) && naiveBreakevenRoas > 0
      ? ((breakevenRoas - naiveBreakevenRoas) / naiveBreakevenRoas) * 100
      : Infinity;

  // 7. Actual Ad Spend (Paid Order vs Blended Store with Organic Share)
  let adSpendPaidCny = 0;
  let impliedRoas = input.currentRoas;
  if (input.adMode === 'cpa') {
    adSpendPaidCny = input.currentCpaLocal * fx;
    impliedRoas = adSpendPaidCny > 0 ? grossGmvCny / adSpendPaidCny : Infinity;
  } else {
    adSpendPaidCny = grossGmvCny / input.currentRoas;
    impliedRoas = input.currentRoas;
  }
  const adSpendPaidLocal = adSpendPaidCny / fx;
  const impliedAcosPct = grossGmvCny > 0 ? (adSpendPaidCny / grossGmvCny) * 100 : 0;

  const paidTrafficShare = 1 - input.organicSharePct / 100;
  const adSpendBlendedCny = adSpendPaidCny * paidTrafficShare;
  const blendedRoas = adSpendBlendedCny > 0 ? grossGmvCny / adSpendBlendedCny : Infinity;

  // Net profits
  const netProfitPaidCny = preAdMarginCny - adSpendPaidCny;
  const netProfitPaidLocal = netProfitPaidCny / fx;
  const netProfitBlendedCny = preAdMarginCny - adSpendBlendedCny;
  const netProfitBlendedLocal = netProfitBlendedCny / fx;

  const netMarginPaidGrossPct = grossGmvCny > 0 ? (netProfitPaidCny / grossGmvCny) * 100 : 0;
  const netMarginBlendedGrossPct = grossGmvCny > 0 ? (netProfitBlendedCny / grossGmvCny) * 100 : 0;
  const netMarginBlendedEffectivePct = effectiveRevCny > 0 ? (netProfitBlendedCny / effectiveRevCny) * 100 : 0;

  // Monthly projections
  const monthlyGrossGmvCny = grossGmvCny * input.monthlyOrders;
  const monthlyEffectiveRevCny = effectiveRevCny * input.monthlyOrders;
  const monthlyAdSpendCny = adSpendBlendedCny * input.monthlyOrders;
  const monthlyProfitCny = netProfitBlendedCny * input.monthlyOrders;
  const monthlyProfitPaidOnlyCny = netProfitPaidCny * input.monthlyOrders;

  // Hidden refund drag (sunk shipping + packaging + insurance + return handling + goods burn)
  const refundSunkShippingCny =
    (rReturn + rRefundOnly) * (shippingOutCny + input.packagingCny) + insuranceCostCny + returnFeeCostCny;
  const refundGoodsBurnCny = refundOnlyGoodsLossCny + returnDamageLossCny;
  const totalRefundHiddenDragCny = refundSunkShippingCny + refundGoodsBurnCny;

  let status = 'scale';
  let statusLabel = '放量绿区';
  if (isDeadSku) {
    status = 'dead_sku';
    statusLabel = '广告前死单';
  } else if (netProfitPaidCny < -0.01) {
    status = 'bleeding';
    statusLabel = '投流失血红区';
  } else if (netMarginPaidGrossPct < 5) {
    status = 'watch';
    statusLabel = '微利临界区';
  }

  return {
    input,
    preset,
    rates: {
      cancelRate: rCancel,
      returnRate: rReturn,
      refundOnlyRate: rRefundOnly,
      totalRefundRate,
      shippedRate,
      effectiveRate,
      returnMultiplier,
    },
    cny: {
      grossGmv: grossGmvCny,
      refundDeduct: refundDeductCny,
      effectiveRev: effectiveRevCny,
      landedUnit: landedUnitCny,
      goodsCost: goodsCostCny,
      effectiveGoods: effectiveGoodsCny,
      refundOnlyGoodsLoss: refundOnlyGoodsLossCny,
      returnDamageLoss: returnDamageLossCny,
      outboundShipCost: outboundShipCostCny,
      packagingCost: packagingCostCny,
      insuranceCost: insuranceCostCny,
      returnFeeCost: returnFeeCostCny,
      logisticsCost: logisticsCostCny,
      platformFee: platformFeeCny,
      affiliateFee: affiliateFeeCny,
      paymentFee: paymentFeeCny,
      channelFees: channelFeesCny,
      fxLoss: fxLossCny,
      taxCost: taxCostCny,
      otherCost: otherCostCny,
      taxAndFxCost: taxAndFxCostCny,
      totalPreAdCost: totalPreAdCostCny,
      preAdMargin: preAdMarginCny,
      adSpendPaid: adSpendPaidCny,
      adSpendBlended: adSpendBlendedCny,
      netProfitPaid: netProfitPaidCny,
      netProfitBlended: netProfitBlendedCny,
      maxBreakevenCpa: maxBreakevenCpaCny,
      refundSunkShipping: refundSunkShippingCny,
      refundGoodsBurn: refundGoodsBurnCny,
      totalRefundHiddenDrag: totalRefundHiddenDragCny,
      monthlyGrossGmv: monthlyGrossGmvCny,
      monthlyEffectiveRev: monthlyEffectiveRevCny,
      monthlyAdSpend: monthlyAdSpendCny,
      monthlyProfit: monthlyProfitCny,
      monthlyProfitPaidOnly: monthlyProfitPaidOnlyCny,
    },
    local: {
      price: input.priceLocal,
      maxBreakevenCpa: maxBreakevenCpaLocal,
      adSpendPaid: adSpendPaidLocal,
      netProfitPaid: netProfitPaidLocal,
      netProfitBlended: netProfitBlendedLocal,
    },
    metrics: {
      isDeadSku,
      naiveBreakevenRoas,
      breakevenRoas,
      effectiveBreakevenRoas,
      roasInflationPct,
      breakevenAcosPct,
      impliedRoas,
      impliedAcosPct,
      blendedRoas,
      roasGap: isDeadSku ? -Infinity : impliedRoas - breakevenRoas,
      preAdMarginPctOfGross,
      netMarginPaidGrossPct,
      netMarginBlendedGrossPct,
      netMarginBlendedEffectivePct,
      status,
      statusLabel,
    },
  };
}

/**
 * Generates a Return-Rate Cliff sensitivity curve across specified returnRatePct points,
 * showing the nonlinear surge in breakeven ROAS and the 1/(1-r) dilution factor.
 */
export function buildReturnCliffCurve(rawInput = {}, returnRatesPct = [0, 10, 20, 30, 40, 50, 60]) {
  const base = normalizeOrderInput(rawInput);
  return returnRatesPct.map((retPct) => {
    const econ = calculateOrderEconomics({ ...base, returnRatePct: retPct });
    return {
      returnRatePct: retPct,
      totalRefundRatePct: Number((econ.rates.totalRefundRate * 100).toFixed(1)),
      returnMultiplier: econ.rates.returnMultiplier,
      preAdMarginCny: econ.cny.preAdMargin,
      breakevenRoas: econ.metrics.breakevenRoas,
      maxBreakevenCpaCny: econ.cny.maxBreakevenCpa,
      netProfitPaidCny: econ.cny.netProfitPaid,
      isDeadSku: econ.metrics.isDeadSku,
      statusLabel: econ.metrics.statusLabel,
    };
  });
}

// ==================== 3. OFFER ENGINE (src/offer-engine.mjs) ====================
/**
 * China 2027 Multi-Offer Total-Comp, Social Security / Housing Fund & Net-Pay Comparator Engine
 * Pure zero-dependency ES Module — works identically in Node.js >=20 and modern browsers.
 *
 * Includes 9 Chinese Tier-1 / New-Tier-1 city presets + custom mode,
 * supplementary housing fund, sign-on bonus, RSU equity taxation, real hourly wage,
 * switching-cost payback months, and binary-search reverse negotiation solver.
 */

export const CITY_PRESETS = Object.freeze({
  beijing: {
    id: 'beijing',
    name: '北京',
    socialMin: 6821,
    socialMax: 35283,
    fundMin: 2540,
    fundMax: 35283,
    socialRatePersonal: 10.5, // 养老8% + 医保2% + 失业0.5% (+3元大额医疗)
    socialFixedMonthly: 3,
    defaultFundRate: 12,
    note: '养老8%+医保2%+3元+失业0.5%，公积金常用12%',
  },
  shanghai: {
    id: 'shanghai',
    name: '上海',
    socialMin: 7384,
    socialMax: 36921,
    fundMin: 2690,
    fundMax: 36921,
    socialRatePersonal: 10.5,
    socialFixedMonthly: 0,
    defaultFundRate: 7,
    note: '社保10.5%，基本公积金7%，可叠加补充公积金0–5%',
  },
  shenzhen: {
    id: 'shenzhen',
    name: '深圳',
    socialMin: 4492,
    socialMax: 27501,
    fundMin: 2520,
    fundMax: 43659,
    socialRatePersonal: 10.2, // 一档医保2%+养老8%+失业0.2%
    socialFixedMonthly: 0,
    defaultFundRate: 10,
    note: '深户/一档约10.2%，公积金5%–12%',
  },
  hangzhou: {
    id: 'hangzhou',
    name: '杭州',
    socialMin: 4812,
    socialMax: 24930,
    fundMin: 2490,
    fundMax: 39530,
    socialRatePersonal: 10.5,
    socialFixedMonthly: 0,
    defaultFundRate: 12,
    note: '社保10.5%，互联网大厂公积金多为12%',
  },
  guangzhou: {
    id: 'guangzhou',
    name: '广州',
    socialMin: 5510,
    socialMax: 27501,
    fundMin: 2500,
    fundMax: 39828,
    socialRatePersonal: 10.2,
    socialFixedMonthly: 0,
    defaultFundRate: 12,
    note: '社保约10.2%，公积金5%–12%',
  },
  chengdu: {
    id: 'chengdu',
    name: '成都',
    socialMin: 4511,
    socialMax: 22555,
    fundMin: 2100,
    fundMax: 29352,
    socialRatePersonal: 10.4,
    socialFixedMonthly: 0,
    defaultFundRate: 12,
    note: '社保约10.4%，公积金5%–12%',
  },
  suzhou: {
    id: 'suzhou',
    name: '苏州',
    socialMin: 4879,
    socialMax: 24396,
    fundMin: 2490,
    fundMax: 34700,
    socialRatePersonal: 10.5,
    socialFixedMonthly: 5,
    defaultFundRate: 12,
    note: '含5元大额医疗，公积金8%–12%',
  },
  nanjing: {
    id: 'nanjing',
    name: '南京',
    socialMin: 4879,
    socialMax: 24396,
    fundMin: 2490,
    fundMax: 40700,
    socialRatePersonal: 10.5,
    socialFixedMonthly: 10,
    defaultFundRate: 12,
    note: '含10元大病医保，公积金8%–12%',
  },
  wuhan: {
    id: 'wuhan',
    name: '武汉',
    socialMin: 4464,
    socialMax: 22320,
    fundMin: 2210,
    fundMax: 34218,
    socialRatePersonal: 10.3,
    socialFixedMonthly: 7,
    defaultFundRate: 12,
    note: '社保约10.3%+7元大额，公积金5%–12%',
  },
  custom: {
    id: 'custom',
    name: '自定义城市',
    socialMin: 4500,
    socialMax: 25000,
    fundMin: 2500,
    fundMax: 30000,
    socialRatePersonal: 10.5,
    socialFixedMonthly: 0,
    defaultFundRate: 10,
    note: '可按当地最新社保与公积金上下限自由填写',
  },
});

export function normalizeOfferInput(raw = {}) {
  const cityId = raw.city && CITY_PRESETS[raw.city] ? raw.city : 'beijing';
  const preset = CITY_PRESETS[cityId];

  const monthlySalary = Math.max(0, Number(raw.monthlySalary) || 0);
  const salaryMonths = clamp(Number(raw.salaryMonths ?? 12) || 12, 12, 36);
  const extraBonus = Math.max(0, Number(raw.extraBonus) || 0);
  const signOnAndCashAllowance = Math.max(0, Number(raw.signOnAndCashAllowance) || 0);
  const annualEquityValue = Math.max(0, Number(raw.annualEquityValue) || 0);
  const equityTaxMode = raw.equityTaxMode === 'merged' ? 'merged' : 'separate';

  const socialMin = Math.max(0, Number(raw.socialMin ?? preset.socialMin) || 0);
  const socialMax = Math.max(socialMin, Number(raw.socialMax ?? preset.socialMax) || socialMin);
  const fundMin = Math.max(0, Number(raw.fundMin ?? preset.fundMin) || 0);
  const fundMax = Math.max(fundMin, Number(raw.fundMax ?? preset.fundMax) || fundMin);

  const socialBaseMode = raw.socialBaseMode || 'salary';
  const fundBaseMode = raw.fundBaseMode || 'salary';

  const socialBase =
    socialBaseMode === 'min'
      ? socialMin
      : socialBaseMode === 'custom'
        ? Math.max(0, Number(raw.customSocialBase) || 0)
        : clamp(monthlySalary, socialMin, socialMax);

  const fundBase =
    fundBaseMode === 'min'
      ? fundMin
      : fundBaseMode === 'custom'
        ? Math.max(0, Number(raw.customFundBase) || 0)
        : clamp(monthlySalary, fundMin, fundMax);

  const socialRatePersonal = clamp(Number(raw.socialRatePersonal ?? preset.socialRatePersonal) || 0, 0, 30);
  const socialFixedMonthly = Math.max(0, Number(raw.socialFixedMonthly ?? preset.socialFixedMonthly) || 0);
  const fundRatePersonal = clamp(Number(raw.fundRatePersonal ?? preset.defaultFundRate) || 0, 0, 12);
  const supplementaryFundRate = clamp(Number(raw.supplementaryFundRate ?? 0) || 0, 0, 12);
  const monthlySpecialDeduction = Math.max(0, Number(raw.monthlySpecialDeduction) || 0);
  const bonusTaxMode = ['auto', 'separate', 'merged'].includes(raw.bonusTaxMode) ? raw.bonusTaxMode : 'auto';
  const weeklyHours = clamp(Number(raw.weeklyHours ?? 45) || 45, 10, 100);
  const switchingCost = Math.max(0, Number(raw.switchingCost) || 0);

  return {
    id: raw.id || 'offer',
    name: String(raw.name || 'Offer').trim() || 'Offer',
    city: cityId,
    cityName: preset.name,
    monthlySalary,
    salaryMonths,
    extraBonus,
    signOnAndCashAllowance,
    annualEquityValue,
    equityTaxMode,
    socialMin,
    socialMax,
    fundMin,
    fundMax,
    socialBaseMode,
    fundBaseMode,
    socialBase: round2(socialBase),
    fundBase: round2(fundBase),
    socialRatePersonal,
    socialFixedMonthly,
    fundRatePersonal,
    supplementaryFundRate,
    monthlySpecialDeduction,
    bonusTaxMode,
    weeklyHours,
    switchingCost,
  };
}

/**
 * Calculate exact 2027 China Offer after-tax cash, bilateral housing fund,
 * total net wealth, real hourly wage, and bonus trap warnings.
 */
export function calculateOffer(rawInput = {}) {
  const cfg = normalizeOfferInput(rawInput);

  // 1. Annual Gross Components
  const annualBaseSalary = round2(cfg.monthlySalary * 12);
  const monthsBonus = round2(cfg.monthlySalary * Math.max(0, cfg.salaryMonths - 12));
  const annualBonusTotal = round2(monthsBonus + cfg.extraBonus);
  const annualCashBeforeTax = round2(annualBaseSalary + annualBonusTotal + cfg.signOnAndCashAllowance);
  const annualTotalGross = round2(annualCashBeforeTax + cfg.annualEquityValue);

  // 2. Social Security & Housing Fund (Personal + Employer equal match)
  const monthlySocialPersonal = round2(cfg.socialBase * (cfg.socialRatePersonal / 100) + cfg.socialFixedMonthly);
  const totalFundRate = cfg.fundRatePersonal + cfg.supplementaryFundRate;
  const monthlyFundPersonal = round2(cfg.fundBase * (totalFundRate / 100));
  const monthlyFundCompany = monthlyFundPersonal;

  const annualSocialPersonal = round2(monthlySocialPersonal * 12);
  const annualFundPersonal = round2(monthlyFundPersonal * 12);
  const annualFundCompany = round2(monthlyFundCompany * 12);
  const annualBilateralFund = round2(annualFundPersonal + annualFundCompany);
  const annualDeductionsSocialFund = round2(annualSocialPersonal + annualFundPersonal);

  // 3. Statutory Deductions (60,000 basic + social/housing + special deductions)
  const annualBasicDeduction = ANNUAL_BASIC_DEDUCTION;
  const annualSpecialDeduction = round2(cfg.monthlySpecialDeduction * 12);
  const totalComprehensiveDeductions = round2(
    annualBasicDeduction + annualDeductionsSocialFund + annualSpecialDeduction
  );

  // 4. Equity tax treatment (separate listed RSU vs merged into comprehensive income)
  let equitySeparateTax = 0;
  let equityMergedPortion = 0;
  if (cfg.annualEquityValue > 0) {
    if (cfg.equityTaxMode === 'separate') {
      equitySeparateTax = calcComprehensiveTax(cfg.annualEquityValue).tax;
    } else {
      equityMergedPortion = cfg.annualEquityValue;
    }
  }

  // 5. Strategy A: Bonus Separate Taxation (valid through 2027-12-31)
  const salaryTaxableSeparate = Math.max(
    0,
    round2(annualBaseSalary + cfg.signOnAndCashAllowance + equityMergedPortion - totalComprehensiveDeductions)
  );
  const compTaxSeparate = calcComprehensiveTax(salaryTaxableSeparate);
  const bonusTaxSeparate = calcBonusSeparateTax(annualBonusTotal);
  const totalTaxIfSeparate = round2(compTaxSeparate.tax + bonusTaxSeparate.tax + equitySeparateTax);

  // 6. Strategy B: Bonus Merged into Comprehensive Income
  const totalTaxableMerged = Math.max(
    0,
    round2(
      annualBaseSalary +
        annualBonusTotal +
        cfg.signOnAndCashAllowance +
        equityMergedPortion -
        totalComprehensiveDeductions
    )
  );
  const compTaxMerged = calcComprehensiveTax(totalTaxableMerged);
  const totalTaxIfMerged = round2(compTaxMerged.tax + equitySeparateTax);

  // 7. Optimal vs Applied Strategy
  const optimalStrategy = totalTaxIfSeparate <= totalTaxIfMerged ? 'separate' : 'merged';
  const taxSavedByOptimal = round2(Math.abs(totalTaxIfMerged - totalTaxIfSeparate));
  const appliedStrategy = cfg.bonusTaxMode === 'auto' ? optimalStrategy : cfg.bonusTaxMode;

  const annualIncomeTax = appliedStrategy === 'separate' ? totalTaxIfSeparate : totalTaxIfMerged;
  const bonusTaxApplied = appliedStrategy === 'separate' ? bonusTaxSeparate.tax : 0;
  const effectiveTaxRate = annualTotalGross > 0 ? round2((annualIncomeTax / annualTotalGross) * 100) : 0;

  // 8. Net Cash, Total Net Wealth, and Real Hourly Wage
  const annualNetCash = round2(annualTotalGross - annualDeductionsSocialFund - annualIncomeTax);
  const monthlyAvgNetCash = round2(annualNetCash / 12);
  const avgRegularMonthlyTax =
    appliedStrategy === 'separate'
      ? round2(compTaxSeparate.tax / 12)
      : round2(calcComprehensiveTax(Math.max(0, annualBaseSalary - totalComprehensiveDeductions)).tax / 12);
  const estimatedRegularMonthlyTakeHome = round2(
    cfg.monthlySalary - monthlySocialPersonal - monthlyFundPersonal - avgRegularMonthlyTax
  );

  // Total Net Wealth = Net Cash + Bilateral Housing Fund (personal + employer, tax-free asset)
  const annualTotalNetWealth = round2(annualNetCash + annualBilateralFund);
  const annualWorkHours = round2(cfg.weeklyHours * 50); // 50 working weeks/year
  const effectiveHourlyNetCash = annualWorkHours > 0 ? round2(annualNetCash / annualWorkHours) : 0;
  const effectiveHourlyNetWealth = annualWorkHours > 0 ? round2(annualTotalNetWealth / annualWorkHours) : 0;

  const bonusTrapWarning =
    appliedStrategy === 'separate' && bonusTaxSeparate.inTrapZone
      ? {
          ...bonusTaxSeparate.inTrapZone,
          mergedAlternativeSaves:
            totalTaxIfMerged < totalTaxIfSeparate ? round2(totalTaxIfSeparate - totalTaxIfMerged) : 0,
        }
      : null;

  return {
    input: cfg,
    gross: {
      annualBaseSalary,
      monthsBonus,
      extraBonus: cfg.extraBonus,
      annualBonusTotal,
      signOnAndCashAllowance: cfg.signOnAndCashAllowance,
      annualEquityValue: cfg.annualEquityValue,
      annualCashBeforeTax,
      annualTotalGross,
    },
    deductions: {
      monthlySocialPersonal,
      monthlyFundPersonal,
      monthlyFundCompany,
      annualSocialPersonal,
      annualFundPersonal,
      annualFundCompany,
      annualBilateralFund,
      annualDeductionsSocialFund,
      annualBasicDeduction,
      annualSpecialDeduction,
    },
    tax: {
      totalTaxIfSeparate,
      totalTaxIfMerged,
      optimalStrategy,
      appliedStrategy,
      taxSavedByOptimal,
      annualIncomeTax,
      bonusTaxSeparate: bonusTaxSeparate.tax,
      bonusTaxApplied,
      equitySeparateTax,
      effectiveTaxRate,
      marginalRate:
        appliedStrategy === 'separate' ? compTaxSeparate.marginalRate : compTaxMerged.marginalRate,
      bonusTrapWarning,
    },
    net: {
      annualNetCash,
      monthlyAvgNetCash,
      estimatedRegularMonthlyTakeHome,
      annualTotalNetWealth,
      annualWorkHours,
      effectiveHourlyNetCash,
      effectiveHourlyNetWealth,
      firstYearNetCashAfterSwitchCost: round2(annualNetCash - cfg.switchingCost),
    },
  };
}

/**
 * Binary-search reverse negotiation solver:
 * Find exact gross monthlySalary (rounded up to ¥100) required for rawOffer to achieve
 * at least baselineNetCash * (1 + targetGainPct / 100) in annual after-tax cash.
 */
export function solveRequiredMonthlySalary(rawOffer, baselineNetCash, targetGainPct = 0) {
  const targetNet = round2(baselineNetCash * (1 + targetGainPct / 100));
  if (targetNet <= 0) return 0;

  let lo = 0;
  let hi = Math.max(50000, (Number(rawOffer.monthlySalary) || 20000) * 4);
  let guard = 0;
  while (calculateOffer({ ...rawOffer, monthlySalary: hi }).net.annualNetCash < targetNet && guard < 20) {
    hi *= 2;
    guard++;
  }
  for (let i = 0; i < 45; i++) {
    const mid = (lo + hi) / 2;
    const res = calculateOffer({ ...rawOffer, monthlySalary: mid });
    if (res.net.annualNetCash >= targetNet) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return Math.ceil(hi / 100) * 100;
}

/**
 * Compare multiple offers side by side against offerInputs[0] as baseline.
 */
export function compareOffers(offerInputs = []) {
  const results = offerInputs.map((o) => calculateOffer(o));
  if (results.length === 0) return { results: [], comparisons: [], winners: {} };

  const baseline = results[0];
  const comparisons = results.map((res, idx) => {
    const grossDiff = round2(res.gross.annualTotalGross - baseline.gross.annualTotalGross);
    const grossDiffPct =
      baseline.gross.annualTotalGross > 0 ? round2((grossDiff / baseline.gross.annualTotalGross) * 100) : 0;
    const netCashDiff = round2(res.net.annualNetCash - baseline.net.annualNetCash);
    const netCashDiffPct =
      baseline.net.annualNetCash > 0 ? round2((netCashDiff / baseline.net.annualNetCash) * 100) : 0;
    const netWealthDiff = round2(res.net.annualTotalNetWealth - baseline.net.annualTotalNetWealth);
    const netWealthDiffPct =
      baseline.net.annualTotalNetWealth > 0 ? round2((netWealthDiff / baseline.net.annualTotalNetWealth) * 100) : 0;
    const hourlyDiff = round2(res.net.effectiveHourlyNetCash - baseline.net.effectiveHourlyNetCash);
    const hourlyDiffPct =
      baseline.net.effectiveHourlyNetCash > 0
        ? round2((hourlyDiff / baseline.net.effectiveHourlyNetCash) * 100)
        : 0;

    const monthlyNetDelta = netCashDiff / 12;
    let paybackMonths = null;
    if (idx > 0 && res.input.switchingCost > 0) {
      paybackMonths = monthlyNetDelta > 0 ? round2(res.input.switchingCost / monthlyNetDelta) : Infinity;
    } else if (idx > 0) {
      paybackMonths = 0;
    }

    const reqMonthlyBreakEven =
      idx === 0 ? res.input.monthlySalary : solveRequiredMonthlySalary(res.input, baseline.net.annualNetCash, 0);
    const reqMonthlyPlus15 =
      idx === 0 ? null : solveRequiredMonthlySalary(res.input, baseline.net.annualNetCash, 15);
    const reqMonthlyPlus25 =
      idx === 0 ? null : solveRequiredMonthlySalary(res.input, baseline.net.annualNetCash, 25);

    return {
      id: res.input.id,
      name: res.input.name,
      isBaseline: idx === 0,
      grossDiff,
      grossDiffPct,
      netCashDiff,
      netCashDiffPct,
      netWealthDiff,
      netWealthDiffPct,
      hourlyDiff,
      hourlyDiffPct,
      paybackMonths,
      reqMonthlyBreakEven,
      reqMonthlyPlus15,
      reqMonthlyPlus25,
    };
  });

  const bestNetCash = results.reduce((a, b) => (b.net.annualNetCash > a.net.annualNetCash ? b : a), results[0]);
  const bestNetWealth = results.reduce(
    (a, b) => (b.net.annualTotalNetWealth > a.net.annualTotalNetWealth ? b : a),
    results[0]
  );
  const bestHourly = results.reduce(
    (a, b) => (b.net.effectiveHourlyNetCash > a.net.effectiveHourlyNetCash ? b : a),
    results[0]
  );

  return {
    results,
    comparisons,
    winners: {
      bestNetCashId: bestNetCash.input.id,
      bestNetCashName: bestNetCash.input.name,
      bestNetWealthId: bestNetWealth.input.id,
      bestNetWealthName: bestNetWealth.input.name,
      bestHourlyId: bestHourly.input.id,
      bestHourlyName: bestHourly.input.name,
    },
  };
}

// ==================== 4. BATCH HR & Q4 E-COMMERCE TAX ENGINE (src/batch-yearend-engine.mjs) ====================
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
