/**
 * China 2027 Multi-Offer Total-Comp, Social Security / Housing Fund & Net-Pay Comparator Engine
 * Pure zero-dependency ES Module — works identically in Node.js >=20 and modern browsers.
 *
 * Includes 9 Chinese Tier-1 / New-Tier-1 city presets + custom mode,
 * supplementary housing fund, sign-on bonus, RSU equity taxation, real hourly wage,
 * switching-cost payback months, and binary-search reverse negotiation solver.
 */

import {
  ANNUAL_BASIC_DEDUCTION,
  calcComprehensiveTax,
  calcBonusSeparateTax,
  round2,
  clamp,
} from './bonus-engine.mjs';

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
