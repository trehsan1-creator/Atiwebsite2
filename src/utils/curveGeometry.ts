export interface HeroNotchParams {
  width: number;
  height: number;
  outerRadius: number;
  notchWidth: number;
  notchHeight: number;
  notchRadius: number;
}

export interface SteppedFooterParams {
  width: number;
  height: number;
  outerRadius: number;
  leftTabWidth: number;
  stepDropHeight: number;
  sCurveWidth: number;
  tension: number;
}

export interface CardCornerNotchParams {
  width: number;
  height: number;
  outerRadius: number;
  notchWidth: number;
  notchHeight: number;
  notchRadius: number;
  corner?: 'top-left' | 'top-right';
}

export interface FleetRoiInput {
  vehicleCount: number;
  dailyKmPerVehicle: number;
  fleetType: 'light' | 'semi-heavy' | 'heavy';
}

export interface FleetRoiResult {
  monthlyDistanceKm: number;
  monthlyFuelSavedLiters: number;
  monthlyFuelSavingsToman: number;
  monthlyMaintenanceSavingsToman: number;
  totalMonthlySavingsToman: number;
  totalAnnualSavingsMillionToman: number;
  paybackDays: number;
  efficiencyImprovementPercent: number;
}

/**
 * Converts English digits to Persian digits for authentic RTL UI rendering.
 */
export function toPersianDigits(input: number | string): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(input).replace(/\d/g, (d) => persianDigits[Number(d)]);
}

/**
 * Formats a number with comma separators and Persian digits.
 */
export function formatPersianNumber(num: number): string {
  const rounded = Math.round(num);
  const withCommas = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '،');
  return toPersianDigits(withCommas);
}

/**
 * Pure deterministic ROI & Fuel Savings calculator for fleet management.
 */
export function calculateFleetRoi(input: FleetRoiInput): FleetRoiResult {
  const count = Math.max(1, Math.min(2000, Math.round(input.vehicleCount)));
  const dailyKm = Math.max(10, Math.min(1500, Math.round(input.dailyKmPerVehicle)));

  // Baseline consumption (liters per 100km), fuel & operational cost per liter, and maintenance factor
  const profile = {
    light: {
      litersPer100Km: 10.5,
      fuelSavingsRate: 0.18,
      operationalCostPerLiterToman: 18500, // Includes fuel, route waste, unauthorized usage
      maintenancePerKmToman: 420,
      hardwareCostPerUnitToman: 4200000,
      efficiencyPercent: 18,
    },
    'semi-heavy': {
      litersPer100Km: 19.0,
      fuelSavingsRate: 0.21,
      operationalCostPerLiterToman: 22000,
      maintenancePerKmToman: 780,
      hardwareCostPerUnitToman: 5400000,
      efficiencyPercent: 21,
    },
    heavy: {
      litersPer100Km: 34.0,
      fuelSavingsRate: 0.24,
      operationalCostPerLiterToman: 26500,
      maintenancePerKmToman: 1250,
      hardwareCostPerUnitToman: 6800000,
      efficiencyPercent: 24,
    },
  }[input.fleetType];

  const workingDaysPerMonth = 26;
  const monthlyDistanceKm = count * dailyKm * workingDaysPerMonth;
  const totalMonthlyFuelLiters = (monthlyDistanceKm / 100) * profile.litersPer100Km;
  const monthlyFuelSavedLiters = Math.round(totalMonthlyFuelLiters * profile.fuelSavingsRate);

  const monthlyFuelSavingsToman = Math.round(
    monthlyFuelSavedLiters * profile.operationalCostPerLiterToman
  );
  // Route optimization reduces idle & unauthorized mileage by ~14%
  const reducedWasteKm = monthlyDistanceKm * 0.14;
  const monthlyMaintenanceSavingsToman = Math.round(
    reducedWasteKm * profile.maintenancePerKmToman
  );

  const totalMonthlySavingsToman = monthlyFuelSavingsToman + monthlyMaintenanceSavingsToman;
  const totalAnnualSavingsMillionToman =
    Math.round(((totalMonthlySavingsToman * 12) / 1_000_000) * 10) / 10;

  const totalHardwareInvestment = count * profile.hardwareCostPerUnitToman;
  const dailySavings = Math.max(1, totalMonthlySavingsToman / 30);
  const paybackDays = Math.max(12, Math.min(180, Math.round(totalHardwareInvestment / dailySavings)));

  return {
    monthlyDistanceKm,
    monthlyFuelSavedLiters,
    monthlyFuelSavingsToman,
    monthlyMaintenanceSavingsToman,
    totalMonthlySavingsToman,
    totalAnnualSavingsMillionToman,
    paybackDays,
    efficiencyImprovementPercent: profile.efficiencyPercent,
  };
}

