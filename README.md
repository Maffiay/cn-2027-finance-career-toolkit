# cn-2027-finance-career-toolkit (`cn2027`)

> **2027 中国个税年终奖盲区精算 · HR 批量年终奖 6 档避坑 & Q4 电商涉税自查 · 电商全平台真实保本 ROI · Offer 税后总包对比**
>
> 零依赖 Node.js CLI & 浏览器通用 ES Module 开源工具库（纯 MIT 协议，全部核心引擎 100% 免费开源）

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Live%20Web%20App-GitHub%20Pages-0f52ba.svg)](https://maffiay.github.io/cn-2027-finance-career-toolkit/)
[![Node.js >=20](https://img.shields.io/badge/Node.js-%3E%3D20-339933.svg)](https://nodejs.org/)
[![Dependencies: 0](https://img.shields.io/badge/Dependencies-0-0ea5e9.svg)](#)

> 🚀 **免安装在线版（零登录 · 纯本地计算·工资表绝不上传 · 浅/深色双主题）**：**[https://maffiay.github.io/cn-2027-finance-career-toolkit/](https://maffiay.github.io/cn-2027-finance-career-toolkit/)**（内置 **4 合 1** 交互式网页计算器：含 **HR 批量年终奖 6 档避坑** 与 **Q4 电商涉税报送对账自查**，底层算法与本仓库 `src/*.mjs` 通过自动化一致性单测锁死 1:1 同源）

---

## 为什么做这个开源工具库？

写给中国开发者、HR/财务团队、职场白领与电商操盘手的 **4 个高频刚需算账工具**——全部基于现行法定税率与全链路财务恒等式，零外部依赖、零网络请求、工资表与店铺流水 **100% 纯本地计算绝不上传**，确定性单元测试全覆盖：

1. **`cn2027 bonus` — 2027 年终奖计税盲区 & 最优拆分引擎**
   - 依据《个人所得税法》7 级超额累进税率表与 **财政部 税务总局公告 2023 年第 30 号**（全年一次性奖金单独计税政策延续至 **2027 年 12 月 31 日**）。
   - 自动检测全部 **6 档跳档倒挂盲区**（`¥36,001`、`¥144,001`、`¥300,001`、`¥420,001`、`¥660,001`、`¥960,001`），直接给出 **方案 A（全部单独） / 方案 B（全部并入） / 方案 C（数学全局最优拆分）** 的精确省税金额（元）。
2. **🆕 `HR 批量年终奖 6 档避坑 & Q4 电商涉税自查`（`src/batch-yearend-engine.mjs` + 网页端第 4 Tab）**
   - **解决全网单人计算器痛点**：HR/财务在年底发薪窗口直接从 Excel/WPS 复制粘贴整份员工名单（CSV/TSV），**纯浏览器本地运行、工资表绝不上传**，1 秒扫描全员是否踩中 6 档跳档盲区，自动输出每位员工的精确「单独+并入」拆分额与立省税费，并支持 **UTF-8 BOM 零乱码 CSV 一键导出**（内置防公式注入转义）。
   - **离线 Q4 电商平台涉税信息报送对账自查**：对照《互联网平台企业涉税信息报送规定》，将同一主体下抖音小店、拼多多、天猫/淘宝、小红书等多店季度 **平台报送总收入 − 退款 = 平台报送净收** 与 **已开票含税额 / 拟申报含税额** 合并比对，自动识别待补报「未开票收入」、少报高危差异、小规模季度 ¥30 万免税红线及连续 12 个月 ¥500 万强制转一般纳税人预警。
3. **`cn2027 roas` — 2027 电商全平台真实保本 ROI & 退货率悬崖引擎**
   - 内置 **7 套平台默认费率与退货模型**：抖音小店、拼多多、天猫/淘宝、TikTok Shop（马来 / 美区 / 英区）、Amazon FBA（北美）。
   - 同时计算退货稀释倍数 `1 / (1 - r)` 与沉没物流、运费险、退货折损、仅退款 100% 货值全损、达人佣金与跨境汇损，一眼戳穿「伪保本 ROAS」与「真实保本 ROAS」之间的利润黑洞。
4. **`cn2027 offer` — 2027 春招/跳槽多 Offer 税后总包与谈薪底牌倒推引擎**
   - 内置 **北上广深杭成苏宁汉 9 大城市** 2026–2027 五险一金基数上下限预设，支持补充公积金（如上海 `0–5%`）、签字费、年度归属股票/RSU、真实税后时薪、跳槽沉没成本回本月数，以及 **二分法反推谈薪月薪 Base**（持平 / 净现金 `+15%` / `+25%`）。

---

## 免安装在线浏览器版（专属 4 合 1 静态网页精算台 + 单页版）

不想开终端？本仓库直接通过 GitHub Pages 托管了 **专属 4 合 1 交互式中文网页精算台**（`docs/index.html` + `docs/engines.mjs`），纯前端本地离线运行、零登录、零追踪、零外部 CDN、自带浅/深色主题与交互式 SVG 曲线图：

| 免费在线工具 | 核心可视化功能 | 直达链接 |
| :--- | :--- | :--- |
| **🚀 本仓库专属 · 2027 4合1 交互式精算台（推荐）** | 一页切换 **年终奖盲区拆分 + HR 批量避坑 & Q4 电商涉税自查 + 7平台电商 ROAS 悬崖 + 9城 Offer 总包反推** | **[立即在线试算 →](https://maffiay.github.io/cn-2027-finance-career-toolkit/)** |
| **🆕 Tab 4 · HR 批量年终奖 6 档避坑 & Q4 电商涉税自查** | **纯本地计算·工资表绝不上传**：1键加载10人演示名单（3名踩坑员工）、粘贴 Excel/CSV 批量排雷导表 + 多店 Q4 报送净收 vs 开票对账 | **[直达第 4 Tab →](https://maffiay.github.io/cn-2027-finance-career-toolkit/#batch)** |
| **Tab 1 · 2027 年终奖计税盲区与最优拆分计算器** | 6 大盲区实得曲线图 + 3 方案对比 + 一键复制 HR 沟通摘要 | [直达年终奖 Tab →](https://maffiay.github.io/cn-2027-finance-career-toolkit/#bonus) · [独立单页版](https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/china-2027-bonus-tax-calc/) |
| **Tab 2 · 2027 电商全平台保本 ROI 与退货率悬崖测算器** | 7 平台预设 + 伪/真保本对比 + 退货率悬崖曲线与成本瀑布图 | [直达电商 ROAS Tab →](https://maffiay.github.io/cn-2027-finance-career-toolkit/#roas) · [独立单页版](https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/ecommerce-roas-cliff-calc/) |
| **Tab 3 · 2027 春招/跳槽多 Offer 税后总包与谈薪倒推器** | 9 城社保封顶 + 双 Offer 堆叠柱状图 + 谈薪底牌月薪反推 | [直达 Offer 对比 Tab →](https://maffiay.github.io/cn-2027-finance-career-toolkit/#offer) · [独立单页版](https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/china-2027-offer-net-calc/) |
| **全部 13 款免费开发者与效率工具中心** | 涵盖 B2B 域名体检、LLM GPU 成本、GEO/AEO 审计与财务算账 | [浏览工具中心 →](https://maffiay.github.io/outbound-armor-b2b-domain-kyb-mcp/tools/) |

---

## 快速上手（Node.js >= 20 · 零依赖）

```bash
git clone https://github.com/Maffiay/cn-2027-finance-career-toolkit.git
cd cn-2027-finance-career-toolkit

# 运行全部 24 组确定性单元测试（含 HR 批量避坑、Q4 电商涉税及 docs/ 1:1 一致性校验，零外部依赖）
npm test

# 1) 2027 年终奖盲区 & 最优拆分测算
node bin/cn2027.mjs bonus --salary 180000 --bonus 37000 --social 28000 --deduct 24000
node bin/cn2027.mjs bonus --cliffs

# 2) 2027 电商真实保本 ROI & 退货率悬崖曲线
node bin/cn2027.mjs roas --platform douyin --curve
node bin/cn2027.mjs roas --platform pdd --price 59.9 --cogs 21 --return 12 --roas 3.0

# 3) 2027 多 Offer 税后总包对比 & 谈薪底牌反推
node bin/cn2027.mjs offer --compare
node bin/cn2027.mjs offer --a beijing:28000:14:12:0:0:0:45:0 --b hangzhou:34000:16:12:0:20000:50000:55:30000
```

> 任意子命令追加 `--json` 即可输出结构化 JSON，方便接入自动化脚本、CI 报表或飞书/钉钉机器人。

---

## 真实 CLI 运行示例（实测输出）

### 1. `cn2027 bonus` — 命中第 1 档盲区（`¥37,000`）并自动求得全局最优拆分

```text
$ node bin/cn2027.mjs bonus --salary 180000 --bonus 37000 --social 28000 --deduct 24000

=== 2027 年终奖计税盲区 & 单独/并入最优拆分精算 ===
输入: 年薪 ¥180,000 | 年终奖 ¥37,000 | 五险一金 ¥28,000 | 专项扣除 ¥24,000

⚠️  [警报] 命中第 1 档年终奖跳档盲区 (¥36,000.01 ~ ¥38,566.67)!
   单独计税税率从 3% 跳至 10%，比发 ¥36,000 多发 ¥1,000.00，实得反而少拿 ¥1,410.00！

| 计税方案                         | 工资个税  | 年终奖个税 | 全年总个税 | 全年税后实发 |
| :------------------------------- | :-------- | :--------- | :--------- | :----------- |
| A. 全部单独计税                  | ¥4,280.00 | ¥3,490.00  | ¥7,770.00  | ¥181,230.00  |
| B. 全部并入综合所得              | ¥7,980.00 | ¥0.00      | ¥7,980.00  | ¥181,020.00  |
| C. 最优拆分 (¥36,000单+¥1,000并) | ¥4,380.00 | ¥1,080.00  | ¥5,460.00  | ¥183,540.00  |

★ 推荐方案: 方案 C：最优拆分（部分单独 + 部分并入）
  最优总个税: ¥5,460.00 | 较单独计税省: ¥2,310.00 | 较并入计税省: ¥2,520.00
  💡 拆分红利: 将 ¥36,000 单独计税 + ¥1,000 并入综合所得，比 A/B 整发均多拿回 ¥2,310.00！
```

查看全部 6 档法定年终奖跳档盲区（`node bin/cn2027.mjs bonus --cliffs`）：

| 档位 | 盲区区间 (元) | 安全临界额 | 税率跳档 | 最多倒亏到手 |
| :--- | :--- | :--- | :--- | :--- |
| 第1档 | ¥36,000.01 ~ ¥38,566.67 | ¥36,000 | 3% → 10% | -¥2,310 |
| 第2档 | ¥144,000.01 ~ ¥160,500.00 | ¥144,000 | 10% → 20% | -¥13,200 |
| 第3档 | ¥300,000.01 ~ ¥318,333.33 | ¥300,000 | 20% → 25% | -¥13,750 |
| 第4档 | ¥420,000.01 ~ ¥447,500.00 | ¥420,000 | 25% → 30% | -¥19,250 |
| 第5档 | ¥660,000.01 ~ ¥706,538.46 | ¥660,000 | 30% → 35% | -¥30,250 |
| 第6档 | ¥960,000.01 ~ ¥1,120,000.00 | ¥960,000 | 35% → 45% | -¥88,000 |

---

### 2. `cn2027 roas` — 抖店女装高退货场景：伪保本 `2.14` vs 真实保本 `5.54`（`+159%`）

```text
$ node bin/cn2027.mjs roas --platform douyin --curve

=== 2027 电商真实保本 ROI & 退货率悬崖精算 [抖音小店] ===
SKU: 法式重工针织连衣裙（女装高退货示例）
客单价: ¥199 (¥199.00) | 采购+头程: ¥62.00 | 总退货/退款率: 51.0% [1/(1-r) = 2.04x]

| 核心经营指标                           | 测算结果                             |
| :------------------------------------- | :----------------------------------- |
| 经营状态判定                           | 投流失血红区 (bleeding)              |
| 伪保本 ROAS (忽略退货/运费险/折损)     | 2.14                                 |
| 真实保本 ROAS (计入全链路退货悬崖)     | 5.54 (比伪保本暴涨 +159%)            |
| 广告前单均贡献毛利 / 最高保本 CPA      | ¥35.94 (¥35.94)                      |
| 退货隐性吞噬成本 (沉没物流+货损)       | ¥9.29 / 支付单                       |
| 当前实投 ROAS / 单笔纯付费净利         | ROAS 4.50 -> -¥8.28 / 单 (-4.2%)     |
| 含 15% 自然流混合单均净利 / 月预估净利 | -¥1.65 / 单 -> -¥4,944 / 月 (3000单) |

--- 退货率悬崖曲线（固定当前定价/秒退/仅退款/扣点） ---
| 发货后退货率 | 总退款率 | 1/(1-r)倍数 | 广告前毛利 | 真实保本ROAS | 纯付费单均净利 | 状态         |
| :----------- | :------- | :---------- | :--------- | :----------- | :------------- | :----------- |
| 0%           | 9.0%     | 1.10x       | ¥81.15     | 2.45         | ¥36.93         | 放量绿区     |
| 10%          | 19.0%    | 1.23x       | ¥70.39     | 2.83         | ¥26.16         | 放量绿区     |
| 20%          | 29.0%    | 1.41x       | ¥59.62     | 3.34         | ¥15.40         | 放量绿区     |
| 30%          | 39.0%    | 1.64x       | ¥48.86     | 4.07         | ¥4.64          | 微利临界区   |
| 40%          | 49.0%    | 1.96x       | ¥38.09     | 5.22         | -¥6.13         | 投流失血红区 |
| 50%          | 59.0%    | 2.44x       | ¥27.33     | 7.28         | -¥16.89        | 投流失血红区 |
| 60%          | 69.0%    | 3.23x       | ¥16.57     | 12.01        | -¥27.66        | 投流失血红区 |
```

支持平台列表（`node bin/cn2027.mjs roas --list-platforms`）：`douyin`（抖音小店）、`pdd`（拼多多）、`tmall`（天猫/淘宝）、`tiktok_my`（TikTok 马来）、`tiktok_us`（TikTok 美区）、`tiktok_uk`（TikTok 英区）、`amazon_fba`（Amazon 北美 FBA）。

---

### 3. `cn2027 offer` — 多 Offer 税后现金、双边公积金、真实时薪与谈薪反推

```text
$ node bin/cn2027.mjs offer --compare

=== 2027 春招/跳槽多 Offer 税后总包与真实时薪精算对比 ===

| Offer 名称                             | 税前总包 | 双边公积金 | 全年个税 | 税后现金到手 | 税后总财富 | 真实时薪 |
| :------------------------------------- | :------- | :--------- | :------- | :----------- | :--------- | :------- |
| 现状 / Offer A (上海 25k×14)           | ¥350,000 | ¥42,000    | ¥21,770  | ¥275,730     | ¥317,730   | ¥122.6   |
| 跳槽 / Offer B (上海大厂 32k×16+6万股) | ¥572,000 | ¥92,160    | ¥43,070  | ¥442,530     | ¥534,690   | ¥158.1   |

--- 相对基线 (Offer A) 增量与谈薪底牌倒推 ---
• 跳槽 / Offer B (上海大厂 32k×16+6万股):
  税后现金增量: +¥166,800 (+60.49%) | 税后总财富(含双边公积金)增量: +¥216,960
  跳槽沉没成本 ¥45,000: 3.24 个月回本
  谈薪反推月薪 Base: 持平需 ¥17,500/月 | 净现金+15%需 ¥20,900/月 | 净现金+25%需 ¥23,200/月
```

---

## 作为零依赖 JS / TS 模块引入（Node.js & 浏览器通用）

`src/` 目录下的全部 4 个引擎均不依赖任何 `node:*` 原生模块，可直接用于 Node 服务端、浏览器前端、Electron 或 Edge Runtime：

```js
import {
  analyzeBonusTax,
  analyzeBatchBonusRoster,
  analyzeQ4EcomTaxReconciliation,
  calculateOrderEconomics,
  buildReturnCliffCurve,
  compareOffers,
} from './src/index.mjs';

// 1. 单人年终奖盲区与最优拆分
const bonus = analyzeBonusTax({
  annualSalary: 180000,
  annualBonus: 37000,
  annualSocialFund: 28000,
  annualSpecialDeduction: 24000,
});
console.log(bonus.planOptimalSplit); // { standalonePart: 36000, mergedPart: 1000, totalTax: 5460, ... }

// 2. HR 批量年终奖 6 档盲区扫描（支持 CSV/TSV 直接粘贴）
const batch = analyzeBatchBonusRoster('林晓峰,研发部,240000,37500,36000,24000\n陈思琪,产品部,360000,152000,52000,24000');
console.log(batch.summary.cliffTrapCount, batch.summary.totalSavedVsSeparate);

// 3. Q4 电商多店平台报送净收 vs 开票/申报自查
const recon = analyzeQ4EcomTaxReconciliation({
  taxpayerType: 'small_scale',
  stores: [{ platform: '抖音小店', storeName: '旗舰店', grossSales: 268000, refundAmount: 102000, invoicedAmount: 68000, declaredAmount: 120000 }],
});
console.log(recon.summary.totalUninvoiced, recon.summary.totalDeclaredDiscrepancy);

// 4. 电商保本 ROAS 与退货悬崖
const econ = calculateOrderEconomics({ platform: 'douyin', priceLocal: 199, returnRatePct: 42 });
console.log(econ.metrics.breakevenRoas.toFixed(2)); // "5.54"

// 5. 双 Offer 对比与谈薪倒推
const cmp = compareOffers([
  { id: 'a', name: '现状', city: 'shanghai', monthlySalary: 25000, salaryMonths: 14 },
  { id: 'b', name: '新Offer', city: 'shanghai', monthlySalary: 32000, salaryMonths: 16, supplementaryFundRate: 5, annualEquityValue: 60000 },
]);
console.log(cmp.comparisons[1].reqMonthlyPlus15); // 20900
```

---

## 进阶 Pro 完整离线模板与工作台（面包多微信/支付宝自动发货）

本开源仓库的全部 CLI 与 JS 算法引擎 **永久免费、MIT 开源、无任何功能阉割**。

如果你或你的非技术团队成员需要 **开箱即用的可视化离线工作台、可打印超链接 PDF 手账、多 SKU 7×7 热力排雷矩阵、不跑版 A4 简历生成器、以及零宏原生 Excel/WPS 自动财务表格**，可以选择我们上架在 **面包多** 的完整现货离线套件（微信 / 支付宝付款后自动秒发 ZIP，一次买断永久离线使用，零会员年费、零数据上传）：

> **🔥 超值推荐 · 2027 职场×财务×电商 6合1 全能全家桶 — `¥69.9`（原价 `¥179.4` · 立省 `¥109.5`）**
>
> 一次打包带走以下全部 6 款完整现货离线套件（含《清序 2027》+ 电商 ROI 工作台 +《薪跃 2027》+ 中小企业财务 Excel/WPS 3合1 + 高定述职 PPT 5套50页 + OfflineSheetPro v1.0）：
> 👉 **[前往面包多一键打包获取（¥69.9 微信/支付宝秒发）](https://mbd.pub/o/bread/YZaZmZ1tZg==)**

也可以按需单独获取任意单品：

| Pro 离线套件 | 相比免费 CLI 新增的可视化与现成交付物 | 买断价 | 面包多官方通道 |
| :--- | :--- | :---: | :--- |
| **《清序 2027》超链接手账 + 离线财务看板** | 26 页 GoodNotes/Notability 超链接 PDF（635 跳转点）+ 全年离线记账/52周攒钱/年终奖看板 + 8 页 A4 打印 + 36 枚贴纸 | **¥29.9** | [立即获取 →](https://mbd.pub/o/bread/YZaZmZ1rZg==) |
| **2027 电商全平台利润与保本 ROI 精算工作台** | 7 平台多 SKU 排雷表 + **双维 7×7 红绿灯热力矩阵（定价×退货 / 退货×ROAS）** + 3 套 UTF-8 零乱码 Excel 导入模板 | **¥39.9** | [立即获取 →](https://mbd.pub/o/bread/YZaZmZ1sag==) |
| **《薪跃 2027》ATS 简历排版与多 Offer 精算系统** | 3 套单页 A4 不跑版简历模板（无损导 PDF）+ 离线 JD 关键词体检 + 3 Offer 横评 + 40 例高薪 STAR 量化改写词库 PDF | **¥29.9** | [立即获取 →](https://mbd.pub/o/bread/YZaZmZ1saw==) |
| **2027 中小企业全自动财务表格 3 合 1 (Excel/WPS)** | 流水损益看板 + 2027 新个税全自动工资表 + 进销存周转预警表，100% 纯原生公式零 VBA 宏，Excel/WPS 零报错 | **¥29.9** | [立即获取 →](https://mbd.pub/o/bread/YZaZmZ1sbA==) |
| **2026–2027 高定年终述职与新年规划 PPT (5套50页)** | 高管 / 运营 / 研发 / 财务 / 销售 5 套独立 16:9 原生 `.pptx` + 12 组原生数据图表 *(已含在 ¥69.9 全家桶)* | **¥19.9** | [立即获取 →](https://mbd.pub/o/bread/YZaZmZ1raQ==) |
| **OfflineSheetPro v1.0 离线表格自动化工具箱** | 双击单文件 HTML 断网运行：多表合并去重 + 自动财务对账 + 多币种 SKU 核算 *(已含在 ¥69.9 全家桶)* | **¥29.9** | [立即获取 →](https://mbd.pub/o/bread/YZaZmZ1raw==) |

---

## English Overview

**`cn-2027-finance-career-toolkit`** is a zero-dependency, isomorphic (Node.js >= 20 + Browser ESM) open-source MIT toolkit & CLI (`cn2027`) for three practical Chinese personal-finance, career, and cross-border e-commerce calculations:

- **`cn2027 bonus`** — Exact PRC 2027 7-tier Individual Income Tax (IIT) calculator, all 6 statutory annual-bonus tax cliff ("blind zone") detectors (`¥36,001` through `¥960,001` under MOF/STA Announcement No. 30/2023 valid through Dec 31, 2027), and a mathematically exact global optimal split solver (standalone vs. merged comprehensive income).
- **`Batch HR Year-End Bonus & Q4 E-Commerce Tax Checker`** (`src/batch-yearend-engine.mjs` + Web Tab #4) — 100% browser-local (zero payroll upload) batch CSV/TSV HR roster scanner across all 6 statutory bonus tax cliffs with UTF-8 BOM Excel CSV export, plus an offline multi-store Q4 e-commerce platform tax reconciliation checker (`《互联网平台企业涉税信息报送规定》` gross vs. refund vs. invoiced vs. declared gap, small-scale `¥300k` quarterly & `¥5M` rolling 12-month thresholds).
- **`cn2027 roas`** — Multi-platform e-commerce true breakeven ROAS & return-rate cliff engine (`1 / (1 - r)` dilution + sunk outbound/return logistics, shipping insurance, return damage, refund-only 100% COGS burn, affiliate commissions, VAT & FX loss) with built-in presets for **Douyin, Pinduoduo, Tmall/Taobao, TikTok Shop (MY/US/UK), and Amazon FBA**.
- **`cn2027 offer`** — Multi-offer net-pay & real hourly wage comparator across **9 major Chinese cities** (Beijing, Shanghai, Shenzhen, Hangzhou, Guangzhou, Chengdu, Suzhou, Nanjing, Wuhan) with statutory social security / housing fund caps, supplementary housing fund, sign-on bonus, RSU equity taxation, switching-cost payback months, and a binary-search reverse salary negotiation solver.

Run `npm test` to execute all **24 deterministic unit, CLI & GitHub Pages parity tests** with zero external dependencies. Try the zero-login live web app at **[https://maffiay.github.io/cn-2027-finance-career-toolkit/](https://maffiay.github.io/cn-2027-finance-career-toolkit/)**.

---

## 口径说明与免责声明

- 个税规则依据现行《中华人民共和国个人所得税法》及《财政部 税务总局关于延续实施全年一次性奖金个人所得税政策的公告》（2023 年第 30 号，有效期至 2027 年 12 月 31 日）。
- 城市五险一金基数上下限与平台扣点为 2026–2027 常用参考口径，所有参数均支持命令行或 API 自定义覆盖；测算结果仅供财务与谈薪规划参考，实际扣缴以国家税务总局「个人所得税」App 及各电商平台最终结算账单为准。

## License

[MIT License](./LICENSE) — Copyright (c) 2026 cn-2027-finance-career-toolkit Contributors.
