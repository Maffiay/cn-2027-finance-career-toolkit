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
