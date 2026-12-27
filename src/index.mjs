/**
 * cn-2027-finance-career-toolkit — Unified Zero-Dependency ES Module Entry Point
 * Works identically in Node.js >=20 and modern browsers.
 */

export {
  ANNUAL_BASIC_DEDUCTION,
  ANNUAL_TAX_BRACKETS,
  BONUS_MONTHLY_BRACKETS,
  BONUS_SAFE_CAPS,
  BONUS_BLIND_ZONES,
  round2,
  clamp,
  calcComprehensiveTax,
  calcBonusSeparateTax,
  detectBonusBlindZone,
  findOptimalBonusSplit,
  analyzeBonusTax,
} from './bonus-engine.mjs';

export {
  PLATFORM_PRESETS,
  calcReturnDilutionMultiplier,
  normalizeOrderInput,
  calculateOrderEconomics,
  buildReturnCliffCurve,
} from './roas-engine.mjs';

export {
  CITY_PRESETS,
  normalizeOfferInput,
  calculateOffer,
  solveRequiredMonthlySalary,
  compareOffers,
} from './offer-engine.mjs';

export {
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
} from './batch-yearend-engine.mjs';