/**
 * Generates the exact SVG path for the EtemadVam Hero Container with its
 * signature Top-Right Inverted/Concave Logo Cutout Notch.
 */
export function generateHeroNotchPath(params: HeroNotchParams): string {
  const W = Math.max(320, Math.round(params.width));
  const H = Math.max(240, Math.round(params.height));
  const R = Math.max(0, Math.min(params.outerRadius, Math.floor(Math.min(W, H) / 4)));

  if (params.notchWidth <= 0 || params.notchHeight <= 0) {
    return [
      `M 0 ${R}`,
      `A ${R} ${R} 0 0 1 ${R} 0`,
      `L ${W - R} 0`,
      `A ${R} ${R} 0 0 1 ${W} ${R}`,
      `L ${W} ${H - R}`,
      `A ${R} ${R} 0 0 1 ${W - R} ${H}`,
      `L ${R} ${H}`,
      `A ${R} ${R} 0 0 1 0 ${H - R}`,
      'Z',
    ].join(' ');
  }

  // Clamp notch dimensions safely within the container
  const Nw = Math.max(80, Math.min(params.notchWidth, W - R * 2 - 40));
  const Nh = Math.max(40, Math.min(params.notchHeight, H - R * 2 - 40));

  // Clamp notch fillet radius so vertical and horizontal segments never invert
  const maxRn = Math.min(Math.floor(Nh / 2), Math.floor(Nw / 2));
  const Rn = Math.max(8, Math.min(params.notchRadius, maxRn));

  const xNotchStart = W - Nw;

  return [
    // Start below top-left corner
    `M 0 ${R}`,
    // 1. Top-Left convex corner
    `A ${R} ${R} 0 0 1 ${R} 0`,
    // 2. Top edge going right to the start of the notch entry fillet
    `L ${xNotchStart - Rn} 0`,
    // 3. Notch top-left CONVEX arc (turning from right to down)
    `A ${Rn} ${Rn} 0 0 1 ${xNotchStart} ${Rn}`,
    // 4. Vertical drop inside the notch
    `L ${xNotchStart} ${Nh - Rn}`,
    // 5. Notch inner CONCAVE / INVERTED arc (turning from down to right, sweep-flag = 0!)
    `A ${Rn} ${Rn} 0 0 0 ${xNotchStart + Rn} ${Nh}`,
    // 6. Horizontal floor under the top-right logo
    `L ${W - Rn} ${Nh}`,
    // 7. Notch bottom-right CONVEX arc (turning from right to down onto the right edge)
    `A ${Rn} ${Rn} 0 0 1 ${W} ${Nh + Rn}`,
    // 8. Right edge going down to bottom-right corner
    `L ${W} ${H - R}`,
    // 9. Bottom-Right convex corner
    `A ${R} ${R} 0 0 1 ${W - R} ${H}`,
    // 10. Bottom edge going left
    `L ${R} ${H}`,
    // 11. Bottom-Left convex corner
    `A ${R} ${R} 0 0 1 0 ${H - R}`,
    'Z',
  ].join(' ');
}

/**
 * Generates an SVG path for Product Cards & Feature Containers with a
 * signature Top-Left or Top-Right Concave Corner Cutout (propagating the hero motif).
 */
