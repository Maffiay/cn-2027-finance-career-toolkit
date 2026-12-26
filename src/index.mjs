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
