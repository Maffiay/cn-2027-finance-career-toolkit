/**
 * Deterministic verification suite for cn-2027-finance-career-toolkit (Node >=20 built-in node:test)
 * 24 tests covering:
 *   - All 7 China 2027 IIT comprehensive brackets & all 6 annual bonus tax cliff blind zones
 *   - Mathematically exact global optimal bonus split vs brute-force sweep
 *   - Batch HR Year-End Bonus 6-cliff optimizer, CSV/TSV parser & UTF-8 BOM formula-safe CSV export
 *   - Offline Q4 E-Commerce Platform Tax Reconciliation Checker (30w/500w thresholds & CSV export)
 *   - All 7 e-commerce platform presets from first principles + 1/(1-r) return-rate cliff
 *   - Dead-SKU infinity, refund-only COGS burn, CPA mode & organic traffic blending
 *   - China 9-city social/housing fund clamping, supplementary fund, RSU equity, multi-offer & reverse solver
 *   - Full CLI end-to-end tests (--json, text, --cliffs, --curve, --compare, --a/--b, error handling)
 *   - Zero-dependency browser-isomorphic guarantee, pure 21-line SPDX MIT license & zero secret/path/internal-keyword leaks
 *   - GitHub Pages docs/engines.mjs 1:1 source & runtime parity + docs/index.html self-containment & 4-tab DOM sanity
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  BONUS_BLIND_ZONES,
  calcComprehensiveTax,
  calcBonusSeparateTax,
  detectBonusBlindZone,
  findOptimalBonusSplit,
  analyzeBonusTax,
  PLATFORM_PRESETS,
  calcReturnDilutionMultiplier,
  normalizeOrderInput,
  calculateOrderEconomics,
  buildReturnCliffCurve,
  CITY_PRESETS,
  calculateOffer,
  solveRequiredMonthlySalary,
  compareOffers,
  SMALL_SCALE_QUARTERLY_VAT_FREE_LIMIT,
  GENERAL_TAXPAYER_ROLLING_12M_LIMIT,
  HR_BATCH_DEMO_ROSTER,
  Q4_ECOM_DEMO_STORES,
  getHrBatchDemoCsv,
  parseBatchRosterText,
  analyzeBatchBonusRoster,
  exportBatchBonusCsv,
  analyzeQ4EcomTaxReconciliation,
  exportQ4EcomTaxCsv,
} from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_PATH = path.join(REPO_ROOT, 'bin', 'cn2027.mjs');

function approx(actual, expected, eps = 1e-6, label = '') {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `${label}: expected ${expected}, got ${actual} (diff ${Math.abs(actual - expected)})`
  );
}

function runCli(args) {
  return execFileSync(process.execPath, [CLI_PATH, ...args], {
    encoding: 'utf8',
    cwd: REPO_ROOT,
  });
}

test('01. China 2027 7-tier comprehensive IIT exact boundary math', () => {
  assert.equal(calcComprehensiveTax(-5000).tax, 0);
  assert.equal(calcComprehensiveTax(0).tax, 0);
  assert.equal(calcComprehensiveTax(36000).tax, 1080); // 3%
  assert.equal(calcComprehensiveTax(144000).tax, 11880); // 144000*0.10 - 2520
  assert.equal(calcComprehensiveTax(300000).tax, 43080); // 300000*0.20 - 16920
  assert.equal(calcComprehensiveTax(420000).tax, 73080); // 420000*0.25 - 31920
  assert.equal(calcComprehensiveTax(660000).tax, 145080); // 660000*0.30 - 52920
  assert.equal(calcComprehensiveTax(960000).tax, 250080); // 960000*0.35 - 85920
  assert.equal(calcComprehensiveTax(1000000).tax, 268080); // 1000000*0.45 - 181920
  assert.equal(calcComprehensiveTax(1000000).marginalRate, 0.45);
});

test('02. All 6 China 2027 annual bonus cliff zones (¥36k/144k/300k/420k/660k/960k) exact inversion math', () => {
  const expectedCliffs = [
    { cap: 36000, capTax: 1080, plus1Tax: 3390.10, upper: 38566.67 },
    { cap: 144000, capTax: 14190, plus1Tax: 27390.20, upper: 160500.00 },
    { cap: 300000, capTax: 58590, plus1Tax: 72340.25, upper: 318333.33 },
    { cap: 420000, capTax: 102340, plus1Tax: 121590.30, upper: 447500.00 },
    { cap: 660000, capTax: 193590, plus1Tax: 223840.35, upper: 706538.46 },
    { cap: 960000, capTax: 328840, plus1Tax: 416840.45, upper: 1120000.00 },
  ];

  assert.equal(BONUS_BLIND_ZONES.length, 6);

  for (let i = 0; i < expectedCliffs.length; i++) {
    const c = expectedCliffs[i];
    const atCap = calcBonusSeparateTax(c.cap);
    const atPlus1 = calcBonusSeparateTax(c.cap + 1);
    const aboveCliff = calcBonusSeparateTax(c.upper + 1);

    assert.equal(atCap.tax, c.capTax, `safeCap ${c.cap} tax`);
    assert.equal(atCap.inTrapZone, null, `safeCap ${c.cap} must NOT be in trap zone`);

    assert.equal(atPlus1.tax, c.plus1Tax, `${c.cap + 1} tax`);
    assert.ok(atPlus1.inTrapZone !== null, `${c.cap + 1} must trigger blind zone #${i + 1}`);
    assert.equal(atPlus1.inTrapZone.id, i + 1);
    assert.ok(
      atCap.netBonus > atPlus1.netBonus,
      `Strict inversion failed at ${c.cap + 1}: net(${c.cap})=${atCap.netBonus} <= net(${c.cap + 1})=${atPlus1.netBonus}`
    );

    assert.equal(detectBonusBlindZone(c.upper + 1), null, `Above ${c.upper} exits blind zone #${i + 1}`);
    assert.ok(aboveCliff.netBonus >= atCap.netBonus, `Above cliff ${c.upper + 1} must recover safeCap net`);
  }
});

test('03. Optimal bonus split mathematically beats or matches exhaustive ¥100 grid sweep', () => {
  const scenarios = [
    // Classic 1st blind zone: ¥37,000 -> split ¥36,000 standalone + ¥1,000 merged saves ¥2,310 vs separate!
    { annualSalary: 180000, annualBonus: 37000, annualSocialFund: 28000, annualSpecialDeduction: 24000, expectSaveOverSep: 2310 },
    // 2nd blind zone: ¥150,000 -> split ¥144,000 standalone + ¥6,000 merged saves > ¥10,000 vs separate
    { annualSalary: 320000, annualBonus: 150000, annualSocialFund: 48000, annualSpecialDeduction: 24000, expectSaveOverSep: 12000 },
    // Low base salary with unused 60k deduction: merging absorbs tax-free allowance
    { annualSalary: 72000, annualBonus: 60000, annualSocialFund: 15000, annualSpecialDeduction: 18000, expectSaveOverSep: 900 },
    // 3rd blind zone: ¥310,000
    { annualSalary: 450000, annualBonus: 310000, annualSocialFund: 60000, annualSpecialDeduction: 24000, expectSaveOverSep: 10000 },
  ];

  for (const s of scenarios) {
    const analysis = analyzeBonusTax(s);
    const opt = findOptimalBonusSplit(s);

    assert.ok(
      analysis.recommendation.savedVsSeparate >= s.expectSaveOverSep,
      `Expected save >= ${s.expectSaveOverSep}, got ${analysis.recommendation.savedVsSeparate}`
    );

    // Exhaustive ¥100 brute-force grid check proving global optimality
    let bruteMinTax = Infinity;
    for (let standalone = 0; standalone <= s.annualBonus; standalone += 100) {
      const merged = s.annualBonus - standalone;
      const tSal = calcComprehensiveTax(
        Math.max(0, s.annualSalary + merged - 60000 - s.annualSocialFund - s.annualSpecialDeduction)
      ).tax;
      const tBon = calcBonusSeparateTax(standalone).tax;
      if (tSal + tBon < bruteMinTax) bruteMinTax = tSal + tBon;
    }
    assert.ok(
      opt.totalTax <= bruteMinTax + 0.01,
      `Optimal split tax ${opt.totalTax} exceeded brute-force min ${bruteMinTax}`
    );
  }

  // Exact spot check for ¥180k + ¥37k default demo (matches Live Web Calculator 1:1)
  const demo = analyzeBonusTax({ annualSalary: 180000, annualBonus: 37000, annualSocialFund: 28000, annualSpecialDeduction: 24000 });
  assert.equal(demo.planOptimalSplit.standalonePart, 36000);
  assert.equal(demo.planOptimalSplit.mergedPart, 1000);
  assert.equal(demo.recommendation.savedVsSeparate, 2310);
  assert.equal(demo.blindZone.netDropVsSafeCap, 1410);
});

test('04. Exact Breakeven ROAS & Net Profit from first principles across ALL 7 platform presets', () => {
  const keys = ['douyin', 'pdd', 'tmall', 'tiktok_my', 'tiktok_us', 'tiktok_uk', 'amazon_fba'];
  for (const key of keys) {
    const preset = PLATFORM_PRESETS[key];
    assert.ok(preset, `Preset ${key} must exist`);
    const inp = normalizeOrderInput(preset.defaults);
    const res = calculateOrderEconomics(inp);

    const fx = preset.isCrossBorder ? inp.fxRate : 1;
    const gross = inp.priceLocal * fx;
    const rC = inp.cancelRatePct / 100;
    const rR = inp.returnRatePct / 100;
    const rRO = inp.refundOnlyRatePct / 100;
    const rD = inp.returnDamageRatePct / 100;
    const s = 1 - rC;
    const e = 1 - rC - rR - rRO;
    const effRev = gross * e;
    const landed = inp.cogsCny + (preset.isCrossBorder ? inp.firstMileCny : 0);
    const goods = (e + rRO + rR * rD) * landed;
    const logistics = s * (inp.shippingOutLocal * fx + inp.packagingCny + inp.shippingInsuranceCny) + rR * (inp.returnHandlingLocal * fx);
    const plat = effRev * (inp.platformFeePct / 100);
    const aff = effRev * (inp.affiliateFeePct / 100);
    const pay = effRev * (inp.paymentFeePct / 100);
    const fxLoss = preset.isCrossBorder ? Math.max(0, effRev - plat - aff - pay) * (inp.fxLossPct / 100) : 0;
    const tax = effRev * (inp.taxRatePct / 100);
    const other = s * inp.otherFixedCny;
    const preAd = effRev - goods - logistics - plat - aff - pay - fxLoss - tax - other;

    approx(res.cny.grossGmv, gross, 1e-6, `${key} grossGmv`);
    approx(res.cny.effectiveRev, effRev, 1e-6, `${key} effectiveRev`);
    approx(res.cny.preAdMargin, preAd, 1e-6, `${key} preAdMargin`);
    approx(res.metrics.breakevenRoas, gross / preAd, 1e-6, `${key} breakevenRoas`);
    approx(res.rates.returnMultiplier, 1 / (1 - (rC + rR + rRO)), 1e-6, `${key} 1/(1-r)`);
  }
});

test('05. Return-rate cliff 1/(1-r) multiplier & Douyin 2.14 naive vs 5.54 true ROAS parity', () => {
  approx(calcReturnDilutionMultiplier(0), 1, 1e-9, 'r=0');
  approx(calcReturnDilutionMultiplier(0.2), 1.25, 1e-9, 'r=0.2');
  approx(calcReturnDilutionMultiplier(0.5), 2.0, 1e-9, 'r=0.5');
  assert.equal(calcReturnDilutionMultiplier(1), Infinity);

  // Douyin high-return apparel exact parity with Pack 38 & Live Web Calc:
  // naiveMargin = 199*(1-0.18) - 62 - 4.5 - 2.5 - 1.0 = 93.18 => 199/93.18 = 2.13565 (2.14)
  const dy = calculateOrderEconomics({ platform: 'douyin' });
  approx(dy.metrics.naiveBreakevenRoas, 199 / 93.18, 1e-6, 'Douyin naive ROAS');
  approx(dy.metrics.breakevenRoas, 5.53685, 1e-3, 'Douyin true ROAS');
  approx(dy.cny.preAdMargin, 35.941, 1e-3, 'Douyin max CPA');
  approx(dy.cny.netProfitPaid, -8.2812, 1e-3, 'Douyin bleeding net profit');
  approx(dy.cny.totalRefundHiddenDrag, 9.2872, 1e-4, 'Douyin hidden refund drag');
  assert.equal(dy.metrics.status, 'bleeding');

  // Monotonic cliff curve verification
  const curve = buildReturnCliffCurve({ platform: 'douyin' }, [0, 10, 20, 30, 40, 50, 60]);
  assert.equal(curve.length, 7);
  for (let i = 1; i < curve.length; i++) {
    assert.ok(
      curve[i].breakevenRoas > curve[i - 1].breakevenRoas,
      `Breakeven ROAS must surge strictly with return rate (${curve[i - 1].returnRatePct}% -> ${curve[i].returnRatePct}%)`
    );
    assert.ok(curve[i].returnMultiplier > curve[i - 1].returnMultiplier);
  }
});

test('06. E-commerce Dead-SKU infinity, Refund-Only 100% COGS burn, CPA mode & organic blending', () => {
  // Dead SKU: extreme return rate pushes pre-ad margin negative
  const dead = calculateOrderEconomics({ platform: 'douyin', returnRatePct: 80 });
  assert.equal(dead.metrics.isDeadSku, true);
  assert.equal(dead.metrics.breakevenRoas, Infinity);
  assert.equal(dead.cny.maxBreakevenCpa, 0);
  assert.equal(dead.metrics.status, 'dead_sku');

  // Refund-only 100% COGS loss verification (10% refund-only on ¥100 COGS adds ¥10 pure goods loss vs 0%)
  const r0 = calculateOrderEconomics({
    platform: 'pdd',
    priceLocal: 100,
    cogsCny: 50,
    cancelRatePct: 0,
    returnRatePct: 0,
    refundOnlyRatePct: 0,
    platformFeePct: 0,
    paymentFeePct: 0,
    taxRatePct: 0,
    shippingOutLocal: 0,
    packagingCny: 0,
    shippingInsuranceCny: 0,
    otherFixedCny: 0,
  });
  const r10 = calculateOrderEconomics({ ...r0.input, refundOnlyRatePct: 10 });
  approx(r0.cny.goodsCost, 50, 1e-6);
  approx(r10.cny.goodsCost, 50, 1e-6, 'COGS still 100% paid on refund-only');
  approx(r10.cny.effectiveRev, 90, 1e-6);
  approx(r10.cny.preAdMargin, 40, 1e-6);

  // CPA mode + 25% organic blending
  const cpaCase = calculateOrderEconomics({
    platform: 'tmall',
    adMode: 'cpa',
    currentCpaLocal: 20,
    organicSharePct: 25,
  });
  approx(cpaCase.cny.adSpendPaid, 20, 1e-6);
  approx(cpaCase.cny.adSpendBlended, 15, 1e-6);
  approx(cpaCase.metrics.impliedRoas, 129 / 20, 1e-6);
});

test('07. China 2027 Offer calculation: 9-city caps, bilateral & supplementary housing fund', () => {
  assert.ok(Object.keys(CITY_PRESETS).length >= 10);

  const bj = calculateOffer({
    city: 'beijing',
    monthlySalary: 40000,
    salaryMonths: 16,
    monthlySpecialDeduction: 1500,
    bonusTaxMode: 'auto',
  });
  assert.equal(bj.input.socialBase, 35283, 'Beijing social base clamps at 35,283');
  assert.equal(bj.input.fundBase, 35283, 'Beijing fund base clamps at 35,283');
  assert.equal(bj.deductions.annualBilateralFund, 101615.04);
  assert.equal(bj.tax.optimalStrategy, 'separate');
  assert.ok(bj.tax.taxSavedByOptimal > 10000);

  // Shanghai supplementary housing fund (7% base + 5% supplementary = 12% each side)
  const shNoSupp = calculateOffer({ city: 'shanghai', monthlySalary: 30000, salaryMonths: 14, fundRatePersonal: 7, supplementaryFundRate: 0 });
  const shWithSupp = calculateOffer({ city: 'shanghai', monthlySalary: 30000, salaryMonths: 14, fundRatePersonal: 7, supplementaryFundRate: 5 });
  approx(
    shWithSupp.deductions.annualBilateralFund - shNoSupp.deductions.annualBilateralFund,
    30000 * 0.05 * 2 * 12,
    1e-2,
    '5% supplementary bilateral fund gain'
  );
  assert.ok(shWithSupp.net.annualTotalNetWealth > shNoSupp.net.annualTotalNetWealth);
});

test('08. Offer auto bonus tax switch (fresh grad merged vs senior separate) & sign-on / RSU equity', () => {
  const grad = calculateOffer({
    city: 'chengdu',
    monthlySalary: 6000,
    salaryMonths: 14,
    monthlySpecialDeduction: 1500,
    bonusTaxMode: 'auto',
  });
  assert.equal(grad.tax.optimalStrategy, 'merged');
  assert.ok(grad.tax.totalTaxIfMerged < grad.tax.totalTaxIfSeparate);

  const withSignOnAndRsu = calculateOffer({
    city: 'hangzhou',
    monthlySalary: 35000,
    salaryMonths: 15,
    signOnAndCashAllowance: 30000,
    annualEquityValue: 100000,
    equityTaxMode: 'separate',
    monthlySpecialDeduction: 2000,
  });
  assert.equal(withSignOnAndRsu.gross.annualTotalGross, 35000 * 15 + 30000 + 100000);
  assert.equal(withSignOnAndRsu.tax.equitySeparateTax, calcComprehensiveTax(100000).tax);
  assert.ok(withSignOnAndRsu.net.annualNetCash > 400000);
});

test('09. Multi-Offer comparator, switching-cost payback & binary-search reverse negotiation solver', () => {
  const offerA = {
    id: 'a',
    name: 'Baseline',
    city: 'shanghai',
    monthlySalary: 25000,
    salaryMonths: 14,
    fundRatePersonal: 7,
    monthlySpecialDeduction: 1500,
    weeklyHours: 45,
  };
  const offerB = {
    id: 'b',
    name: 'BigTech',
    city: 'shanghai',
    monthlySalary: 32000,
    salaryMonths: 16,
    annualEquityValue: 60000,
    fundRatePersonal: 7,
    supplementaryFundRate: 5,
    monthlySpecialDeduction: 1500,
    weeklyHours: 56,
    switchingCost: 45000,
  };
  const cmp = compareOffers([offerA, offerB]);
  assert.equal(cmp.winners.bestNetCashId, 'b');
  assert.ok(cmp.comparisons[1].netCashDiff > 100000);
  assert.ok(cmp.comparisons[1].paybackMonths > 0 && cmp.comparisons[1].paybackMonths < 6);

  for (const pct of [0, 15, 25]) {
    const req = solveRequiredMonthlySalary(offerB, cmp.results[0].net.annualNetCash, pct);
    const verify = calculateOffer({ ...offerB, monthlySalary: req });
    assert.ok(
      verify.net.annualNetCash >= cmp.results[0].net.annualNetCash * (1 + pct / 100),
      `Solved monthly salary ¥${req} must reach >= +${pct}% net cash`
    );
  }
});

test('10. CLI E2E: `cn2027 bonus` JSON & Chinese terminal output accuracy', () => {
  const rawJson = runCli(['bonus', '--salary', '180000', '--bonus', '37000', '--social', '28000', '--deduct', '24000', '--json']);
  const data = JSON.parse(rawJson);
  assert.equal(data.blindZone.id, 1);
  assert.equal(data.planOptimalSplit.standalonePart, 36000);
  assert.equal(data.recommendation.savedVsSeparate, 2310);

  const text = runCli(['bonus', '--salary', '180000', '--bonus', '37000']);
  assert.match(text, /命中第 1 档年终奖跳档盲区/);
  assert.match(text, /2,310/);
});

test('11. CLI E2E: `cn2027 bonus --cliffs` renders all 6 statutory blind zones', () => {
  const out = runCli(['bonus', '--cliffs']);
  for (let i = 1; i <= 6; i++) {
    assert.ok(out.includes(`第${i}档`), `Missing cliff tier ${i}`);
  }
  assert.ok(out.includes('36,000'));
  assert.ok(out.includes('960,000'));
});

test('12. CLI E2E: `cn2027 roas` across Douyin (--curve), PDD & Amazon FBA', () => {
  const dyJson = JSON.parse(runCli(['roas', '--platform', 'douyin', '--curve', '--json']));
  approx(dyJson.economics.metrics.breakevenRoas, 5.53685, 1e-3);
  assert.equal(dyJson.returnCliffCurve.length, 7);

  const pddText = runCli(['roas', '--platform', 'pdd']);
  assert.match(pddText, /拼多多/);

  const fbaJson = JSON.parse(runCli(['roas', '--platform', 'amazon_fba', '--json']));
  assert.equal(fbaJson.preset.currency, 'USD');
  assert.equal(fbaJson.input.platformFeePct, 15);
});

test('13. CLI E2E: `cn2027 offer --compare`, custom `--a/--b`, and `--list-cities`', () => {
  const cmpJson = JSON.parse(runCli(['offer', '--compare', '--json']));
  assert.equal(cmpJson.results.length, 2);
  assert.equal(cmpJson.winners.bestNetCashId, 'b');

  const customJson = JSON.parse(
    runCli(['offer', '--a', 'beijing:28000:14:12:0:0:0:45:0', '--b', 'hangzhou:34000:16:12:0:20000:50000:55:30000', '--json'])
  );
  assert.equal(customJson.results[0].input.city, 'beijing');
  assert.equal(customJson.results[1].input.city, 'hangzhou');
  assert.equal(customJson.results[1].gross.signOnAndCashAllowance, 20000);
  assert.equal(customJson.results[1].gross.annualEquityValue, 50000);

  const citiesOut = runCli(['offer', '--list-cities']);
  assert.ok(citiesOut.includes('北京') && citiesOut.includes('上海') && citiesOut.includes('深圳') && citiesOut.includes('杭州'));
});

test('14. CLI error handling: invalid command & negative flags exit cleanly with non-zero status', () => {
  assert.throws(() => runCli(['unknowncmd']), (err) => err.status === 1 && /未知子命令/.test(err.stderr));
  assert.throws(() => runCli(['bonus', '--salary', '-100']), (err) => err.status === 1 && /非负数字/.test(err.stderr));
  assert.throws(() => runCli(['roas', '--platform', 'invalid_plat']), (err) => err.status === 1 && /未知平台/.test(err.stderr));
});

test('15. Zero-dependency & browser-isomorphic guarantee in package.json and src/*.mjs', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.deepEqual(pkg.dependencies, {}, 'dependencies must be strictly empty {}');
  assert.equal(pkg.license, 'MIT');

  const srcDir = path.join(REPO_ROOT, 'src');
  for (const file of fs.readdirSync(srcDir)) {
    const content = fs.readFileSync(path.join(srcDir, file), 'utf8');
    assert.ok(
      !/from\s+['"]node:/.test(content),
      `src/${file} must not import Node-only builtins so it runs identically in browsers`
    );
  }
});

test('16. Pure 21-line SPDX MIT LICENSE & zero secret / local-path leak audit across repo/', () => {
  const licenseRaw = fs.readFileSync(path.join(REPO_ROOT, 'LICENSE'), 'utf8');
  const licenseLines = licenseRaw.trimEnd().split(/\r?\n/);
  assert.equal(licenseLines.length, 21, `LICENSE must be exact 21-line SPDX MIT, got ${licenseLines.length}`);
  assert.equal(licenseLines[0], 'MIT License');
  assert.ok(licenseLines[20].includes('SOFTWARE.'));

  const forbiddenPatterns = [
    new RegExp('BEGIN (?:RSA |EC |OPENSSH )?PRI' + 'VATE KEY', 'i'),
    new RegExp('apify_' + 'api_[A-Za-z0-9]{10,}'),
    new RegExp('gh' + 'p_[A-Za-z0-9]{20,}'),
    new RegExp('s' + 'k-[A-Za-z0-9]{20,}'),
    new RegExp('[A-Za-z]:\\\\Us' + 'ers\\\\', 'i'),
    new RegExp('/Us' + 'ers/[A-Za-z0-9._-]+/'),
  ];

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const text = fs.readFileSync(full, 'utf8');
        for (const rx of forbiddenPatterns) {
          assert.ok(
            !rx.test(text),
            `Secret/local-path pattern ${rx} matched in ${path.relative(REPO_ROOT, full)}`
          );
        }
      }
    }
  }
  walk(REPO_ROOT);
});

test('17. GitHub Pages docs/engines.mjs exact source-sync & runtime deep-equality parity with src/*.mjs', async () => {
  const srcMod = await import('../src/index.mjs');
  const docsMod = await import('../docs/engines.mjs');

  // 1. Exact named export parity
  assert.deepEqual(
    Object.keys(docsMod).sort(),
    Object.keys(srcMod).sort(),
    'docs/engines.mjs must export the exact same symbols as src/index.mjs'
  );

  // 2. Deterministic source-level sync verification against src/bonus-engine.mjs + roas-engine.mjs + offer-engine.mjs
  const bonusSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'bonus-engine.mjs'), 'utf8').replace(/\r\n/g, '\n');
  const roasSrcRaw = fs.readFileSync(path.join(REPO_ROOT, 'src', 'roas-engine.mjs'), 'utf8').replace(/\r\n/g, '\n');
  const offerSrcRaw = fs.readFileSync(path.join(REPO_ROOT, 'src', 'offer-engine.mjs'), 'utf8').replace(/\r\n/g, '\n');
  const roasSrc = roasSrcRaw.replace(/function clamp\(v, lo, hi\) \{\n  return Math\.min\(hi, Math\.max\(lo, v\)\);\n\}\n\n/, '');
  const offerSrc = offerSrcRaw.replace(/import \{\n[\s\S]*?\} from '\.\/bonus-engine\.mjs';\n\n/, '');
  const docsRaw = fs.readFileSync(path.join(REPO_ROOT, 'docs', 'engines.mjs'), 'utf8').replace(/\r\n/g, '\n');

  assert.ok(docsRaw.includes(bonusSrc.trim()), 'docs/engines.mjs bonus engine must stay 1:1 synced with src/bonus-engine.mjs');
  assert.ok(docsRaw.includes(roasSrc.trim()), 'docs/engines.mjs roas engine must stay 1:1 synced with src/roas-engine.mjs');
  assert.ok(docsRaw.includes(offerSrc.trim()), 'docs/engines.mjs offer engine must stay 1:1 synced with src/offer-engine.mjs');

  // 3. Runtime deep-equality parity across all 3 engines
  const bonusInputs = [
    { annualSalary: 180000, annualBonus: 37000, annualSocialFund: 28000, annualSpecialDeduction: 24000 },
    { annualSalary: 320000, annualBonus: 150000, annualSocialFund: 48000, annualSpecialDeduction: 24000 },
    { annualSalary: 72000, annualBonus: 60000, annualSocialFund: 15000, annualSpecialDeduction: 18000 },
  ];
  for (const inp of bonusInputs) {
    assert.deepEqual(docsMod.analyzeBonusTax(inp), srcMod.analyzeBonusTax(inp));
  }

  for (const plat of Object.keys(srcMod.PLATFORM_PRESETS)) {
    assert.deepEqual(
      docsMod.calculateOrderEconomics({ platform: plat }),
      srcMod.calculateOrderEconomics({ platform: plat }),
      `ROAS parity failed for platform ${plat}`
    );
    assert.deepEqual(
      docsMod.buildReturnCliffCurve({ platform: plat }),
      srcMod.buildReturnCliffCurve({ platform: plat }),
      `Return cliff curve parity failed for platform ${plat}`
    );
  }

  const offerPair = [
    { id: 'a', name: 'A', city: 'shanghai', monthlySalary: 25000, salaryMonths: 14, fundRatePersonal: 7 },
    { id: 'b', name: 'B', city: 'hangzhou', monthlySalary: 34000, salaryMonths: 16, supplementaryFundRate: 5, annualEquityValue: 60000, switchingCost: 30000 },
  ];
  assert.deepEqual(docsMod.compareOffers(offerPair), srcMod.compareOffers(offerPair));
});

test('18. GitHub Pages docs/index.html zero-CDN, /docs-root safe imports & live CTA integrity', () => {
  const htmlPath = path.join(REPO_ROOT, 'docs', 'index.html');
  assert.ok(fs.existsSync(htmlPath), 'docs/index.html must exist');
  const html = fs.readFileSync(htmlPath, 'utf8');

  // Must import ./engines.mjs (never ../src/ which 404s when GitHub Pages serves /docs as root)
  assert.ok(html.includes("from './engines.mjs'"), 'docs/index.html must import ./engines.mjs');
  assert.ok(!html.includes('../src/'), 'docs/index.html must NOT reference ../src/ outside /docs root');

  // Zero external script/stylesheet/font/image CDN dependencies
  assert.ok(!/<script[^>]+src=["']https?:/i.test(html), 'Zero external script CDNs allowed');
  assert.ok(!/<link[^>]+rel=["']stylesheet["'][^>]+href=["']https?:/i.test(html), 'Zero external stylesheet CDNs allowed');
  assert.ok(!/<img[^>]+src=["']https?:/i.test(html), 'Zero external image CDNs allowed');
  assert.ok(html.includes('rel="icon" type="image/svg+xml" href="data:image/svg+xml'), 'Inline SVG favicon required to prevent /favicon.ico 404');

  // All 3 calculator panels + theme toggle + LIVE 面包多 & GitHub links
  assert.ok(html.includes('id="panel-bonus"') && html.includes('id="panel-roas"') && html.includes('id="panel-offer"'));
  assert.ok(html.includes('id="themeToggle"'));
  assert.ok(html.includes('https://mbd.pub/o/bread/YZaZmZ1tZg=='), 'Missing LIVE ¥69.9 6-in-1 bundle checkout link');
  assert.ok(html.includes('https://mbd.pub/o/bread/YZaZmZ1rZg=='), 'Missing LIVE 清序 2027 link');
  assert.ok(html.includes('https://mbd.pub/o/bread/YZaZmZ1sag=='), 'Missing LIVE 电商 ROI 工作台 link');
  assert.ok(html.includes('https://mbd.pub/o/bread/YZaZmZ1saw=='), 'Missing LIVE 薪跃 2027 link');
  assert.ok(html.includes('https://mbd.pub/o/bread/YZaZmZ1sbA=='), 'Missing LIVE 财务表格 3合1 link');
  assert.ok(html.includes('https://mbd.pub/o/bread/YZaZmZ1raQ=='), 'Missing LIVE 年终述职 PPT 5套50页 link');
  assert.ok(html.includes('https://mbd.pub/o/bread/YZaZmZ1raw=='), 'Missing LIVE OfflineSheetPro link');
  assert.ok(html.includes('https://github.com/Maffiay/cn-2027-finance-career-toolkit'), 'Missing GitHub repo link');
});

test('19. GitHub Pages docs/index.html interactive sample preview modal, contextual bridges & zero fake urgency', () => {
  const html = fs.readFileSync(path.join(REPO_ROOT, 'docs', 'index.html'), 'utf8');

  // Dynamic contextual bridge headlines in all 3 calculator result panels
  assert.ok(html.includes('id="b-bridge-headline"'), 'Missing Bonus dynamic bridge headline');
  assert.ok(html.includes('id="r-bridge-headline"'), 'Missing ROAS dynamic bridge headline');
  assert.ok(html.includes('id="o-bridge-headline"'), 'Missing Offer dynamic bridge headline');
  assert.ok(html.includes('id="r-copy-btn"') && html.includes('id="o-copy-btn"'), 'Missing ROAS/Offer free copy buttons');

  // Expandable deliverable checklists + interactive 6-pack preview modal
  assert.ok(html.includes('id="samplePreviewModal"') && html.includes('role="dialog"'), 'Missing accessible preview modal');
  for (const key of ['finance-xlsx', 'ecom-roi', 'xinyue', 'qingxu', 'ppt-50', 'offlinesheet']) {
    assert.ok(html.includes(`data-preview-tab="${key}"`), `Missing preview modal tab: ${key}`);
  }
  assert.ok(html.includes('4,356'), 'Missing verified 4,356 Excel formula count');
  assert.ok(html.includes('635'), 'Missing verified 635 PDF hyperlink count');
  assert.ok(html.includes('50 页'), 'Missing verified 50-slide PPT count');

  // Zero fake urgency / fake countdown strings
  assert.ok(!/倒计时|仅剩\s*\d+\s*名额|限时\s*\d+\s*分钟/i.test(html), 'Forbidden fake urgency or countdown pattern found');
});

test('20. Batch HR Year-End Bonus 6-Cliff boundaries (36k/144k/300k/420k/660k/960k) & 10-person demo roster', () => {
  const cliffPairs = [
    { id: 1, cap: 36000, upper: 38566.67, salary: 180000 },
    { id: 2, cap: 144000, upper: 160500.00, salary: 320000 },
    { id: 3, cap: 300000, upper: 318333.33, salary: 480000 },
    { id: 4, cap: 420000, upper: 447500.00, salary: 620000 },
    { id: 5, cap: 660000, upper: 706538.46, salary: 860000 },
    { id: 6, cap: 960000, upper: 1120000.00, salary: 1200000 },
  ];

  // Build batch roster testing exact boundary points for all 6 statutory cliffs
  const boundaryRoster = [];
  for (const c of cliffPairs) {
    boundaryRoster.push({ name: `Safe-${c.id}`, department: 'HR', annualSalary: c.salary, annualBonus: c.cap, annualSocialFund: 30000, annualSpecialDeduction: 24000 });
    boundaryRoster.push({ name: `TrapLow-${c.id}`, department: 'HR', annualSalary: c.salary, annualBonus: c.cap + 1, annualSocialFund: 30000, annualSpecialDeduction: 24000 });
    boundaryRoster.push({ name: `TrapHigh-${c.id}`, department: 'HR', annualSalary: c.salary, annualBonus: c.upper, annualSocialFund: 30000, annualSpecialDeduction: 24000 });
    boundaryRoster.push({ name: `Exit-${c.id}`, department: 'HR', annualSalary: c.salary, annualBonus: c.upper + 1, annualSocialFund: 30000, annualSpecialDeduction: 24000 });
  }

  const batch = analyzeBatchBonusRoster(boundaryRoster);
  assert.equal(batch.summary.totalEmployees, 24);
  assert.equal(batch.summary.cliffTrapCount, 12, 'Exactly 2 boundary points (cap+1 and upper) per cliff across 6 cliffs');

  for (let i = 0; i < cliffPairs.length; i++) {
    const base = i * 4;
    const safeEmp = batch.employees[base];
    const trapLowEmp = batch.employees[base + 1];
    const trapHighEmp = batch.employees[base + 2];
    const exitEmp = batch.employees[base + 3];

    assert.equal(safeEmp.cliffId, null, `Cliff #${i + 1} safeCap must NOT be trapped`);
    assert.equal(trapLowEmp.cliffId, i + 1, `Cliff #${i + 1} cap+1 must trigger cliff #${i + 1}`);
    assert.equal(trapHighEmp.cliffId, i + 1, `Cliff #${i + 1} upper must trigger cliff #${i + 1}`);
    assert.equal(exitEmp.cliffId, null, `Cliff #${i + 1} upper+1 must exit cliff`);
    assert.ok(trapLowEmp.savedVsSeparate > 1500, `Cliff #${i + 1} optimal split must save substantial tax vs separate`);
    assert.ok(
      trapLowEmp.standalonePart <= cliffPairs[i].cap,
      `Cliff #${i + 1} optimal standalone split (${trapLowEmp.standalonePart}) must exit blind zone (<= ${cliffPairs[i].cap})`
    );
    const splitAtCapTax =
      calcComprehensiveTax(Math.max(0, cliffPairs[i].salary + 1 - 60000 - 30000 - 24000)).tax +
      calcBonusSeparateTax(cliffPairs[i].cap).tax;
    assert.ok(
      trapLowEmp.optimalTax <= splitAtCapTax + 0.01,
      `Cliff #${i + 1} global optimal tax (${trapLowEmp.optimalTax}) must beat or equal cap-split tax (${splitAtCapTax})`
    );
  }

  // 10-person demo roster verification (must contain exactly 3 cliff-trapped employees)
  assert.equal(HR_BATCH_DEMO_ROSTER.length, 10);
  const demoBatch = analyzeBatchBonusRoster(getHrBatchDemoCsv());
  assert.equal(demoBatch.summary.totalEmployees, 10);
  assert.equal(demoBatch.summary.cliffTrapCount, 3, 'Demo roster must have exactly 3 cliff-trapped employees');
  const trappedIds = demoBatch.employees.filter((e) => e.cliffId !== null).map((e) => e.cliffId);
  assert.deepEqual(trappedIds, [1, 2, 3]);
  assert.ok(demoBatch.summary.totalSavedVsSeparate > 25000, '10-person demo roster should save > ¥25,000 in tax');
});

test('21. Batch HR CSV/TSV parser (Excel paste, 万 units) & UTF-8 BOM formula-safe CSV export', () => {
  const pasted = [
    '姓名\t部门\t税前年薪\t年终奖\t全年五险一金\t专项附加扣除',
    '张三\t研发\t18万\t3.7万\t28000\t24000',
    '=恶意公式\t财务\t120000\t36000\t20000\t12000',
    '李四,200000,145000',
    '无效行',
  ].join('\n');

  const parsed = parseBatchRosterText(pasted);
  assert.equal(parsed.rows.length, 3);
  assert.equal(parsed.skippedLines.length, 1);
  assert.equal(parsed.rows[0].annualSalary, 180000);
  assert.equal(parsed.rows[0].annualBonus, 37000);
  assert.equal(parsed.rows[2].department, '—');
  assert.equal(parsed.rows[2].annualBonus, 145000);

  const batch = analyzeBatchBonusRoster(pasted);
  assert.equal(batch.summary.cliffTrapCount, 2); // 37k (#1) and 145k (#2)
  assert.equal(batch.employees[0].savedVsSeparate, 2310);

  const csv = exportBatchBonusCsv(batch);
  assert.ok(csv.startsWith('\uFEFF'), 'CSV must start with UTF-8 BOM for zero-garble Excel/WPS opening');
  assert.ok(csv.includes("'=恶意公式"), 'CSV exporter must neutralize leading = formula injection');
  assert.ok(csv.includes('2310.00'), 'CSV must include exact tax savings');
});

test('22. Offline Q4 E-Commerce Platform Tax Reconciliation Checker & statutory thresholds (30w/500w)', () => {
  const demo = analyzeQ4EcomTaxReconciliation({
    stores: Q4_ECOM_DEMO_STORES,
    taxpayerType: 'small_scale',
    prior3QuartersRevenue: 920000,
    vatRatePct: 1,
  });
  assert.equal(demo.summary.storeCount, 4);
  assert.equal(demo.summary.totalGross, 573000);
  assert.equal(demo.summary.totalRefund, 148000);
  assert.equal(demo.summary.totalPlatformNet, 425000);
  assert.equal(demo.summary.totalInvoiced, 187000);
  assert.equal(demo.summary.totalUninvoiced, 238000);
  assert.equal(demo.summary.totalDeclared, 368500);
  assert.equal(demo.summary.totalDeclaredDiscrepancy, 56500);
  assert.equal(demo.summary.exceedsSmallScale30w, true);
  assert.equal(demo.summary.highRiskStoreCount, 2); // Douyin & Xiaohongshu under-declared > 5%
  assert.equal(demo.summary.overallRisk, 'high');

  // Under 30w small-scale VAT-free line check
  const under30w = analyzeQ4EcomTaxReconciliation({
    stores: [{ platform: '拼多多', storeName: '小店', grossSales: 280000, refundAmount: 30000, invoicedAmount: 250000, declaredAmount: 250000 }],
    taxpayerType: 'small_scale',
    prior3QuartersRevenue: 500000,
  });
  assert.equal(under30w.summary.exceedsSmallScale30w, false);
  assert.equal(under30w.summary.estimatedQ4Vat, 0);
  assert.equal(under30w.summary.overallRisk, 'low');

  // Rolling 12m > 500w mandatory general taxpayer check
  const over500w = analyzeQ4EcomTaxReconciliation({
    stores: [{ platform: '天猫', storeName: '大店', grossSales: 1600000, refundAmount: 100000, invoicedAmount: 1500000, declaredAmount: 1500000 }],
    taxpayerType: 'small_scale',
    prior3QuartersRevenue: 4000000,
  });
  assert.equal(over500w.summary.exceedsGeneral500w, true);
  assert.ok(over500w.summary.rolling12mExclTax > GENERAL_TAXPAYER_ROLLING_12M_LIMIT);
  assert.equal(SMALL_SCALE_QUARTERLY_VAT_FREE_LIMIT, 300000);

  // CSV export BOM & formula neutralization
  const csv = exportQ4EcomTaxCsv(
    analyzeQ4EcomTaxReconciliation({
      stores: [{ platform: '+cmd', storeName: '旗舰店', grossSales: 100000, refundAmount: 10000, invoicedAmount: 40000, declaredAmount: 90000 }],
    })
  );
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes("'+cmd"));
});

test('23. docs/engines.mjs 1:1 source-sync & runtime parity for batch-yearend-engine.mjs', async () => {
  const srcMod = await import('../src/index.mjs');
  const docsMod = await import('../docs/engines.mjs');

  const batchSrcRaw = fs.readFileSync(path.join(REPO_ROOT, 'src', 'batch-yearend-engine.mjs'), 'utf8').replace(/\r\n/g, '\n');
  const batchSrc = batchSrcRaw.replace(/import \{\n[\s\S]*?\} from '\.\/bonus-engine\.mjs';\n\n/, '');
  const docsRaw = fs.readFileSync(path.join(REPO_ROOT, 'docs', 'engines.mjs'), 'utf8').replace(/\r\n/g, '\n');

  assert.ok(docsRaw.includes(batchSrc.trim()), 'docs/engines.mjs must stay 1:1 synced with src/batch-yearend-engine.mjs');
  assert.deepEqual(
    docsMod.analyzeBatchBonusRoster(docsMod.getHrBatchDemoCsv()),
    srcMod.analyzeBatchBonusRoster(srcMod.getHrBatchDemoCsv())
  );
  assert.deepEqual(
    docsMod.analyzeQ4EcomTaxReconciliation({ stores: docsMod.Q4_ECOM_DEMO_STORES }),
    srcMod.analyzeQ4EcomTaxReconciliation({ stores: srcMod.Q4_ECOM_DEMO_STORES })
  );
});

test('24. Tab 4 DOM sanity, contextual LIVE checkout cards & zero internal workspace string leaks', () => {
  const html = fs.readFileSync(path.join(REPO_ROOT, 'docs', 'index.html'), 'utf8');

  // Tab 4 controls, privacy badge & Q4 e-commerce checker DOM sanity
  assert.ok(html.includes('id="tab-batch"'), 'Missing 4th tab button');
  assert.ok(html.includes('id="panel-batch"'), 'Missing 4th tab panel');
  assert.ok(html.includes('纯本地计算·工资表绝不上传'), 'Missing browser-local privacy badge');
  assert.ok(html.includes('加载10人演示名单（含3名踩中盲区员工）'), 'Missing 10-person demo roster button');
  assert.ok(html.includes('id="hr-roster-input"') && html.includes('id="hr-export-csv"'));
  assert.ok(html.includes('id="q4-store-tbody"') && html.includes('id="q4-export-csv"'));
  assert.ok(html.includes('id="hr-bridge-headline"') && html.includes('id="q4-bridge-headline"'));
  assert.ok(html.includes('《互联网平台企业涉税信息报送规定》'));

  // All 4 required LIVE 面包多 checkout URLs must appear inside panel-batch
  const panelStart = html.indexOf('id="panel-batch"');
  const panelEnd = html.indexOf('<!-- ==================== TASTEFUL PRO CTA', panelStart);
  assert.ok(panelStart > 0 && panelEnd > panelStart, 'panel-batch section bounds must exist');
  const panelSlice = html.slice(panelStart, panelEnd);
  for (const url of [
    'https://mbd.pub/o/bread/YZaZmZ1sbA==',
    'https://mbd.pub/o/bread/YZaZmZ1sag==',
    'https://mbd.pub/o/bread/YZaZmZ1tZg==',
    'https://mbd.pub/o/bread/YZaZmZ1rZg==',
  ]) {
    assert.ok(panelSlice.includes(url), `Missing LIVE checkout URL inside panel-batch: ${url}`);
  }

  // Zero internal workspace keywords anywhere in public repo
  const forbiddenInternal = [
    new RegExp('搞钱' + '计划'),
    new RegExp('sprint' + '24h', 'i'),
    new RegExp('red-' + 'verifier', 'i'),
    new RegExp('cn-yearend-' + 'tax-dev', 'i'),
    new RegExp('RED_BLUE_' + 'COUNCIL'),
    new RegExp('SHARED_' + 'BRAIN'),
    new RegExp('Pack\\s*' + '87', 'i'),
  ];

  function scanClean(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanClean(full);
      } else {
        const text = fs.readFileSync(full, 'utf8');
        for (const rx of forbiddenInternal) {
          assert.ok(
            !rx.test(text),
            `Forbidden internal workspace string ${rx} leaked in ${path.relative(REPO_ROOT, full)}`
          );
        }
      }
    }
  }
  scanClean(REPO_ROOT);
});