export function generateCardCornerNotchPath(params: CardCornerNotchParams): string {
  const W = Math.max(180, Math.round(params.width));
  const H = Math.max(120, Math.round(params.height));
  const R = Math.max(8, Math.min(params.outerRadius, Math.floor(Math.min(W, H) / 4)));
  const Nw = Math.max(60, Math.min(params.notchWidth, W - R * 2 - 20));
  const Nh = Math.max(28, Math.min(params.notchHeight, H - R * 2 - 20));
  const Rn = Math.max(6, Math.min(params.notchRadius, Math.floor(Math.min(Nw, Nh) / 2)));

  if (params.corner === 'top-right') {
    return generateHeroNotchPath({
      width: W,
      height: H,
      outerRadius: R,
      notchWidth: Nw,
      notchHeight: Nh,
      notchRadius: Rn,
    });
  }

  // Top-Left Concave Notch (clockwise path)
  return [
    // Start on left edge below the notch exit fillet
    `M 0 ${Nh + Rn}`,
    // 1. Convex arc turning from up to right onto the notch floor
    `A ${Rn} ${Rn} 0 0 1 ${Rn} ${Nh}`,
    // 2. Horizontal floor of the top-left notch going right
    `L ${Nw - Rn} ${Nh}`,
    // 3. CONCAVE / INVERTED arc turning from right to up (sweep-flag = 0)
    `A ${Rn} ${Rn} 0 0 0 ${Nw} ${Nh - Rn}`,
    // 4. Vertical wall going up to top edge fillet
    `L ${Nw} ${Rn}`,
    // 5. Convex arc turning from up to right onto the top edge
    `A ${Rn} ${Rn} 0 0 1 ${Nw + Rn} 0`,
    // 6. Top edge to top-right corner
    `L ${W - R} 0`,
    `A ${R} ${R} 0 0 1 ${W} ${R}`,
    // 7. Right edge to bottom-right corner
    `L ${W} ${H - R}`,
    `A ${R} ${R} 0 0 1 ${W - R} ${H}`,
    // 8. Bottom edge to bottom-left corner
    `L ${R} ${H}`,
    `A ${R} ${R} 0 0 1 0 ${H - R}`,
    'Z',
  ].join(' ');
}

/**
 * Generates the exact SVG path for the EtemadVam Footer Container with its
 * signature Top-Left Elevated Tab and Smooth S-Curve Step Transition.
 */
export function generateSteppedFooterPath(params: SteppedFooterParams): string {
  const W = Math.max(320, Math.round(params.width));
  const H = Math.max(96, Math.round(params.height));
  const R = Math.max(8, Math.min(params.outerRadius, Math.floor(H / 3)));

  const drop = Math.max(0, Math.min(params.stepDropHeight, Math.floor(H / 3)));
  const tabW = Math.max(R + 40, Math.min(params.leftTabWidth, W - R * 2 - 100));
  const sWidth = Math.max(24, Math.min(params.sCurveWidth, W - tabW - R - 20));
  const tension = Math.max(0.25, Math.min(0.75, params.tension));

  const cp1x = Math.round((tabW + sWidth * tension) * 10) / 10;
  const cp2x = Math.round((tabW + sWidth * (1 - tension)) * 10) / 10;
  const endX = tabW + sWidth;

  return [
    `M 0 ${R}`,
    `A ${R} ${R} 0 0 1 ${R} 0`,
    `L ${tabW} 0`,
    `C ${cp1x} 0, ${cp2x} ${drop}, ${endX} ${drop}`,
    `L ${W - R} ${drop}`,
    `A ${R} ${R} 0 0 1 ${W} ${drop + R}`,
    `L ${W} ${H - R}`,
    `A ${R} ${R} 0 0 1 ${W - R} ${H}`,
    `L ${R} ${H}`,
    `A ${R} ${R} 0 0 1 0 ${H - R}`,
    'Z',
  ].join(' ');
}

/**
 * Generates the interlocking SVG path for the Dark KPI Stats Banner right above the Footer.
 */
export function generateInterlockingStatsPath(params: SteppedFooterParams): string {
  const W = Math.max(320, Math.round(params.width));
  const H = Math.max(120, Math.round(params.height));
  const R = Math.max(8, Math.min(params.outerRadius, Math.floor(H / 3)));

  const drop = Math.max(0, Math.min(params.stepDropHeight, Math.floor(H / 4)));
  const tabW = Math.max(R + 40, Math.min(params.leftTabWidth, W - R * 2 - 100));
  const sWidth = Math.max(24, Math.min(params.sCurveWidth, W - tabW - R - 20));
  const tension = Math.max(0.25, Math.min(0.75, params.tension));

  const cp1x = Math.round((tabW + sWidth * tension) * 10) / 10;
  const cp2x = Math.round((tabW + sWidth * (1 - tension)) * 10) / 10;
  const endX = tabW + sWidth;
  const leftBottomY = H - drop;

  return [
    `M 0 ${R}`,
    `A ${R} ${R} 0 0 1 ${R} 0`,
    `L ${W - R} 0`,
    `A ${R} ${R} 0 0 1 ${W} ${R}`,
    `L ${W} ${H - R}`,
    `A ${R} ${R} 0 0 1 ${W - R} ${H}`,
    `L ${endX} ${H}`,
    `C ${cp2x} ${H}, ${cp1x} ${leftBottomY}, ${tabW} ${leftBottomY}`,
    `L ${R} ${leftBottomY}`,
    `A ${R} ${R} 0 0 1 0 ${leftBottomY - R}`,
    'Z',
  ].join(' ');
}

