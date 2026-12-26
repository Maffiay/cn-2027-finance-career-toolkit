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

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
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