/**
 * Generates ready-to-use React + SVG component code for developers to copy from the Design System.
 */
export function generateReactCurveSnippet(
  heroParams: HeroNotchParams,
  footerParams: SteppedFooterParams
): string {
  const sampleHeroPath = generateHeroNotchPath(heroParams);
  const sampleFooterPath = generateSteppedFooterPath(footerParams);
  const sampleCardPath = generateCardCornerNotchPath({
    width: 380,
    height: 220,
    outerRadius: 24,
    notchWidth: 135,
    notchHeight: 42,
    notchRadius: 18,
    corner: 'top-left',
  });

  return `// EtemadVam Curved Container Geometry (Exact SVG Arc & S-Curve Engine)
// Outer Radius: ${heroParams.outerRadius}px | Notch: ${heroParams.notchWidth}x${heroParams.notchHeight}px (R=${heroParams.notchRadius}px)

export const HERO_NOTCH_PATH = "${sampleHeroPath}";

export const PRODUCT_CARD_NOTCH_PATH = "${sampleCardPath}";

export const STEPPED_FOOTER_PATH = "${sampleFooterPath}";

export function CurvedHeroSurface({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full overflow-hidden">
      <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
        <defs>
          <linearGradient id="petrolHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#163140" />
            <stop offset="50%" stopColor="#0E202B" />
            <stop offset="100%" stopColor="#09151D" />
          </linearGradient>
        </defs>
        <path d={HERO_NOTCH_PATH} fill="url(#petrolHeroGrad)" />
      </svg>
      <div className="relative z-10">{children}</div>
    </div>
  );
}`;
}

export interface ColorToken {
  id: string;
  nameFa: string;
  nameEn: string;
  hex: string;
  rgb: string;
  cssVar: string;
  roleFa: string;
  usage: string;
  contrastOnWhite: string;
  isDark: boolean;
}

export const ETEMADVAM_COLOR_TOKENS: ColorToken[] = [
  {
    id: 'petrol-950',
    nameFa: 'سرمه‌ای نفتی عمیق (پس‌زمینه فوتر و بنر آمار)',
    nameEn: 'Deep Petrol Obsidian',
    hex: '#0A161E',
    rgb: 'rgb(10, 22, 30)',
    cssVar: '--ds-petrol-950',
    roleFa: 'سطوح تیره اصلی و فوتر پله‌ای',
    usage: 'bg-[#0A161E]',
    contrastOnWhite: '17.8:1 (AAA)',
    isDark: true,
  },
  {
    id: 'petrol-900',
    nameFa: 'نفتی تیره (بدنه اصلی هیرو)',
    nameEn: 'Petrol Navy Core',
    hex: '#0E1F2A',
    rgb: 'rgb(14, 31, 42)',
    cssVar: '--ds-petrol-900',
    roleFa: 'پس‌زمینه کانتینر منحنی هیرو و دکمه‌های تیره',
    usage: 'bg-[#0E1F2A]',
    contrastOnWhite: '15.9:1 (AAA)',
    isDark: true,
  },
  {
    id: 'petrol-700',
    nameFa: 'آبی نفتی روشن (هایلایت گرادینت چپ هیرو)',
    nameEn: 'Elevated Slate Teal',
    hex: '#1C3A4B',
    rgb: 'rgb(28, 58, 75)',
    cssVar: '--ds-petrol-700',
    roleFa: 'نورپردازی شعاعی پشت پلتفرم ایزومتریک سه‌بعدی',
    usage: 'from-[#1C3A4B]',
    contrastOnWhite: '11.2:1 (AAA)',
    isDark: true,
  },
  {
    id: 'orange-500',
    nameFa: 'نارنجی راهداری و ردیابی (اکسنت اصلی برند)',
    nameEn: 'Signal GPS Orange',
    hex: '#F26422',
    rgb: 'rgb(242, 100, 34)',
    cssVar: '--ds-orange-500',
    roleFa: 'دکمه‌های CTA اصلی، کلمه GPS، پین‌های نقشه و نشانگر فعال',
    usage: 'bg-[#F26422] text-[#F26422]',
    contrastOnWhite: '3.4:1 (AA Large)',
    isDark: false,
  },
  {
    id: 'orange-400',
    nameFa: 'نارنجی درخشان (هاور و گرادینت دکمه)',
    nameEn: 'Luminous Amber Accent',
    hex: '#FF7B3D',
    rgb: 'rgb(255, 123, 61)',
    cssVar: '--ds-orange-400',
    roleFa: 'گرادینت دکمه درخواست دمو و هاله پین‌های موقعیت‌یاب',
    usage: 'from-[#FF7B3D] to-[#F26422]',
    contrastOnWhite: '2.8:1 (Accent)',
    isDark: false,
  },
  {
    id: 'teal-500',
    nameFa: 'آبی فیروزه‌ای تله‌متری (آیکون‌های دو رنگ)',
    nameEn: 'Telemetry Cyan Blue',
    hex: '#1E88A8',
    rgb: 'rgb(30, 136, 168)',
    cssVar: '--ds-teal-500',
    roleFa: 'آیکون‌های شبکه امکانات، نمودارهای خطی و مسیرهای نقشه',
    usage: 'text-[#1E88A8]',
    contrastOnWhite: '4.1:1 (AA)',
    isDark: true,
  },
  {
    id: 'canvas-bg',
    nameFa: 'خاکستری یخی روشن (بوم اصلی صفحه)',
    nameEn: 'Cool Alabaster Canvas',
    hex: '#EFF2F6',
    rgb: 'rgb(239, 242, 246)',
    cssVar: '--ds-canvas-bg',
    roleFa: 'پس‌زمینه کلی صفحه که برش منحنی لوگو در آن قرار می‌گیرد',
    usage: 'bg-[#EFF2F6]',
    contrastOnWhite: '1.1:1 (Surface)',
    isDark: false,
  },
  {
    id: 'neumorphic-card',
    nameFa: 'سفید نئومورفیک (کارت‌های امکانات و نوار ویژگی‌ها)',
    nameEn: 'Soft Neumorphic Frost',
    hex: '#F7F9FC',
    rgb: 'rgb(247, 249, 252)',
    cssVar: '--ds-canvas-elevated',
    roleFa: 'کارت‌های شبکه ۲×۲ و نوار افقی ۵ ویژگی زیر هیرو',
    usage: 'bg-[#F7F9FC]',
    contrastOnWhite: '1.04:1 (Surface)',
    isDark: false,
  },
];

export interface AfProductItem {
  id: string;
  seriesCode: string;
  name: string;
  tag: string;
  desc: string;
  inputs: string[];
  enables: string[];
  note: string;
  accentColor: 'orange' | 'teal' | 'navy';
}

/**
 * Exact Hardware Catalog from reference website (src/products.js - window.AF_PRODUCTS)
 */
export const AF_PRODUCTS: AfProductItem[] = [
  {
    id: 'fleet-acc-series',
    seriesCode: 'Fleet ACC Series',
    name: 'ردیاب سازمانی کلاس تله‌متری و سوئیچ',
    tag: 'ناوگان سازمانی و توزیع',
    desc: 'مناسب خودروهای توزیع، ون‌ها و ناوگان خدماتی؛ مجهز به ورودی سوئیچ (ACC)، تله‌متری ولتاژ و حافظه آفلاین.',
    inputs: [
      'GPS / GLONASS + SIM',
      'ورودی سوئیچ (ACC)',
      'تله‌متری ولتاژ نقطه',
      'باتری پشتیبان داخلی',
    ],
    enables: [
      'نقشه زنده و وضعیت اتصال سیم‌کارت',
      'شاخص «دستگاه‌های روشن» در داشبورد',
      'اعلان روشن/خاموش شدن سوئیچ و سرعت غیرمجاز',
      'گزارش پیمایش با نمایش ولتاژ نقطه و حذف پرش GPS',
      'گزارش روزانه و عملکرد چنددستگاهی (ساعت کارکرد موتور)',
      'گزارش سفر، توقف، محدوده و نقشه حرارتی با خروجی Excel',
    ],
    note: 'ثبت در MyFarzam با شناسه IMEI، شمارهٔ سیم‌کارت و انتخاب مدل از منوی افزودن دستگاه.',
    accentColor: 'orange',
  },
  {
    id: 'cold-chain-fuel-series',
    seriesCode: 'Cold-Chain & Fuel I/O Series',
    name: 'ردیاب صنعتی سنسورمحور',
    tag: 'زنجیره سرد و ترانزیت (سنسوردار)',
    desc: 'ویژه کامیون‌های یخچالی، حمل دارو و ماشین‌آلات سنگین؛ پشتیبانی از سنسور دما، سنسور سوخت و ورودی ACC.',
    inputs: [
      'GPS / GLONASS + SIM',
      'درگاه سنسور دما',
      'ورودی سنسور سوخت',
      'ورودی سوئیچ (ACC) + ولتاژ',
    ],
    enables: [
      'گزارش اختصاصی «تاریخچه دما» برای زنجیره سرد',
      'تشخیص رویداد «نشت سوخت» در گزارش رویدادها',
      'ستون «مصرف سوخت» در گزارش روزانه و عملکرد',
      'گزارش‌های پیمایش، سفر، توقف، محدوده و نقشه حرارتی با خروجی Excel',
    ],
    note: 'مناسب ناوگان سبک و سنگین (مدار تغذیه صنعتی) با حافظه آفلاین بالا برای جاده‌های ترانزیتی.',
    accentColor: 'teal',
  },
  {
    id: 'compact-vehicle-series',
    seriesCode: 'Compact Vehicle Series',
    name: 'ردیاب خودروی شخصی و پایش پایه',
    tag: 'خودروی شخصی و پایه',
    desc: 'طراحی فشرده با نصب مخفی و باتری پشتیبان برای حفاظت از خودروهای سواری شخصی و پایش تک‌دارایی.',
    inputs: [
      'GPS / GLONASS + SIM',
      'ورودی سوئیچ (ACC)',
      'تشخیص حرکت و توقف',
      'باتری پشتیبان',
    ],
    enables: [
      'موقعیت لحظه‌ای خودرو در پنل وب و موبایل',
      'اعلان فوری روشن شدن خودرو، شروع حرکت و توقف',
      'گزارش پیمایش، سفرهای روزانه و مکان‌های توقف',
      'یادآور سرویس‌های دوره‌ای و سررسید اشتراک',
    ],
    note: 'سازگار با اشتراک شخصی و پایه در سامانه MyFarzam.',
    accentColor: 'navy',
  },
];

export interface HardwareMatrixRow {
  hardwareOrSensor: string;
  myFarzamCapabilities: string;
  compatibleTag: string;
  filterCategory?: string;
}

/**
 * Exact 8-row Hardware-to-MyFarzam Compatibility Matrix from reference hardware.html (#ch-matrix)
 */
export const HARDWARE_SOFTWARE_MATRIX: HardwareMatrixRow[] = [
  {
    hardwareOrSensor: 'ردیاب GPS دارای شناسه IMEI/ID',
    myFarzamCapabilities:
      'ثبت دستگاه در حساب، نقشه زنده، تازگی آخرین موقعیت، گزارش‌های پیمایش، سفر، توقف، محدوده و نقشه حرارتی',
    compatibleTag: 'همه مدل‌ها',
    filterCategory: '',
  },
  {
    hardwareOrSensor: 'سیم‌کارت مخابراتی ردیاب (Cellular SIM)',
    myFarzamCapabilities:
      'ثبت شماره سیم‌کارت در مخزن دستگاه‌ها، وضعیت اتصال، زمان آخرین اتصال و اعلان سیستمی «عدم دریافت داده جدید»',
    compatibleTag: 'همه مدل‌ها',
    filterCategory: '',
  },
  {
    hardwareOrSensor: 'ورودی سوئیچ و برق خودرو (Ignition / ACC)',
    myFarzamCapabilities:
      'شاخص KPI «دستگاه‌های روشن» در داشبورد، اعلان‌های روشن/خاموش شدن سوئیچ، و فیلدهای مدت روشن بودن موتور در گزارش روزانه و عملکرد',
    compatibleTag: 'مدل‌های ACCدار',
    filterCategory: '',
  },
  {
    hardwareOrSensor: 'تله‌متری حرکت و سرعت (Motion & Speed)',
    myFarzamCapabilities:
      'شاخص KPI «در حال حرکت»، اعلان شروع حرکت/توقف/سرعت غیرمجاز، نمودارهای سرعت داشبورد و گزارش‌های پیمایش/سفر/روزانه/عملکرد/توقف',
    compatibleTag: 'همه مدل‌ها',
    filterCategory: '',
  },
  {
    hardwareOrSensor: 'تله‌متری ولتاژ و تغذیه (Voltage Telemetry)',
    myFarzamCapabilities:
      'گزینه انتخابی «نمایش ولتاژ نقطه (Include point voltage)» در بازسازی مسیر گزارش پیمایش',
    compatibleTag: 'مدل‌های سازمانی',
    filterCategory: 'ناوگان سازمانی و توزیع',
  },
  {
    hardwareOrSensor: 'سنسور دما یا ردیاب مجهز به درگاه دما',
    myFarzamCapabilities:
      'فعال‌سازی کامل «گزارش دما (Temperature Report)» با جدول زمان و دما برای پایش زنجیره سرد و محیط',
    compatibleTag: 'مدل‌های زنجیره سرد',
    filterCategory: 'زنجیره سرد و ترانزیت (سنسوردار)',
  },
  {
    hardwareOrSensor: 'سنسور سوخت یا محاسبه‌گر سازگار سوخت',
    myFarzamCapabilities:
      'فعال‌سازی فیلتر رویداد «نشت سوخت (Fuel leak)» در گزارش رویداد و ستون «مصرف سوخت» در گزارش روزانه و گزارش عملکرد',
    compatibleTag: 'مدل‌های سنسورمحور',
    filterCategory: 'زنجیره سرد و ترانزیت (سنسوردار)',
  },
  {
    hardwareOrSensor: 'هندسه محدوده (در نرم‌افزار) + GPS ردیاب',
    myFarzamCapabilities:
      'تشخیص رویدادهای «ورود به محدوده» و «خروج از محدوده» و تولید «گزارش محدوده (Geofence Report)» در ساعات کاری',
    compatibleTag: 'همه مدل‌ها',
    filterCategory: '',
  },
];

export interface TelemetryUnitData {
  id: '0' | '1' | '2';
  tabLabel: string;
  title: string;
  status: string;
  coords: string;
  speed: string;
  distance: string;
  signal: string;
  route: string;
  geofence: [number, number, number];
  start: [number, number];
  end: [number, number];
  pin: [number, number];
}

/**
 * Exact 3 Live Telemetry Units from reference presentation.js (UNITS)
 */
export const TELEMETRY_UNITS: TelemetryUnitData[] = [
  {
    id: '0',
    tabLabel: 'واحد ۱۰۴ · نیشابور (محسن واعظیان)',
    title: 'واحد ۱۰۴ · نیشابور (محسن واعظیان)',
    status: 'روشن - در حال حرکت',
    coords: '36.2133° N, 58.7958° E (نیشابور)',
    speed: '۱۱ کیلومتر بر ساعت',
    distance: '۳۷۹ کیلومتر',
    signal: 'GPS و GSM متصل · ولتاژ ۱۴.۵V',
    route: 'M 78 286 C 178 286, 232 142, 350 168 C 452 190, 508 108, 604 108',
    geofence: [350, 190, 112],
    start: [78, 286],
    end: [604, 108],
    pin: [350, 168],
  },
  {
    id: '1',
    tabLabel: 'واحد ۲۰۸ · حلقه مرکزی',
    title: 'واحد ۲۰۸ · حلقه مرکزی',
    status: 'توقف در ایستگاه مجاز',
    coords: '35.6997° N, 51.4043° E',
    speed: '۰ کیلومتر بر ساعت (متوقف)',
    distance: '۹۶.۴ کیلومتر',
    signal: '۱۴ ماهواره متصل · عالی',
    route: 'M 105 98 C 215 118, 260 238, 392 224 C 488 214, 526 268, 592 284',
    geofence: [392, 220, 98],
    start: [105, 98],
    end: [592, 284],
    pin: [392, 224],
  },
  {
    id: '2',
    tabLabel: 'واحد ۳۱۲ · محور جنوبی',
    title: 'واحد ۳۱۲ · محور جنوبی',
    status: 'در مسیر ترانزیت',
    coords: '35.5819° N, 51.4820° E',
    speed: '۸۴ کیلومتر بر ساعت',
    distance: '۲۸۹.۰ کیلومتر',
    signal: '۱۱ ماهواره متصل · پایدار',
    route: 'M 64 308 C 190 296, 290 198, 430 144 C 508 114, 558 102, 616 92',
    geofence: [446, 148, 106],
    start: [64, 308],
    end: [616, 92],
    pin: [484, 126],
  },
];

/**
 * Pure helper to filter AF_PRODUCTS by category tag.
 */
export function filterAfProductsByTag(tag: string): AfProductItem[] {
  if (!tag || tag === 'همه کلاس‌ها') {
    return AF_PRODUCTS;
  }
  return AF_PRODUCTS.filter((p) => p.tag === tag);
}

export type ProductionPageId = 'home' | 'hardware' | 'software' | 'company' | 'contact';

export interface SitePageMetaItem {
  id: ProductionPageId;
  label: string;
  shortTitle: string;
  path: string;
  breadcrumb: string;
}

export const SITE_PAGE_META: Record<ProductionPageId, SitePageMetaItem> = {
  home: {
    id: 'home',
    label: 'خانه',
    shortTitle: 'صفحه اصلی و معرفی راهکار جامع',
    path: '/',
    breadcrumb: 'خانه',
  },
  hardware: {
    id: 'hardware',
    label: 'سخت‌افزار',
    shortTitle: 'کاتالوگ ردیاب‌های GPS و سنسورهای صنعتی',
    path: '/hardware',
    breadcrumb: 'سخت‌افزار و تله‌متری',
  },
  software: {
    id: 'software',
    label: 'نرم‌افزار',
    shortTitle: 'پلتفرم مدیریت ناوگان MyFarzam و ۹ گزارش تحلیلی',
    path: '/software',
    breadcrumb: 'نرم‌افزار MyFarzam',
  },
  company: {
    id: 'company',
    label: 'شرکت',
    shortTitle: 'درباره آتی‌فرزام و فرآیند استقرار سازمانی',
    path: '/company',
    breadcrumb: 'درباره شرکت و فرآیند استقرار',
  },
  contact: {
    id: 'contact',
    label: 'تماس',
    shortTitle: 'درخواست دمو، استعلام قیمت و پشتیبانی فنی',
    path: '/contact',
    breadcrumb: 'تماس و استعلام قیمت',
  },
};

/**
 * Resolves the active production page ID from a URL pathname, search query, or hash.
 */
export function resolveSitePageFromLocation(
  pathname: string,
  search: string = '',
  hash: string = ''
): ProductionPageId {
  const params = new URLSearchParams(search);
  const pageParam = params.get('page')?.toLowerCase().trim();
  if (
    pageParam === 'home' ||
    pageParam === 'hardware' ||
    pageParam === 'software' ||
    pageParam === 'company' ||
    pageParam === 'contact'
  ) {
    return pageParam;
  }

  const cleanPath = pathname.toLowerCase().replace(/\/+$/, '');
  if (
    cleanPath === '/hardware' ||
    cleanPath.startsWith('/hardware/') ||
    cleanPath.endsWith('/hardware') ||
    cleanPath.endsWith('/hardware.html')
  ) {
    return 'hardware';
  }
  if (cleanPath.endsWith('/software') || cleanPath.endsWith('/software.html')) {
    return 'software';
  }
  if (cleanPath.endsWith('/company') || cleanPath.endsWith('/company.html')) {
    return 'company';
  }
  if (cleanPath.endsWith('/contact') || cleanPath.endsWith('/contact.html')) {
    return 'contact';
  }

  const cleanHash = hash.replace(/^#\/?/, '').toLowerCase().trim();
  if (cleanHash === 'hardware' || cleanHash.startsWith('hardware/')) {
    return 'hardware';
  }
  if (
    cleanHash === 'software' ||
    cleanHash === 'company' ||
    cleanHash === 'contact' ||
    cleanHash === 'home'
  ) {
    return cleanHash;
  }

  return 'home';
}

/**
 * Resolves an optional hardware product slug from /hardware/<productId>, ?product=<id>, or #hardware/<id>.
 */
export function resolveHardwareProductFromLocation(
  pathname: string,
  search: string = '',
  hash: string = ''
): string | null {
  const params = new URLSearchParams(search);
  const productParam = params.get('product')?.trim();
  if (productParam) {
    return productParam;
  }

  const cleanPath = pathname.replace(/\/+$/, '');
  const hwMatch = cleanPath.match(/\/hardware\/([^/]+)$/i);
  if (hwMatch && hwMatch[1]) {
    return decodeURIComponent(hwMatch[1]);
  }

  const cleanHash = hash.replace(/^#\/?/, '').trim();
  const hashMatch = cleanHash.match(/^hardware\/([^/]+)$/i);
  if (hashMatch && hashMatch[1]) {
    return decodeURIComponent(hashMatch[1]);
  }

  return null;
}


