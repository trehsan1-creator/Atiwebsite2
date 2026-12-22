import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Zap,
  Cpu,
  Satellite,
  BatteryCharging,
  Radio,
  Thermometer,
  Fuel,
  ShieldCheck,
  Activity,
  Wifi,
  Layers,
  PhoneCall,
  ChevronDown,
  Info,
} from 'lucide-react';
import { SitePageId } from './CurvedHeroSection';
import { HeroNotchParams } from '../utils/curveGeometry';
import { HARDWARE_PRODUCTS } from '../lib/products';
import { mergeContent } from '../lib/content';
import { ProductGallery } from './ProductGallery';
import { SubPageCurvedHeader } from './SubPageCurvedHeader';

export interface ProductDetailData {
  id: string;
  seriesCode: string;
  name: string;
  datasheetTitle?: string;
  tag: string;
  accent: 'orange' | 'teal' | 'navy';
  accentHex: string;
  glowColor: string;
  tagBg: string;
  tagText: string;
  tagBorder: string;
  image: string;
  tagline: string;
  description: string;
  targetAudience: string;
  quickSpecs: Array<{
    label: string;
    value: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
  detailedSpecs: {
    physical: Array<{ label: string; value: string }>;
    gnss: Array<{ label: string; value: string }>;
    cellular: Array<{ label: string; value: string }>;
    electrical: Array<{ label: string; value: string }>;
    sensors: Array<{ label: string; value: string }>;
  };
  specSections?: Array<{
    title: string;
    rows: Array<{ label: string; value: string }>;
  }>;
  wiringTable?: {
    title: string;
    headers: string[];
    rows: string[][];
  };
  footnotes?: string[];
  datasheetPdfUrl?: string;
  datasheetFileName?: string;
  myFarzamFeatures: Array<{
    title: string;
    description: string;
    reportName: string;
  }>;
  faqs: Array<{
    q: string;
    a: string;
  }>;
}

export const PRODUCT_DETAILS_DATABASE: Record<string, ProductDetailData> = {
  'fleet-acc-series': {
    ...HARDWARE_PRODUCTS['fleet-acc-series'],
    datasheetTitle: 'مشخصات فنی Teltonika FMB202',
    datasheetPdfUrl: '/datasheets/Teltonika-FMB202-Specs.pdf',
    datasheetFileName: 'Teltonika-FMB202-Specs.pdf',
    tag: 'سازمانی و توزیع',
    accent: 'orange',
    accentHex: '#F26422',
    glowColor: 'rgba(242, 100, 34, 0.3)',
    tagBg: 'bg-[#F26422]',
    tagText: 'text-white',
    tagBorder: 'border-[#F26422]',
    tagline: 'ردیاب ضدآب 2G با آنتن داخلی GNSS/GSM، بلوتوث و باتری پشتیبان Ni-MH',
    description:
      'مدل Teltonika FMB202 پرچمدار سخت‌افزارهای ضدآب و مقاوم آتی‌فرزام برای مدیریت ناوگان سازمانی و توزیع است.',
    targetAudience: 'شرکت‌های توزیع و پخش مویرگی، ناوگان امدادی، خودروهای شرکتی و موتورسیکلت‌های عملیاتی',
    quickSpecs: [
      {
        label: 'دامنه ولتاژ کاری',
        value: '6–30 V DC',
        sub: 'با محافظت اضافه‌ولتاژ',
        icon: Zap,
      },
      {
        label: 'حافظه داخلی',
        value: '۱۲۸ مگابایت',
        sub: 'ضبط کامل در نقاط کور مخابراتی',
        icon: Cpu,
      },
      {
        label: 'درجه حفاظت',
        value: 'IP67',
        sub: 'کاملاً ضدآب و مقاوم در برابر غبار',
        icon: ShieldCheck,
      },
      {
        label: 'باتری پشتیبان',
        value: 'Ni-MH 400 mAh',
        sub: 'تا ۲ روز کارکرد در حالت کم‌مصرف',
        icon: BatteryCharging,
      },
    ],
    detailedSpecs: {
      physical: [
        { label: 'ابعاد', value: '72.5 × 73 × 27.3 mm' },
        { label: 'وزن', value: '۲۰۵ گرم (ویکی رسمی برای مدل ۴۰۰ میلی‌آمپرساعتی ۱۷۰ گرم آورده است)' },
        { label: 'دمای کاری بدون باتری', value: '-40 °C ... +85 °C' },
        { label: 'دمای نگهداری باتری', value: '-20 °C ... +45 °C' },
        { label: 'درجه حفاظت', value: 'IP67' },
        { label: 'حافظه', value: '۱۲۸ مگابایت' },
        { label: 'سنسور داخلی', value: 'شتاب‌سنج' },
      ],
      gnss: [
        { label: 'سیستم‌ها', value: 'GPS, GLONASS, GALILEO, BEIDOU, SBAS, QZSS, DGPS, AGPS' },
        { label: 'گیرنده', value: '۳۳ کاناله' },
        { label: 'حساسیت ردیابی', value: '-165 dBm' },
        { label: 'دقت', value: '< 2.5 m CEP' },
        { label: 'زمان دریافت موقعیت', value: 'Hot < 1 s, Warm < 25 s, Cold < 35 s' },
      ],
      cellular: [
        { label: 'شبکه', value: '2G Quad-band 850/900/1800/1900 MHz' },
        { label: 'داده', value: 'GPRS Class 12 (240 kbps), SMS' },
        { label: 'سیم‌کارت', value: 'Micro-SIM / eSIM' },
        { label: 'بلوتوث', value: '4.0 + LE' },
        { label: 'پورت', value: 'Micro-USB' },
      ],
      electrical: [
        { label: 'ولتاژ ورودی', value: '6–30 V DC با محافظت اضافه‌ولتاژ' },
        { label: 'حداکثر جریان (برچسب دستگاه)', value: '250 mA r.m.s.' },
        { label: 'باتری پشتیبان', value: 'Ni-MH 400 mAh, 7.2 V (2.88 Wh)' },
        { label: 'کارکرد با باتری', value: 'تا ۲ روز در حالت کم‌مصرف' },
      ],
      sensors: [
        { label: 'ورودی دیجیتال', value: '۳' },
        { label: 'خروجی دیجیتال', value: '۲' },
        { label: 'ورودی آنالوگ', value: '۱' },
        { label: '1-Wire', value: 'دیتا و تغذیه' },
      ],
    },
    specSections: [
      {
        title: 'موقعیت‌یابی',
        rows: [
          { label: 'سیستم‌ها', value: 'GPS, GLONASS, GALILEO, BEIDOU, SBAS, QZSS, DGPS, AGPS' },
          { label: 'گیرنده', value: '۳۳ کاناله' },
          { label: 'حساسیت ردیابی', value: '-165 dBm' },
          { label: 'دقت', value: '< 2.5 m CEP' },
          { label: 'زمان دریافت موقعیت', value: 'Hot < 1 s, Warm < 25 s, Cold < 35 s' },
        ],
      },
      {
        title: 'ارتباطات',
        rows: [
          { label: 'شبکه', value: '2G Quad-band 850/900/1800/1900 MHz' },
          { label: 'داده', value: 'GPRS Class 12 (240 kbps), SMS' },
          { label: 'سیم‌کارت', value: 'Micro-SIM / eSIM' },
          { label: 'بلوتوث', value: '4.0 + LE' },
          { label: 'پورت', value: 'Micro-USB' },
        ],
      },
      {
        title: 'تغذیه',
        rows: [
          { label: 'ولتاژ ورودی', value: '6–30 V DC با محافظت اضافه‌ولتاژ' },
          { label: 'حداکثر جریان (برچسب دستگاه)', value: '250 mA r.m.s.' },
          { label: 'باتری پشتیبان', value: 'Ni-MH 400 mAh, 7.2 V (2.88 Wh)' },
          { label: 'کارکرد با باتری', value: 'تا ۲ روز در حالت کم‌مصرف' },
        ],
      },
      {
        title: 'ورودی و خروجی',
        rows: [
          { label: 'ورودی دیجیتال', value: '۳' },
          { label: 'خروجی دیجیتال', value: '۲' },
          { label: 'ورودی آنالوگ', value: '۱' },
          { label: '1-Wire', value: 'دیتا و تغذیه' },
        ],
      },
      {
        title: 'فیزیکی و محیطی',
        rows: [
          { label: 'ابعاد', value: '72.5 × 73 × 27.3 mm' },
          { label: 'وزن', value: '۲۰۵ گرم (ویکی رسمی برای مدل ۴۰۰ میلی‌آمپرساعتی ۱۷۰ گرم آورده است)' },
          { label: 'دمای کاری بدون باتری', value: '-40 °C ... +85 °C' },
          { label: 'دمای نگهداری باتری', value: '-20 °C ... +45 °C' },
          { label: 'درجه حفاظت', value: 'IP67' },
          { label: 'حافظه', value: '۱۲۸ مگابایت' },
          { label: 'سنسور داخلی', value: 'شتاب‌سنج' },
        ],
      },
      {
        title: 'امکانات',
        rows: [
          {
            label: 'سناریوها',
            value:
              'رانندگی اقتصادی، هشدار سرعت، تشخیص جمر، قطع تغذیه، یدک‌کشی، تصادف، حصار جغرافیایی، ایموبلایزر، کنترل خروجی با تماس',
          },
        ],
      },
    ],
    wiringTable: {
      title: 'سیم‌بندی (طبق برچسب دستگاه در تصویر)',
      headers: ['رنگ سیم', 'کاربرد'],
      rows: [
        ['قرمز', '+6–30 V DC'],
        ['مشکی', 'GND'],
        ['زرد', 'DIN 1 (Ignition)'],
        ['سفید/سبز', 'DIN 2'],
        ['سفید', 'DIN 3'],
        ['خاکستری', 'AIN 1'],
        ['سفید/نارنجی', 'DOUT 1'],
        ['بنفش', 'DOUT 2'],
        ['سبز', '1-Wire Data'],
        ['آبی', '1-Wire Power'],
      ],
    },
    footnotes: [
      'منبع: دیتاشیت رسمی Teltonika سال ۲۰۲۳ (wiki.teltonika-gps.com) و برچسب دستگاه.',
      'توجه: طبق سایت سازنده تولید این مدل در 2025-12-01 پایان یافته و پشتیبانی تا 2027-09-01 ادامه دارد.',
    ],
    myFarzamFeatures: [
      {
        title: 'شاخص KPI «دستگاه‌های روشن» در داشبورد',
        description:
          'به محض باز شدن سوئیچ خودرو، وضعیت در داشبورد اصلی MyFarzam از استندبای به حالت روشن تغییر کرده و ساعت کارکرد واقعی موتور ثبت می‌شود.',
        reportName: 'داشبورد بلادرنگ ناوگان',
      },
      {
        title: 'گزارش پیمایش با حذف هوشمند پرش GPS',
        description:
          'ترکیب داده‌های سوئیچ با الگوریتم‌های هوش مصنوعی نرم‌افزار، خطوط کاذب مسیر در زمان توقف را به صفر رسانده و پیمایش واقعی خودرو را نمایش می‌دهد.',
        reportName: 'گزارش پیمایش و بازسازی مسیر',
      },
      {
        title: 'اعلان‌های آنی تخلفات رانندگی و هشدارهای امنیتی',
        description:
          'ارسال فوری اعلان روی وب‌اپلیکیشن و پیامک در صورت سرعت غیرمجاز، روشن شدن خودرو خارج از ساعت اداری یا قطع برق باطری.',
        reportName: 'گزارش رویدادها و هشدارها',
      },
      {
        title: 'گزارش جامع سفر، توقف و کارکرد چنددستگاهی',
        description:
          'تولید خودکار جدول کارکرد روزانه ناوگان شامل مدت زمان روشن بودن، زمان توقف، مسافت طی‌شده و خروجی استاندارد Excel برای نرم‌افزارهای حسابداری.',
        reportName: 'گزارش عملکرد و خروجی Excel',
      },
    ],
    faqs: [
      {
        q: 'آیا نصب این ردیاب باعث ابطال گارانتی خودرو می‌شود؟',
        a: 'خیر؛ تیم نصب فنی آتی‌فرزام از سوکت‌های استاندارد و کیت‌های ایزوله استفاده می‌کند که بدون دستکاری در سیم‌کشی فابریک خودرو نصب شده و هیچ‌گونه تداخلی با سیستم برق و گارانتی خودرو ایجاد نمی‌کند.',
      },
      {
        q: 'اگر خودرو وارد نقاط بدون آنتن (تونل یا مناطق کوهستانی) شود چه اتفاقی می‌افتد؟',
        a: 'ردیاب AF-200 مجهز به ۱۶٬۰۰۰ حافظه بافر آفلاین است. کلیه مختصات و وضعیت سوئیچ در بافر ذخیره شده و بلافاصله پس از برقراری مجدد ارتباط، مسیر به صورت پیوسته و بدون کوچک‌ترین افت در سامانه MyFarzam همگام‌سازی می‌شود.',
      },
      {
        q: 'آیا برای این ردیاب امکان اتصال به سیستم‌های نرم‌افزاری ERP یا پخش وجود دارد؟',
        a: 'بله؛ پلتفرم MyFarzam وب‌سرویس و REST API استاندارد ارائه می‌دهد تا داده‌های تردد ناوگان مستقیماً در نرم‌افزارهای مالی، انبار و لجستیک سازمان شما وارد شود.',
      },
    ],
  },
  'cold-chain-fuel-series': {
    ...HARDWARE_PRODUCTS['cold-chain-fuel-series'],
    datasheetTitle: 'مشخصات فنی ردیاب RG303 (آتی فرزام)',
    datasheetPdfUrl: '/datasheets/AtiFarzam-RG303-Specs.pdf',
    datasheetFileName: 'AtiFarzam-RG303-Specs.pdf',
    tag: 'زنجیره سرد و باک سوخت',
    accent: 'teal',
    accentHex: '#38BDF8',
    glowColor: 'rgba(56, 189, 248, 0.3)',
    tagBg: 'bg-[#0284C7]',
    tagText: 'text-white',
    tagBorder: 'border-[#38BDF8]',
    tagline: 'ردیاب خودرویی صنعتی ضدآب IP68 با دسته‌سیم ۱۴ سیم و رابط 1-Wire — دیتاشیت نسخه 1.2',
    description:
      'ردیاب RG303 محصول تولید داخل شرکت آتی‌فرزام با درجه حفاظت IP68، ماژول ترکیبی SIM868، حافظه آفلاین ۶۰٬۰۰۰ نقطه، رابط دمای 1-Wire و دسته‌سیم ۱۴ سیم صنعتی است که مطابق با شرایط آب‌وهوایی و شبکه مخابراتی ایران طراحی شده است.',
    targetAudience: 'کامیون‌های یخچال‌دار دارویی و لبنی، تانکرهای حمل سوخت، ماشین‌آلات عمرانی و معدنی، ناوگان سازمانی و کشنده‌ها',
    quickSpecs: [
      {
        label: 'رابط دما',
        value: '1-Wire (DS18B20)',
        sub: '۳ سیم برای پایش دقیق دما',
        icon: Thermometer,
      },
      {
        label: 'درجه حفاظت',
        value: 'IP68 ضدآب',
        sub: 'غوطه‌وری ۱ متر به مدت ۱ ساعت',
        icon: ShieldCheck,
      },
      {
        label: 'ولتاژ ورودی',
        value: '5.5 – 55 V DC',
        sub: 'حفاظت اضافه‌ولتاژ تا 100 V DC',
        icon: Zap,
      },
      {
        label: 'حافظه آفلاین',
        value: '۶۰,۰۰۰ نقطه',
        sub: 'ذخیره پیوسته در نقاط کور',
        icon: Radio,
      },
    ],
    detailedSpecs: {
      physical: [
        { label: 'ابعاد', value: '114 × 65 × 27 mm' },
        { label: 'وزن', value: '۱۲۰ گرم (نسخه باتری ۴۰۰ میلی‌آمپرساعت)' },
        { label: 'درجه حفاظت', value: 'IP68 (ضدگردوغبار کامل و غوطه‌وری ۱ متر به مدت ۱ ساعت)' },
        { label: 'دمای کاری بدون باتری', value: '-25 °C ... +75 °C' },
        { label: 'دمای نگهداری', value: '-30 °C ... +85 °C' },
        { label: 'دمای شارژ باتری', value: '0 °C ... +45 °C' },
        { label: 'رطوبت', value: '۵٪ تا ۹۵٪ (بدون میعان)' },
        { label: 'بدنه', value: 'مشکی مات، ۶ ستون پیچ، شیار بست کمربندی، گلند کابل ضدآب' },
      ],
      gnss: [
        { label: 'منظومه‌ها', value: 'GPS, GLONASS, BeiDou, Galileo, QZSS, SBAS' },
        { label: 'کانال‌ها', value: '۳۳ کانال ردیابی / ۹۹ کانال دریافت سریع' },
        { label: 'حساسیت ردیابی', value: '-167 dBm' },
        { label: 'دقت افقی', value: 'کمتر از ۲٫۵ متر (CEP)' },
        { label: 'دقت سرعت', value: '0.1 m/s' },
        { label: 'آنتن', value: 'داخلی با حساسیت بالا' },
      ],
      cellular: [
        { label: 'ماژول اصلی', value: 'SIM868 (ترکیبی GSM / GPRS / GNSS)' },
        { label: 'فناوری', value: 'GSM / GPRS (Multi-Slot Class 12)' },
        { label: 'باندها', value: 'Quad-Band 850 / 900 / 1800 / 1900 MHz' },
        { label: 'پروتکل‌ها', value: 'TCP, UDP, SMS؛ بسته‌های AVL سازگار با پروتکل Teltonika (۳۶ عنصر I/O و ۱۷ کد رخداد)' },
        { label: 'آنتن', value: 'GSM داخلی با بهره بالا' },
        { label: 'سیم‌کارت', value: 'Nano-SIM (داخل بدنه، زیر درب آب‌بندی‌شده)' },
      ],
      electrical: [
        { label: 'ولتاژ ورودی', value: '5.5 – 55 V DC (مناسب ۱۲ و ۲۴ ولت)' },
        { label: 'حفاظت اضافه‌ولتاژ', value: 'تا 100 V DC' },
        { label: 'باتری استاندارد', value: '3.7 V / 400 mAh Li-Ion قابل شارژ' },
        { label: 'باتری سفارشی', value: 'تا 2500 mAh' },
      ],
      sensors: [
        { label: 'ورودی احتراق', value: 'ACC / Ignition (۱ عدد)' },
        { label: 'ورودی قابل برنامه‌ریزی', value: 'IN2 / Analog: آنالوگ تا ۵۵ ولت یا دیجیتال مثبت/منفی' },
        { label: 'خروجی دیجیتال پایدار', value: '۱ عدد، Open-Drain تحریک منفی، حداکثر ۱ آمپر (رله قطع‌کن)' },
        { label: 'خروجی لحظه‌ای (پمپ)', value: '۲ عدد، پالس ۲ ثانیه‌ای (قفل مرکزی)' },
        { label: 'رابط دما', value: '1-Wire (۳ سیم) برای سنسور DS18B20' },
        { label: 'میکروفون', value: 'ورودی صدای کابین (MIC+ / MIC-)' },
        { label: 'سیم رزرو', value: '۲ رشته (بدون کاربرد)' },
        { label: 'نشانگرها', value: '۳ LED: قرمز (GPS)، سبز (باتری)، آبی (شبکه)' },
        { label: 'حافظه آفلاین', value: 'تا ۶۰٬۰۰۰ نقطه مکانی' },
      ],
    },
    specSections: [
      {
        title: 'ماژول و شبکه سلولی',
        rows: [
          { label: 'ماژول اصلی', value: 'SIM868 (ترکیبی GSM / GPRS / GNSS)' },
          { label: 'فناوری', value: 'GSM / GPRS (Multi-Slot Class 12)' },
          { label: 'باندها', value: 'Quad-Band 850 / 900 / 1800 / 1900 MHz' },
          { label: 'پروتکل‌ها', value: 'TCP, UDP, SMS؛ بسته‌های AVL سازگار با پروتکل Teltonika (۳۶ عنصر I/O و ۱۷ کد رخداد)' },
          { label: 'آنتن', value: 'GSM داخلی با بهره بالا' },
          { label: 'سیم‌کارت', value: 'Nano-SIM (داخل بدنه، زیر درب آب‌بندی‌شده)' },
        ],
      },
      {
        title: 'موقعیت‌یابی (GNSS)',
        rows: [
          { label: 'منظومه‌ها', value: 'GPS, GLONASS, BeiDou, Galileo, QZSS, SBAS' },
          { label: 'کانال‌ها', value: '۳۳ کانال ردیابی / ۹۹ کانال دریافت سریع' },
          { label: 'حساسیت ردیابی', value: '-167 dBm' },
          { label: 'دقت افقی', value: 'کمتر از ۲٫۵ متر (CEP)' },
          { label: 'دقت سرعت', value: '0.1 m/s' },
          { label: 'آنتن', value: 'داخلی با حساسیت بالا' },
        ],
      },
      {
        title: 'تغذیه و باتری',
        rows: [
          { label: 'ولتاژ ورودی', value: '5.5 – 55 V DC (مناسب ۱۲ و ۲۴ ولت)' },
          { label: 'حفاظت اضافه‌ولتاژ', value: 'تا 100 V DC' },
          { label: 'باتری استاندارد', value: '3.7 V / 400 mAh Li-Ion قابل شارژ' },
          { label: 'باتری سفارشی', value: 'تا 2500 mAh' },
        ],
      },
      {
        title: 'رابط‌ها و ورودی/خروجی',
        rows: [
          { label: 'ورودی احتراق', value: 'ACC / Ignition (۱ عدد)' },
          { label: 'ورودی قابل برنامه‌ریزی', value: 'IN2 / Analog: آنالوگ تا ۵۵ ولت یا دیجیتال مثبت/منفی' },
          { label: 'خروجی دیجیتال پایدار', value: '۱ عدد، Open-Drain تحریک منفی، حداکثر ۱ آمپر (رله قطع‌کن)' },
          { label: 'خروجی لحظه‌ای (پمپ)', value: '۲ عدد، پالس ۲ ثانیه‌ای (قفل مرکزی)' },
          { label: 'رابط دما', value: '1-Wire (۳ سیم) برای سنسور DS18B20' },
          { label: 'میکروفون', value: 'ورودی صدای کابین (MIC+ / MIC-)' },
          { label: 'سیم رزرو', value: '۲ رشته (بدون کاربرد)' },
          { label: 'نشانگرها', value: '۳ LED: قرمز (GPS)، سبز (باتری)، آبی (شبکه)' },
          { label: 'حافظه آفلاین', value: 'تا ۶۰٬۰۰۰ نقطه مکانی' },
        ],
      },
      {
        title: 'فیزیکی و محیطی',
        rows: [
          { label: 'ابعاد', value: '114 × 65 × 27 mm' },
          { label: 'وزن', value: '۱۲۰ گرم (نسخه باتری ۴۰۰ میلی‌آمپرساعت)' },
          { label: 'درجه حفاظت', value: 'IP68 (ضدگردوغبار کامل و غوطه‌وری ۱ متر به مدت ۱ ساعت)' },
          { label: 'دمای کاری بدون باتری', value: '-25 °C ... +75 °C' },
          { label: 'دمای نگهداری', value: '-30 °C ... +85 °C' },
          { label: 'دمای شارژ باتری', value: '0 °C ... +45 °C' },
          { label: 'رطوبت', value: '۵٪ تا ۹۵٪ (بدون میعان)' },
          { label: 'بدنه', value: 'مشکی مات، ۶ ستون پیچ، شیار بست کمربندی، گلند کابل ضدآب' },
        ],
      },
      {
        title: 'امکانات و سناریوها',
        rows: [
          { label: 'سنسورها', value: 'شتاب‌سنج ۳ محوره، سنسور دمای پردازنده، پشتیبانی از DS18B20' },
          {
            label: 'هشدارها',
            value:
              'قطع/وصل برق اصلی، روشن/خاموش شدن خودرو، ۵ حصار جغرافیایی، لرزش، حمل با جرثقیل، سرعت غیرمجاز، تصادف، رانندگی خشن، شروع/پایان سفر، درجا کارکردن، جعل سیگنال GPS، دمای پردازنده، تحریک IN2',
          },
          {
            label: 'حالت‌های خواب',
            value: '۵ حالت (Disable, Live, GPS, Deep, Online Deep) + حالت فوق‌کم‌مصرف Asset Tracker',
          },
          {
            label: 'مدیریت پیامکی',
            value: 'پیکربندی کامل، هشدار فارسی و انگلیسی (۲ مدیر + ۴ شماره SOS)، کنترل رله و پمپ، USSD',
          },
          { label: 'به‌روزرسانی و زمان', value: 'FOTA؛ همگام‌سازی زمان با GPS و NTP' },
        ],
      },
    ],
    wiringTable: {
      title: 'دسته‌سیم ۱۴ سیم',
      headers: ['ردیف', 'رنگ', 'عملکرد'],
      rows: [
        ['۱', 'قرمز', 'VCC (+): تغذیه ۵٫۵ تا ۵۵ ولت'],
        ['۲', 'مشکی', 'GND (-)'],
        ['۳', 'زرد پررنگ', 'ACC / Ignition'],
        ['۴', 'سفید', 'خروجی دیجیتال (رله قطع‌کن، ۱ آمپر)'],
        ['۵', 'سبز تیره', 'پمپ ۱ (پالس ۲ ثانیه)'],
        ['۶', 'آبی', 'پمپ ۲ (پالس ۲ ثانیه)'],
        ['۷', 'خاکستری', 'ورودی IN2 / آنالوگ'],
        ['۸', 'قهوه‌ای', 'MIC-'],
        ['۹', 'بنفش', 'MIC+'],
        ['۱۰', 'زرد کمرنگ', 'رزرو (عایق شود)'],
        ['۱۱', 'صورتی', 'رزرو (عایق شود)'],
        ['۱۲', 'نارنجی', '1-Wire VCC'],
        ['۱۳', 'سبز روشن', '1-Wire Data'],
        ['۱۴', 'فیروزه‌ای', '1-Wire GND'],
      ],
    },
    footnotes: [
      'نکات: سیم زرد پررنگ (ACC) با زرد کمرنگ (رزرو) و سبز تیره (پمپ ۱) با سبز روشن (داده 1-Wire) اشتباه نشود. برای قطع مدارهای پرمصرف حتماً از رله استفاده کنید.',
      'گواهی IP68: آزمایشگاه EPIL، استاندارد IEC 60529:2013/COR1:2019، گزارش L13-71019-T1 (صدور ۳۰ نوامبر ۲۰۲۶).',
      'منبع: دیتاشیت رسمی RG303 v1.2 و راهنمای کاربر v1.5 شرکت آتی فرزام.',
    ],
    myFarzamFeatures: [
      {
        title: 'گزارش اختصاصی «تاریخچه دما» زنجیره سرد',
        description:
          'نمودار بلادرنگ تغییرات دمای کانتینر، ثبت نقاط عدول از محدوده مجاز بر روی نقشه و جدول زمان-دما جهت ارائه به سازمان غذا و دارو.',
        reportName: 'گزارش تاریخچه دما (Temperature Report)',
      },
      {
        title: 'تشخیص خودکار رویداد «نشت سوخت» و سرقت گازوئیل',
        description:
          'الگوریتم نرم‌افزاری هوشمند MyFarzam با تفکیک تکان‌های باک در حرکت، افت ناگهانی سطح گازوئیل را به سرعت به عنوان سرقت تشخیص داده و آلارم می‌دهد.',
        reportName: 'گزارش رویدادهای سوخت و باک',
      },
      {
        title: 'ستون مصرف سوخت در گزارش‌های روزانه',
        description:
          'محاسبه دقیق لیتر مصرفی بر اساس مسافت طی‌شده و شناسایی خودروهای با مصرف سوخت غیرعادی در ناوگان حمل‌ونقل سنگین.',
        reportName: 'گزارش عملکرد و مصرف ناوگان',
      },
      {
        title: 'پایش سنسور باز شدن درب کانتینر',
        description:
          'ثبت مکان و زمان دقیق باز شدن درب کانتینر یخچال روی نقشه جهت اطمینان از تخلیه بار فقط در مبادی مجاز.',
        reportName: 'گزارش رویدادهای باز شدن درب',
      },
    ],
    faqs: [
      {
        q: 'پروب دمای این ردیاب تا چه حد دقیق است و آیا کالیبراسیون دارد؟',
        a: 'پروب‌های دیجیتال عرضه شده دارای دقت ±۰.۵ درجه سانتی‌گراد بوده و قابلیت کالیبراسیون و ارائه گواهی استاندارد جهت بازرسی‌های زنجیره سرد دارویی و بهداشتی را دارند.',
      },
      {
        q: 'نحوه محاسبه مصرف سوخت به چه صورتی انجام می‌شود؟',
        a: 'این ردیاب قابلیت اتصال به سنسور خازنی نصب‌شده در باک یا خواندن داده‌های استاندارد تله‌متری را دارد. داده‌ها توسط نرم‌افزار MyFarzam فیلتر شده و بر حسب لیتر با نمودار مصرف نمایش داده می‌شوند.',
      },
      {
        q: 'آیا برای کامیون‌های ترانزیت خارجی و رومینگ مناسب است؟',
        a: 'بله؛ سخت‌افزار AF-400 سازگاری کامل با سیم‌کارت‌های رومینگ بین‌المللی دارد و بافر ۳۲,۰۰۰ رکوردی آن ضمانت می‌کند حتی در نقاط بدون پوشش در مرزها یا کشورهای همسایه هیچ نقطه‌ای از مسیر از دست نرود.',
      },
    ],
  },
  'compact-vehicle-series': {
    ...HARDWARE_PRODUCTS['compact-vehicle-series'],
    datasheetTitle: 'مشخصات فنی Concox (Jimi IoT) WeTrack2',
    datasheetPdfUrl: '/datasheets/Concox-WeTrack2-Specs.pdf',
    datasheetFileName: 'Concox-WeTrack2-Specs.pdf',
    tag: 'خودروی شخصی و سبک',
    accent: 'navy',
    accentHex: '#60A5FA',
    glowColor: 'rgba(96, 165, 250, 0.25)',
    tagBg: 'bg-blue-600',
    tagText: 'text-white',
    tagBorder: 'border-blue-500',
    tagline: 'ردیاب کوچک خودرو با ورودی ولتاژ بسیار وسیع، مناسب موتورسیکلت، اسکوتر و خودروی برقی',
    description:
      'مدل Concox (Jimi IoT) WeTrack2 ردیابی فشرده با ورودی ولتاژ بسیار وسیع ۹ تا ۹۰ ولت است که برای خودروهای شخصی، موتورسیکلت، اسکوتر و خودروهای برقی مناسب است.',
    targetAudience: 'خودروهای سواری شخصی، موتورسیکلت، اسکوتر و خودروهای برقی',
    quickSpecs: [
      {
        label: 'ولتاژ ورودی',
        value: '9–90 V DC',
        sub: 'مناسب خودرو، موتور و خودروی برقی',
        icon: Zap,
      },
      {
        label: 'درجه حفاظت',
        value: 'IP65',
        sub: 'مقاوم در برابر آب و گردوغبار',
        icon: ShieldCheck,
      },
      {
        label: 'باتری پشتیبان',
        value: '270 mAh Li-Po',
        sub: 'آماده‌به‌کار حدود ۶۰ ساعت',
        icon: BatteryCharging,
      },
      {
        label: 'وزن و ابعاد',
        value: '۳۸ تا ۴۱ گرم',
        sub: '78.0 × 41.0 × 13.0 mm',
        icon: Activity,
      },
    ],
    detailedSpecs: {
      physical: [
        { label: 'ابعاد', value: '78.0 × 41.0 × 13.0 mm' },
        { label: 'وزن', value: '۳۸ تا ۴۱ گرم (بسته به منبع)' },
        { label: 'درجه حفاظت', value: 'IP65' },
        { label: 'دمای کاری', value: '-20 °C ... +70 °C' },
        { label: 'سنسور داخلی', value: 'شتاب‌سنج' },
      ],
      gnss: [
        { label: 'چیپ', value: 'MTK high-sensitivity, 66 channels' },
        { label: 'فرکانس', value: 'L1, 1575.42 MHz' },
        { label: 'روش‌ها', value: 'GPS + BDS + LBS' },
        { label: 'دقت', value: 'کمتر از 10 m (برخی منابع: < 2.5 m CEP)' },
      ],
      cellular: [
        { label: 'شبکه', value: '2G GSM 850/900/1800/1900 MHz' },
        { label: 'داده', value: 'GPRS Class 12, TCP/IP' },
        { label: 'حافظه', value: '32 + 32 Mb' },
        { label: 'مدیریت و تنظیمات', value: 'اپلیکیشن Tracksolid و دستورات SMS' },
      ],
      electrical: [
        { label: 'ولتاژ ورودی', value: '9–90 V DC' },
        { label: 'جریان مصرفی', value: '7 mA @ 60 V DC' },
        { label: 'باتری پشتیبان', value: 'Li-Polymer 270 mAh, 3.7 V' },
        { label: 'زمان باتری', value: 'آماده‌به‌کار حدود ۶۰ ساعت، کارکرد پیوسته حدود ۳ ساعت' },
      ],
      sensors: [
        { label: 'ورودی دیجیتال', value: '۲' },
        { label: 'خروجی', value: '۱ (کنترل رله برای قطع سوخت/برق)' },
        { label: 'تشخیص سوئیچ', value: 'ACC / Ignition' },
      ],
    },
    specSections: [
      {
        title: 'موقعیت‌یابی',
        rows: [
          { label: 'چیپ', value: 'MTK high-sensitivity, 66 channels' },
          { label: 'فرکانس', value: 'L1, 1575.42 MHz' },
          { label: 'روش‌ها', value: 'GPS + BDS + LBS' },
          { label: 'دقت', value: 'کمتر از 10 m (برخی منابع: < 2.5 m CEP)' },
        ],
      },
      {
        title: 'ارتباطات',
        rows: [
          { label: 'شبکه', value: '2G GSM 850/900/1800/1900 MHz' },
          { label: 'داده', value: 'GPRS Class 12, TCP/IP' },
          { label: 'حافظه', value: '32 + 32 Mb' },
          { label: 'مدیریت و تنظیمات', value: 'اپلیکیشن Tracksolid و دستورات SMS' },
        ],
      },
      {
        title: 'تغذیه',
        rows: [
          { label: 'ولتاژ ورودی', value: '9–90 V DC' },
          { label: 'جریان مصرفی', value: '7 mA @ 60 V DC' },
          { label: 'باتری پشتیبان', value: 'Li-Polymer 270 mAh, 3.7 V' },
          { label: 'زمان باتری', value: 'آماده‌به‌کار حدود ۶۰ ساعت، کارکرد پیوسته حدود ۳ ساعت' },
        ],
      },
      {
        title: 'ورودی و خروجی',
        rows: [
          { label: 'ورودی دیجیتال', value: '۲' },
          { label: 'خروجی', value: '۱ (کنترل رله برای قطع سوخت/برق)' },
          { label: 'تشخیص سوئیچ', value: 'ACC / Ignition' },
        ],
      },
      {
        title: 'فیزیکی و محیطی',
        rows: [
          { label: 'ابعاد', value: '78.0 × 41.0 × 13.0 mm' },
          { label: 'وزن', value: '۳۸ تا ۴۱ گرم (بسته به منبع)' },
          { label: 'درجه حفاظت', value: 'IP65' },
          { label: 'دمای کاری', value: '-20 °C ... +70 °C' },
          { label: 'سنسور داخلی', value: 'شتاب‌سنج' },
        ],
      },
      {
        title: 'امکانات',
        rows: [
          {
            label: 'هشدارها',
            value:
              'دکمه SOS، قطع تغذیه خارجی، باتری کم، ارتعاش/حرکت غیرمجاز، سرعت غیرمجاز، حصار جغرافیایی، پارک، توقف طولانی با موتور روشن',
          },
          { label: 'کنترل از راه دور', value: 'قطع سوخت/برق، درخواست موقعیت' },
        ],
      },
    ],
    footnotes: [
      'منبع: AIO.lv, Plaspy, TrackoBit, Navixy؛ مشخصات از فروشندگان و پلتفرم‌ها گردآوری شده و بین منابع اختلاف جزئی دارد. برای اطلاعات قطعی به سایت سازنده (iconcox.com / jimiiot.com) مراجعه کنید.',
      'توجه: دستگاه فقط 2G است؛ پوشش اپراتور محل استفاده را بررسی کنید. عکس استفاده‌شده مارک یا برچسبی ندارد.',
    ],
    myFarzamFeatures: [
      {
        title: 'اپلیکیشن اختصاصی موبایل و پنل وب',
        description:
          'مشاهده زنده موقعیت خودرو روی نقشه به همراه وضعیت روشن/خاموش بودن با رابط کاربری فارسی و سرعت بازخوانی بالا.',
        reportName: 'اپلیکیشن اندروید و وب‌اپلیکیشن MyFarzam',
      },
      {
        title: 'هشدار امنیتی حمل با جرثقیل و باز شدن سوئیچ',
        description:
          'در صورتی که خودرو بدون روشن شدن سوئیچ جابجا شود (مثلاً حمل با جرثقیل)، سریعاً پیام هشدار برای مالک ارسال می‌شود.',
        reportName: 'هشدارهای امنیتی لحظه‌ای',
      },
      {
        title: 'یادآورهای دوره‌ای سرویس، تعویض روغن و بیمه',
        description:
          'تنظیم یادآور برای کیلومتر کارکرد یا تاریخ سررسید بیمه و معاینه فنی با اعلان‌های خودکار در سامانه.',
        reportName: 'مدیریت هزینه‌ها و سرویس‌های دوره‌ای',
      },
      {
        title: 'گزارش سفرهای روزانه و نقاط توقف',
        description:
          'مشاهده کامل مسافت‌های طی‌شده روزانه، آدرس دقیق توقف‌ها و مدت زمان پارک خودرو در طول ماه.',
        reportName: 'گزارش پیمایش و توقفات شخصی',
      },
    ],
    faqs: [
      {
        q: 'آیا این ردیاب در زمان خاموش بودن خودرو باتری را خالی می‌کند؟',
        a: 'خیر؛ مدل AF-100 مجهز به حالت استندبای هوشمند (Ultra Deep Sleep) است که پس از ۵ دقیقه بی‌حرکت بودن خودرو فعال شده و مصرف برق را به کمتر از ۲.۵ میلی‌آمپر می‌رساند، به طوری که حتی پس از یک ماه توقف خودرو، هیچ آسیبی به باتری وارد نمی‌شود.',
      },
      {
        q: 'نصب ردیاب به چه صورتی انجام می‌شود؟',
        a: 'این ردیاب دارای ابعاد بسیار باریک است و توسط نصابان مجرب آتی‌فرزام پشت داشبورد یا کنسول داخلی به صورت کاملاً پنهان بدون سیم‌کشی آشکار نصب می‌گردد.',
      },
      {
        q: 'در صورت قطع برق خودرو چه اتفاقی می‌افتد؟',
        a: 'دستگاه دارای باتری پشتیبان داخلی است و بلافاصله هشدار «قطع برق اصلی خودرو» را به همراه آخرین موقعیت جغرافیایی به تلفن مالک پیامک می‌کند.',
      },
    ],
  },
  'heavy-machinery-series': {
    ...HARDWARE_PRODUCTS['heavy-machinery-series'],
    datasheetTitle: 'مشخصات فنی Teltonika FMB120',
    tag: 'ماشین‌آلات و معادن',
    accent: 'orange',
    accentHex: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.28)',
    tagBg: 'bg-amber-600',
    tagText: 'text-white',
    tagBorder: 'border-amber-500',
    datasheetPdfUrl: '/datasheets/Teltonika-FMB120-Specs.pdf',
    datasheetFileName: 'Teltonika-FMB120-Specs.pdf',
    tagline: 'ردیاب خودرو با آنتن داخلی GSM/GNSS، بلوتوث و باتری پشتیبان',
    description:
      'ردیاب Teltonika FMB120 سخت‌افزار حرفه‌ای و پرکاربرد برای خودروها و ماشین‌آلات صنعتی و معدنی با مجموعه کامل ورودی/خروجی و پشتیبانی از آداپتور CAN.',
    targetAudience: 'لودر، بولدوزر، بیل مکانیکی، گریدر و کشنده‌های پروژه‌های معادن و راه‌سازی',
    quickSpecs: [
      {
        label: 'پایش کارکرد و CAN',
        value: 'DIN / AIN / CAN',
        sub: '۳ ورودی دیجیتال، ۲ آنالوگ و آداپتور CAN',
        icon: Cpu,
      },
      {
        label: 'ورودی/خروجی صنعتی',
        value: '1-Wire & بلوتوث',
        sub: 'سنسور دما و iButton/RFID',
        icon: Layers,
      },
      {
        label: 'ولتاژ ورودی',
        value: '10–30 V DC',
        sub: 'با محافظت اضافه‌ولتاژ',
        icon: Zap,
      },
      {
        label: 'حافظه داخلی',
        value: '۱۲۸ مگابایت',
        sub: 'باتری پشتیبان Li-Ion 170 mAh',
        icon: ShieldCheck,
      },
    ],
    detailedSpecs: {
      physical: [
        { label: 'ابعاد', value: '65 × 56.6 × 18.9 mm (در سندی دیگر ارتفاع ۲۰٫۶)' },
        { label: 'وزن', value: '۵۵ گرم' },
        { label: 'دمای کاری بدون باتری', value: '-40 °C ... +85 °C' },
        { label: 'دمای شارژ باتری', value: '0 °C ... +45 °C' },
        { label: 'درجه حفاظت', value: 'IP41 (ضدآب نیست)' },
        { label: 'حافظه', value: '۱۲۸ مگابایت' },
        { label: 'سنسور داخلی', value: 'شتاب‌سنج' },
      ],
      gnss: [
        { label: 'سیستم‌ها', value: 'GPS, GLONASS, GALILEO, BEIDOU, SBAS, QZSS, DGPS, AGPS' },
        { label: 'گیرنده', value: '۳۳ کاناله' },
        { label: 'حساسیت ردیابی', value: '-165 dBm' },
        { label: 'دقت', value: 'کمتر از ۳ متر' },
        { label: 'زمان دریافت موقعیت', value: 'Hot < 1 s, Warm < 25 s, Cold < 35 s' },
      ],
      cellular: [
        { label: 'شبکه', value: '2G Quad-band 850/900/1800/1900 MHz' },
        { label: 'داده', value: 'GPRS Class 12 (240 kbps), SMS' },
        { label: 'سیم‌کارت', value: 'Micro-SIM + eSIM' },
        { label: 'بلوتوث', value: '4.0 + LE' },
        { label: 'پورت', value: 'Micro-USB' },
      ],
      electrical: [
        { label: 'ولتاژ ورودی', value: '10–30 V DC با محافظت اضافه‌ولتاژ' },
        { label: 'باتری پشتیبان', value: 'Li-Ion 170 mAh, 3.7 V' },
        { label: 'مصرف در ۱۲ ولت، حالت عادی', value: 'کمتر از 35 mA' },
        { label: 'مصرف در Ultra Deep Sleep', value: 'کمتر از 6 mA' },
      ],
      sensors: [
        { label: 'ورودی دیجیتال', value: '۳' },
        { label: 'خروجی دیجیتال', value: '۲' },
        { label: 'ورودی آنالوگ', value: '۲' },
        { label: '1-Wire', value: '۱ (سنسور دما و iButton/RFID)' },
        { label: 'ورودی آداپتور CAN', value: '۱' },
      ],
    },
    specSections: [
      {
        title: 'موقعیت‌یابی',
        rows: [
          { label: 'سیستم‌ها', value: 'GPS, GLONASS, GALILEO, BEIDOU, SBAS, QZSS, DGPS, AGPS' },
          { label: 'گیرنده', value: '۳۳ کاناله' },
          { label: 'حساسیت ردیابی', value: '-165 dBm' },
          { label: 'دقت', value: 'کمتر از ۳ متر' },
          { label: 'زمان دریافت موقعیت', value: 'Hot < 1 s, Warm < 25 s, Cold < 35 s' },
        ],
      },
      {
        title: 'ارتباطات',
        rows: [
          { label: 'شبکه', value: '2G Quad-band 850/900/1800/1900 MHz' },
          { label: 'داده', value: 'GPRS Class 12 (240 kbps), SMS' },
          { label: 'سیم‌کارت', value: 'Micro-SIM + eSIM' },
          { label: 'بلوتوث', value: '4.0 + LE' },
          { label: 'پورت', value: 'Micro-USB' },
        ],
      },
      {
        title: 'تغذیه',
        rows: [
          { label: 'ولتاژ ورودی', value: '10–30 V DC با محافظت اضافه‌ولتاژ' },
          { label: 'باتری پشتیبان', value: 'Li-Ion 170 mAh, 3.7 V' },
          { label: 'مصرف در ۱۲ ولت، حالت عادی', value: 'کمتر از 35 mA' },
          { label: 'مصرف در Ultra Deep Sleep', value: 'کمتر از 6 mA' },
        ],
      },
      {
        title: 'ورودی و خروجی',
        rows: [
          { label: 'ورودی دیجیتال', value: '۳' },
          { label: 'خروجی دیجیتال', value: '۲' },
          { label: 'ورودی آنالوگ', value: '۲' },
          { label: '1-Wire', value: '۱ (سنسور دما و iButton/RFID)' },
          { label: 'ورودی آداپتور CAN', value: '۱' },
        ],
      },
      {
        title: 'فیزیکی و محیطی',
        rows: [
          { label: 'ابعاد', value: '65 × 56.6 × 18.9 mm (در سندی دیگر ارتفاع ۲۰٫۶)' },
          { label: 'وزن', value: '۵۵ گرم' },
          { label: 'دمای کاری بدون باتری', value: '-40 °C ... +85 °C' },
          { label: 'دمای شارژ باتری', value: '0 °C ... +45 °C' },
          { label: 'درجه حفاظت', value: 'IP41 (ضدآب نیست)' },
          { label: 'حافظه', value: '۱۲۸ مگابایت' },
          { label: 'سنسور داخلی', value: 'شتاب‌سنج' },
        ],
      },
      {
        title: 'امکانات',
        rows: [
          {
            label: 'سناریوها',
            value:
              'رانندگی اقتصادی، هشدار سرعت، تشخیص جمر، قطع تغذیه، یدک‌کشی، تصادف، حصار جغرافیایی، ایموبلایزر',
          },
        ],
      },
    ],
    wiringTable: {
      title: 'پایه‌های سوکت ۱۲ پین (طبق برچسب دستگاه)',
      headers: ['پین', 'کاربرد', 'پین', 'کاربرد'],
      rows: [
        ['۱', 'تغذیه مثبت (۱۰ تا ۳۰ ولت)', '۷', 'GND'],
        ['۲', 'AIN 1', '۸', 'DOUT 1'],
        ['۳', 'DIN 3 / AIN 2', '۹', 'DOUT 2'],
        ['۴', 'DIN 2', '۱۰', '1-Wire Power'],
        ['۵', 'DIN 1 (Ignition)', '۱۱', '1-Wire Data'],
        ['۶', 'INPUT 6', '۱۲', 'INPUT 5'],
      ],
    },
    footnotes: [
      'منبع: دیتاشیت Teltonika سال ۲۰۲۰ (نسخه موجود در shop.allnet.de) و برچسب دستگاه. برای آخرین نسخه به ویکی رسمی مراجعه کنید: wiki.teltonika-gps.com/view/FMB120',
      'توجه: دستگاه فقط 2G است؛ پوشش اپراتور محل استفاده را بررسی کنید.',
    ],
    myFarzamFeatures: [
      {
        title: 'گزارش ساعت کارکرد موتور و دستگاه‌های عملیاتی',
        description:
          'محاسبه دقیق ساعات کارکرد موتور و تجهیزات هیدرولیک (لودر و بیل) برای محاسبه دستمزد ساعتی پیمانکاران و جلوگیری از خام‌فروشی یا سوءاستفاده.',
        reportName: 'گزارش عملکرد ساعتی ماشین‌آلات',
      },
      {
        title: 'تنظیم محدوده جغرافیایی کارگاه (Geofence معدن)',
        description:
          'صدور اخطار فوری در صورت خروج ماشین‌آلات سنگین از محدوده پروژه یا ورود به مناطق خطرناک.',
        reportName: 'مدیریت حصارهای جغرافیایی',
      },
      {
        title: 'زمان‌بندی سرویس و تعویض روغن بر مبنای ساعت کارکرد',
        description:
          'یادآوری خودکار سرویس دوره‌ای فیلترها و روغن هیدرولیک بر اساس ساعت واقعی روشن بودن ماشین به جای کیلومتر جاده‌ای.',
        reportName: 'نگهداری و تعمیرات پیشگیرانه (PM)',
      },
      {
        title: 'شناسایی اپراتور با تگ RFID / iButton',
        description:
          'ثبت دقیق نام راننده یا اپراتور پیش از استارت هر شیفت کاری و ارائه کارنامه عملکرد شیفتی.',
        reportName: 'گزارش شناسایی اپراتور و شیفت',
      },
    ],
    faqs: [
      {
        q: 'این دستگاه چطور ساعت کارکرد واقعی بیل مکانیکی یا لودر را بدون طی کردن مسافت ثبت می‌کند؟',
        a: 'از طریق ورودی‌های دیجیتال مستقل (DIN/ACC)، وضعیت روشن بودن موتور، پمپ هیدرولیک و یا کلید PTO به صورت مجزا خوانده شده و مجموع زمان عملکرد مفید بر حسب ساعت و دقیقه گزارش‌گیری می‌شود.',
      },
      {
        q: 'آیا در معادن دورافتاده که آنتن‌دهی موبایل ضعیف یا قطع است اطلاعات از بین می‌رود؟',
        a: 'خیر؛ حافظه داخلی بزرگ دستگاه تمامی سوابق ساعت کارکرد و موقعیت را در خود نگه می‌دارد و به محض ورود مجدد به محدوده آنتن‌دهی به سامانه ارسال می‌کند.',
      },
      {
        q: 'آیا نصب این ردیاب روی سیستم برق ۲۴ ولت ماشین‌آلات سنگین امن است؟',
        a: 'بله؛ مدار ورودی این ردیاب برای کار با برق ۱۲ و ۲۴ ولت طراحی شده و دارای حفاظت در برابر نوسانات لحظه‌ای استارت ماشین‌آلات سنگین است.',
      },
    ],
  },
  'magnetic-portable-series': {
    ...HARDWARE_PRODUCTS['magnetic-portable-series'],
    datasheetTitle: 'مشخصات فنی Jimi IoT / Concox AT1',
    datasheetPdfUrl: '/datasheets/Jimi-AT1-Specs.pdf',
    datasheetFileName: 'Jimi-AT1-Specs.pdf',
    tag: 'پرتابل بدون سیم‌کشی',
    accent: 'teal',
    accentHex: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.28)',
    tagBg: 'bg-emerald-600',
    tagText: 'text-white',
    tagBorder: 'border-emerald-500',
    tagline: 'ردیاب مغناطیسی دارایی با باتری 6000 mAh و نصب بدون سیم‌کشی',
    description:
      'مدل Jimi IoT / Concox AT1 ردیاب مغناطیسی بدون سیم‌کشی با باتری داخلی ۶۰۰۰ میلی‌آمپرساعت، آهنربای قوی و سنسور نور ضدسرقت برای کانتینرها و دارایی‌های سیار است.',
    targetAudience: 'کانتینرهای باربری، تریلرها و کفی‌های بدون کشنده، ژنراتورهای سیار و بسته‌های باارزش',
    quickSpecs: [
      {
        label: 'باتری داخلی',
        value: '6000 mAh',
        sub: 'آماده‌به‌کار حدود ۲۵ روز',
        icon: BatteryCharging,
      },
      {
        label: 'نصب سریع',
        value: 'آهنربای قوی',
        sub: 'بدون نیاز به سیم‌کشی',
        icon: Radio,
      },
      {
        label: 'سنسورها',
        value: 'شتاب‌سنج و نور',
        sub: 'تشخیص جداشدن و باز شدن',
        icon: ShieldCheck,
      },
      {
        label: 'ابعاد و وزن',
        value: '161 g',
        sub: '85.0 × 58.0 × 29.0 mm',
        icon: Zap,
      },
    ],
    detailedSpecs: {
      physical: [
        { label: 'ابعاد', value: '85.0 × 58.0 × 29.0 mm' },
        { label: 'وزن', value: '161 g' },
        { label: 'دمای کاری', value: '-20 °C ... +70 °C' },
        { label: 'رطوبت', value: '5% – 95% (بدون میعان)' },
        { label: 'ضدآب', value: 'طبق منابع IPX5 یا IP67 (بین منابع اختلاف دارد)' },
        { label: 'نصب', value: 'آهنربای قوی' },
      ],
      gnss: [
        { label: 'روش‌ها', value: 'GPS + LBS + Wi-Fi' },
        { label: 'چیپ', value: 'MTK, 32 channels' },
        { label: 'فرکانس', value: 'L1, 1575.42 MHz' },
        { label: 'حساسیت', value: 'Tracking -165 dBm / Acquisition -148 dBm' },
        { label: 'دقت', value: '< 10 m' },
        { label: 'زمان دریافت موقعیت', value: 'Hot < 1 s, Cold avg < 32 s' },
      ],
      cellular: [
        { label: 'شبکه', value: '2G GSM 850/900/1800/1900 MHz' },
        { label: 'داده', value: 'GPRS Class 12, TCP/IP' },
        { label: 'سیم‌کارت', value: 'Nano-SIM (نیازمند سیم‌کارت دیتادار)' },
        { label: 'حافظه', value: '32 + 32 Mb' },
      ],
      electrical: [
        { label: 'نوع', value: 'Li-Polymer 6000 mAh, 3.7 V' },
        { label: 'آماده‌به‌کار', value: 'حدود ۲۵ روز' },
        { label: 'کارکرد پیوسته', value: 'حدود ۱۰۰ ساعت (ارسال موقعیت هر ۱۰ ثانیه)' },
        { label: 'حالت صرفه‌جویی انرژی', value: 'تا حدود ۱٫۵ سال (طبق یک فروشنده)' },
        { label: 'گزینه‌های باتری', value: 'در برخی نسخه‌ها 2500 / 6000 / 10000 mAh' },
      ],
      sensors: [
        { label: 'سنسورها', value: 'شتاب‌سنج و سنسور نور' },
        { label: 'شنود صدا', value: '≤ 3 m' },
        { label: 'ورودی/خروجی', value: 'ندارد' },
      ],
    },
    specSections: [
      {
        title: 'موقعیت‌یابی',
        rows: [
          { label: 'روش‌ها', value: 'GPS + LBS + Wi-Fi' },
          { label: 'چیپ', value: 'MTK, 32 channels' },
          { label: 'فرکانس', value: 'L1, 1575.42 MHz' },
          { label: 'حساسیت', value: 'Tracking -165 dBm / Acquisition -148 dBm' },
          { label: 'دقت', value: '< 10 m' },
          { label: 'زمان دریافت موقعیت', value: 'Hot < 1 s, Cold avg < 32 s' },
        ],
      },
      {
        title: 'ارتباطات',
        rows: [
          { label: 'شبکه', value: '2G GSM 850/900/1800/1900 MHz' },
          { label: 'داده', value: 'GPRS Class 12, TCP/IP' },
          { label: 'سیم‌کارت', value: 'Nano-SIM (نیازمند سیم‌کارت دیتادار)' },
          { label: 'حافظه', value: '32 + 32 Mb' },
        ],
      },
      {
        title: 'باتری',
        rows: [
          { label: 'نوع', value: 'Li-Polymer 6000 mAh, 3.7 V' },
          { label: 'آماده‌به‌کار', value: 'حدود ۲۵ روز' },
          { label: 'کارکرد پیوسته', value: 'حدود ۱۰۰ ساعت (ارسال موقعیت هر ۱۰ ثانیه)' },
          { label: 'حالت صرفه‌جویی انرژی', value: 'تا حدود ۱٫۵ سال (طبق یک فروشنده)' },
          { label: 'گزینه‌های باتری', value: 'در برخی نسخه‌ها 2500 / 6000 / 10000 mAh' },
        ],
      },
      {
        title: 'فیزیکی و محیطی',
        rows: [
          { label: 'ابعاد', value: '85.0 × 58.0 × 29.0 mm' },
          { label: 'وزن', value: '161 g' },
          { label: 'دمای کاری', value: '-20 °C ... +70 °C' },
          { label: 'رطوبت', value: '5% – 95% (بدون میعان)' },
          { label: 'ضدآب', value: 'طبق منابع IPX5 یا IP67 (بین منابع اختلاف دارد)' },
          { label: 'نصب', value: 'آهنربای قوی' },
        ],
      },
      {
        title: 'امکانات',
        rows: [
          { label: 'سنسورها', value: 'شتاب‌سنج و سنسور نور' },
          {
            label: 'هشدارها',
            value:
              'ضدسرقت (جداشدن/باز شدن)، ارتعاش، باتری کم، SOS، ورود/خروج از حصار جغرافیایی، پارک، سرعت',
          },
          { label: 'شنود صدا', value: '≤ 3 m' },
          { label: 'نشانگر LED', value: 'آبی: GNSS، سبز: شبکه، قرمز: تغذیه' },
          { label: 'ورودی/خروجی', value: 'ندارد' },
        ],
      },
    ],
    footnotes: [
      'منبع: مشخصات فروشندگان/توزیع‌کنندگان رسمی (Extradigital, AIO, Kosprod) و Navixy. برای اطلاعات قطعی به سایت سازنده (jimiiot.com) مراجعه کنید.',
      'توجه: نسخه 2G این مدل فقط 2G است؛ پوشش اپراتور محل استفاده را بررسی کنید و نسخه خریداری‌شده را با مدل جدید (4G/باتری‌های دیگر) تطبیق دهید.',
    ],
    myFarzamFeatures: [
      {
        title: 'نمایش درصد باتری و پیش‌بینی زمان شارژ مجدد',
        description:
          'در پنل MyFarzam میزان شارژ باقی‌مانده هر کانتینر نمایش داده شده و در صورت افت زیر ۲۰٪ هشدار صادر می‌شود.',
        reportName: 'مدیریت سلامت و باتری دارایی‌ها',
      },
      {
        title: 'آلارم لحظه‌ای دستکاری و جداشدن ردیاب',
        description:
          'در صورت کنده شدن دستگاه از کانتینر یا تریلر، سنسور نوری پشت دستگاه بلافاصله هشدار امنیتی ارسال می‌کند.',
        reportName: 'رویدادهای امنیتی ضدسرقت',
      },
      {
        title: 'پروفایل ارسال هوشمند (حرکتی / زمان‌بندی)',
        description:
          'در زمان توقف بار، ردیاب در خواب عمیق قرار می‌گیرد و با شروع حرکت به شکل پیوسته مسیر را گزارش می‌دهد.',
        reportName: 'گزارش توقف و جابه‌جایی بار',
      },
      {
        title: 'رهگیری مسیر بین‌شهری و کانتینری',
        description:
          'ثبت نقطه مبدا، زمان عبور از گلوگاه‌ها و ساعت رسیدن محموله به انبار مقصد بر روی نقشه.',
        reportName: 'گزارش زنجیره تأمین و حمل بار',
      },
    ],
    faqs: [
      {
        q: 'آهنربای این دستگاه در جاده‌های ناهموار یا سرعت بالا جدا نمی‌شود؟',
        a: 'خیر؛ این دستگاه به آهنرباهای صنعتی نئودیمیوم با قدرت کشش بالا مجهز است که روی سطوح فلزی کانتینر و شاسی حتی در تکان‌های شدید جاده‌ای کاملاً محکم باقی می‌ماند.',
      },
      {
        q: 'شارژدهی باتری دستگاه چقدر طول می‌کشد؟',
        a: 'بسته به تناوب ارسال موقعیت، در حالت گزارش ساعتی چند ماه مداوم و در حالت ارسال روزانه تا بیش از ۲ الی ۳ سال بدون نیاز به شارژ مجدد کار می‌کند.',
      },
      {
        q: 'اگر کسی دستگاه را از روی بار باز کند متوجه می‌شویم؟',
        a: 'بله؛ یک سنسور نوری دقیق در بخش زیرین دستگاه تعبیه شده که بلافاصله پس از جدا شدن دستگاه از سطح فلزی، هشدار فوری دستکاری را روی پنل و اپلیکیشن ارسال می‌کند.',
      },
    ],
  },
  'obd-diagnostic-series': {
    ...HARDWARE_PRODUCTS['obd-diagnostic-series'],
    datasheetTitle: 'مشخصات فنی Teltonika FMB920',
    datasheetPdfUrl: '/datasheets/Teltonika-FMB920-Specs.pdf',
    datasheetFileName: 'Teltonika-FMB920-Specs.pdf',
    tag: 'اتصال سریع دیاگ OBD',
    accent: 'navy',
    accentHex: '#8B5CF6',
    glowColor: 'rgba(139, 92, 246, 0.28)',
    tagBg: 'bg-purple-600',
    tagText: 'text-white',
    tagBorder: 'border-purple-500',
    tagline: 'ردیاب کوچک 2G با آنتن داخلی GNSS/GSM، بلوتوث و باتری پشتیبان',
    description:
      'ردیاب Teltonika FMB920 با ابعاد فوق‌العاده باریک (79 × 43 × 12 mm)، آنتن داخلی GNSS/GSM، بلوتوث 4.0 + LE و باتری پشتیبان Li-Ion گزینه‌ای ایده‌آل برای خودروهای سازمانی و استیجاری است.',
    targetAudience: 'خودروهای استیجاری، ناوگان شرکت‌های بیمه، اجاره خودرو (Rent-a-Car) و خودروهای سواری اداری',
    quickSpecs: [
      {
        label: 'ابعاد و وزن',
        value: '۵۴ گرم',
        sub: '79 × 43 × 12 mm',
        icon: Zap,
      },
      {
        label: 'ولتاژ ورودی',
        value: '6–30 V DC',
        sub: 'با محافظت اضافه‌ولتاژ',
        icon: Activity,
      },
      {
        label: 'بلوتوث',
        value: '4.0 + LE',
        sub: 'اتصال بی‌سیم به سنسورها',
        icon: Wifi,
      },
      {
        label: 'حافظه داخلی',
        value: '۱۲۸ مگابایت',
        sub: 'باتری Li-Ion 170 mAh',
        icon: ShieldCheck,
      },
    ],
    detailedSpecs: {
      physical: [
        { label: 'ابعاد', value: '79 × 43 × 12 mm' },
        { label: 'وزن', value: '۵۴ گرم' },
        { label: 'دمای کاری بدون باتری', value: '-40 °C ... +85 °C' },
        { label: 'دمای شارژ باتری', value: '0 °C ... +45 °C' },
        { label: 'درجه حفاظت', value: 'IP54' },
        { label: 'حافظه', value: '۱۲۸ مگابایت' },
        { label: 'سنسور داخلی', value: 'شتاب‌سنج' },
      ],
      gnss: [
        { label: 'سیستم‌ها', value: 'GPS, GLONASS, GALILEO, BEIDOU, SBAS, QZSS, DGPS, AGPS' },
        { label: 'گیرنده', value: '۳۳ کاناله' },
        { label: 'حساسیت ردیابی', value: '-165 dBm' },
        { label: 'دقت', value: '< 2.5 m CEP' },
        { label: 'زمان دریافت موقعیت', value: 'Hot < 1 s, Warm < 25 s, Cold < 35 s' },
      ],
      cellular: [
        { label: 'شبکه', value: '2G Quad-band 850/900/1800/1900 MHz' },
        { label: 'داده', value: 'GPRS Class 12 (240 kbps), SMS' },
        { label: 'سیم‌کارت', value: 'Micro-SIM' },
        { label: 'بلوتوث', value: '4.0 + LE' },
        { label: 'پورت', value: 'Micro-USB' },
      ],
      electrical: [
        { label: 'ولتاژ ورودی', value: '6–30 V DC با محافظت اضافه‌ولتاژ' },
        { label: 'حداکثر جریان (برچسب دستگاه)', value: '1 A' },
        { label: 'باتری پشتیبان', value: 'Li-Ion 170 mAh, 3.7 V' },
      ],
      sensors: [
        { label: 'ورودی دیجیتال', value: '۱' },
        { label: 'خروجی دیجیتال', value: '۱' },
        { label: 'ورودی آنالوگ', value: '۱' },
      ],
    },
    specSections: [
      {
        title: 'موقعیت‌یابی',
        rows: [
          { label: 'سیستم‌ها', value: 'GPS, GLONASS, GALILEO, BEIDOU, SBAS, QZSS, DGPS, AGPS' },
          { label: 'گیرنده', value: '۳۳ کاناله' },
          { label: 'حساسیت ردیابی', value: '-165 dBm' },
          { label: 'دقت', value: '< 2.5 m CEP' },
          { label: 'زمان دریافت موقعیت', value: 'Hot < 1 s, Warm < 25 s, Cold < 35 s' },
        ],
      },
      {
        title: 'ارتباطات',
        rows: [
          { label: 'شبکه', value: '2G Quad-band 850/900/1800/1900 MHz' },
          { label: 'داده', value: 'GPRS Class 12 (240 kbps), SMS' },
          { label: 'سیم‌کارت', value: 'Micro-SIM' },
          { label: 'بلوتوث', value: '4.0 + LE' },
          { label: 'پورت', value: 'Micro-USB' },
        ],
      },
      {
        title: 'تغذیه',
        rows: [
          { label: 'ولتاژ ورودی', value: '6–30 V DC با محافظت اضافه‌ولتاژ' },
          { label: 'حداکثر جریان (برچسب دستگاه)', value: '1 A' },
          { label: 'باتری پشتیبان', value: 'Li-Ion 170 mAh, 3.7 V' },
        ],
      },
      {
        title: 'ورودی و خروجی',
        rows: [
          { label: 'ورودی دیجیتال', value: '۱' },
          { label: 'خروجی دیجیتال', value: '۱' },
          { label: 'ورودی آنالوگ', value: '۱' },
        ],
      },
      {
        title: 'فیزیکی و محیطی',
        rows: [
          { label: 'ابعاد', value: '79 × 43 × 12 mm' },
          { label: 'وزن', value: '۵۴ گرم' },
          { label: 'دمای کاری بدون باتری', value: '-40 °C ... +85 °C' },
          { label: 'دمای شارژ باتری', value: '0 °C ... +45 °C' },
          { label: 'درجه حفاظت', value: 'IP54' },
          { label: 'حافظه', value: '۱۲۸ مگابایت' },
          { label: 'سنسور داخلی', value: 'شتاب‌سنج' },
        ],
      },
      {
        title: 'امکانات',
        rows: [
          {
            label: 'سناریوها',
            value:
              'رانندگی اقتصادی، هشدار سرعت، تشخیص جمر، قطع تغذیه، یدک‌کشی، تصادف، حصار جغرافیایی، کنترل خروجی با تماس',
          },
        ],
      },
    ],
    wiringTable: {
      title: 'سیم‌بندی (طبق برچسب دستگاه)',
      headers: ['رنگ سیم', 'کاربرد'],
      rows: [
        ['قرمز', 'تغذیه مثبت 6–30 V DC'],
        ['مشکی', 'GND (منفی)'],
        ['زرد', 'DIN 1'],
        ['خاکستری', 'AIN 1'],
        ['سفید', 'DOUT 1'],
      ],
    },
    footnotes: [
      'منبع: Teltonika Datasheet v1.5 (2024) و برچسب دستگاه. برای آخرین نسخه به سایت رسمی teltonika-gps.com مراجعه کنید.',
      'توجه: دستگاه فقط 2G است؛ پوشش اپراتور محل استفاده را بررسی کنید.',
    ],
    myFarzamFeatures: [
      {
        title: 'کارنامه رفتار راننده و امتیازدهی Eco-Driving',
        description:
          'امتیازدهی خودکار به رانندگان بر اساس تعداد ترمزهای ناگهانی، شتاب‌گیری غیرایمن و سرعت غیرمجاز در سامانه MyFarzam.',
        reportName: 'گزارش رفتار رانندگی و ایمنی',
      },
      {
        title: 'تشخیص خودکار تصادف و بازسازی لحظات قبل از حادثه',
        description:
          'در هنگام بروز ضربه شدید، داده‌های ثانیه‌به‌ثانیه شتاب و سرعت پیش و پس از حادثه برای بررسی کارشناسی ثبت می‌شود.',
        reportName: 'گزارش حوادث و رویدادهای ایمنی',
      },
      {
        title: 'مدیریت خودروهای استیجاری و شرکت‌های لیزینگ',
        description:
          'کنترل کیلومتر کارکرد واقعی، اعلان سررسید اقساط و سرویس‌های دوره‌ای بدون نیاز به مراجعه حضوری خودرو.',
        reportName: 'داشبورد مدیریت ناوگان استیجاری',
      },
      {
        title: 'اتصال بی‌سیم به سنسورها از طریق بلوتوث',
        description:
          'امکان افزودن سنسورهای بی‌سیم دما یا تگ‌های شناسایی بدون کشیدن حتی یک رشته سیم اضافه در کابین.',
        reportName: 'ماژول سنسورهای بی‌سیم',
      },
    ],
    faqs: [
      {
        q: 'مزیت اصلی این مدل برای خودروهای استیجاری و صفر کیلومتر چیست؟',
        a: 'ابعاد فوق‌العاده باریک (ضخامت تنها ۱۲ میلی‌متر) به همراه نصب سریع بدون آسیب به سیم‌کشی فابریک باعث می‌شود خودرو با سرعت بالا تجهیز شده و گارانتی کارخانه کاملاً محفوظ بماند.',
      },
      {
        q: 'آیا بدون سنسور اضافی هم می‌تواند رانندگی پرخطر را تشخیص دهد؟',
        a: 'بله؛ شتاب‌سنج داخلی ۳محوره این ردیاب به‌صورت خودکار ترمزهای شدید، شتاب‌گیری ناگهانی، پیچیدن با سرعت بالا و ضربه تصادف را شناسایی و به سامانه گزارش می‌کند.',
      },
      {
        q: 'آیا امکان جابه‌جایی سریع دستگاه روی خودروی دیگر وجود دارد؟',
        a: 'بله؛ در روش نصب سریع سوکتی، ردیاب را می‌توان در چند دقیقه بدون نیاز به سیم‌کشی مجدد بین خودروهای ناوگان جابه‌جا کرد.',
      },
    ],
  },
};

interface ProductDetailPageProps {
  productId: string;
  heroCurveConfig: Omit<HeroNotchParams, 'width' | 'height'>;
  showCadOverlay?: boolean;
  onBackToCatalog: () => void;
  onOpenLoginModal: () => void;
  onNavigatePage: (
    page: SitePageId,
    options?: { service?: string; model?: string; softwareTab?: string; productId?: string }
  ) => void;
}

const HAS_PERSIAN_REGEX = /[\u0600-\u06FF]/;
const LATIN_SEGMENT_REGEX = /([A-Za-z0-9+<>=°][A-Za-z0-9×x.,:+*/\-–…°=<> ]*[A-Za-z0-9°%+])/;

/**
 * Prevents Unicode BiDi parenthesis/symbol mirroring in mixed RTL/LTR spec cells.
 */
function renderBiDiSafeText(text: string) {
  if (!HAS_PERSIAN_REGEX.test(text)) {
    return (
      <bdi dir="ltr" className="inline-block">
        {text}
      </bdi>
    );
  }
  const parts = text.split(LATIN_SEGMENT_REGEX);
  return (
    <bdi dir="rtl" className="inline-block">
      {parts.map((part, idx) =>
        part && LATIN_SEGMENT_REGEX.test(part) ? (
          <bdi key={idx} dir="ltr" className="inline-block">
            {part}
          </bdi>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </bdi>
  );
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productId,
  heroCurveConfig,
  showCadOverlay,
  onBackToCatalog,
  onOpenLoginModal,
  onNavigatePage,
}) => {
  const product = PRODUCT_DETAILS_DATABASE[productId];
  const [galleries, setGalleries] = useState(() => mergeContent(null).hardware.productGalleries);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/content', { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        const savedGalleries = data?.content?.hardware?.productGalleries;
        if (!controller.signal.aborted && Array.isArray(savedGalleries)) setGalleries(savedGalleries);
      })
      .catch(() => {
        // Keep the bundled gallery available when the CMS is offline.
      });
    return () => controller.abort();
  }, []);

  const savedImages = galleries.find((entry) => entry?.productId === product.id)?.images;
  const images = Array.isArray(savedImages)
    ? savedImages
        .filter((image) => typeof image?.src === 'string' && image.src.trim())
        .map((image) => ({
          src: image.src.trim(),
          alt: typeof image.alt === 'string' ? image.alt : undefined,
          caption: typeof image.caption === 'string' ? image.caption : undefined,
        }))
    : [];

  const inquire = () => onNavigatePage('contact', { model: product.name });
  const specSections = (product.specSections || [
    { title: 'موقعیت‌یابی', rows: product.detailedSpecs.gnss },
    { title: 'ارتباطات', rows: product.detailedSpecs.cellular },
    { title: 'تغذیه', rows: product.detailedSpecs.electrical },
    { title: 'ورودی و خروجی', rows: product.detailedSpecs.sensors },
    { title: 'فیزیکی و محیطی', rows: product.detailedSpecs.physical },
  ]).filter((section) => section.rows.length);
  const related = Object.values(PRODUCT_DETAILS_DATABASE).filter((item) => item.id !== product.id).slice(0, 3);

  return (
    <div className="w-full pb-14" dir="rtl">
      <SubPageCurvedHeader
        activePage="hardware"
        heroCurveConfig={heroCurveConfig}
        showCadOverlay={showCadOverlay}
        onNavigatePage={onNavigatePage}
        onOpenLoginModal={onOpenLoginModal}
        parentBreadcrumb={{ label: 'سخت‌افزار', onClick: onBackToCatalog }}
        tag={product.tag}
        title={product.name}
        description={
          <bdi dir="ltr" className="block w-fit text-sm font-bold tracking-wide text-[#FFAD83] sm:text-base">
            {product.seriesCode}
          </bdi>
        }
        primaryCtaLabel="استعلام قیمت و مشاوره"
        onPrimaryCta={inquire}
        secondaryCtaLabel="مشخصات فنی"
        onSecondaryCta={() => document.getElementById('product-specs')?.scrollIntoView()}
        customVisual={<ProductGallery key={product.id} images={images} fallback={{ src: product.image, alt: product.name }} />}
      />

      <div className="mx-auto max-w-[1260px] space-y-8 px-4 pt-7 sm:space-y-12 sm:px-6 sm:pt-10">
        <nav aria-label="بخش‌های صفحه محصول" className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-white bg-[#F7F9FB] px-4 py-2.5 text-sm font-bold text-[#526574] shadow-sm sm:px-6">
          <a href="#product-overview" className="py-2 hover:text-[#D95114]">معرفی</a>
          <a href="#product-specs" className="py-2 hover:text-[#D95114]">مشخصات فنی</a>
          {!!product.faqs.length && <a href="#product-faq" className="py-2 hover:text-[#D95114]">سؤالات متداول</a>}
          {product.datasheetPdfUrl && (
            <a href={product.datasheetPdfUrl} download={product.datasheetFileName} title={product.datasheetTitle} className="inline-flex items-center gap-2 rounded-full bg-[#102333] px-4 py-2 text-xs text-white transition-colors hover:bg-[#24455B] sm:ms-auto sm:text-sm">
              <Download size={16} aria-hidden="true" />
              دانلود دیتاشیت
            </a>
          )}
        </nav>

        <section id="product-overview" aria-labelledby="product-overview-title" className="scroll-mt-24 rounded-[26px] border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(16,35,51,0.06)] sm:p-8">
          <h2 id="product-overview-title" className="mb-3 text-xl font-black text-[#102333] sm:text-2xl">معرفی محصول</h2>
          <p className="max-w-[72ch] text-sm font-medium leading-7 text-[#526574] sm:text-base sm:leading-8">
            {renderBiDiSafeText(product.description)}
          </p>
          <p className="mt-2 text-sm leading-7 text-[#526574]">
            <strong className="me-1.5 text-[#102333]">مناسب برای</strong>
            {renderBiDiSafeText(product.targetAudience)}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {product.quickSpecs.map(({ label, value, sub, icon: Icon }) => (
              <div key={label} className="min-w-0 rounded-2xl border border-[#E0E7EE] bg-[#F4F7FA] p-3 sm:p-4">
                <Icon className="mb-3 h-5 w-5 text-[#D95114]" />
                <dt className="text-xs font-bold text-[#526574]">{label}</dt>
                <dd className="mt-1 break-words text-sm font-black text-[#102333] sm:text-base">{renderBiDiSafeText(value)}</dd>
                <dd className="mt-1 text-[11px] leading-5 text-[#526574] sm:text-xs">{renderBiDiSafeText(sub)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="product-specs" aria-labelledby="product-specs-title" className="scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F26422]/10 px-3 py-1 text-xs font-extrabold text-[#D95114] mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F26422]" aria-hidden="true" />
                <span>جدول مشخصات فنی</span>
              </div>
              <h2 id="product-specs-title" className="text-xl font-black text-[#102333] sm:text-2xl">
                مشخصات فنی
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <bdi dir="ltr" className="inline-flex items-center rounded-xl border border-[#DDE5ED] bg-white px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-[#102333] shadow-sm">
                {product.seriesCode}
              </bdi>
              <span className="inline-flex items-center rounded-xl bg-[#102333]/5 px-3 py-1.5 text-xs font-bold text-[#526574] tabular-nums">
                {specSections.length.toLocaleString('fa-IR')} بخش
              </span>
            </div>
          </div>

          {/* Balanced 2-column masonry so cards pack cleanly with zero awkward vertical gaps */}
          <div className="columns-1 lg:columns-2 gap-4 sm:gap-5 space-y-4 sm:space-y-5">
            {specSections.map((section) => (
              <div
                key={section.title}
                className="break-inside-avoid overflow-hidden rounded-[22px] border border-[#DDE5ED] bg-white/95 shadow-[0_8px_24px_rgba(16,35,51,0.05)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#DDE5ED] bg-gradient-to-l from-[#142C3F] to-[#0D1E2C] px-4 py-3.5 sm:px-5">
                  <h3 className="flex items-center gap-2.5 text-sm font-extrabold text-white">
                    <span className="h-4 w-1 rounded-full bg-[#F26422] shrink-0" aria-hidden="true" />
                    <span>{section.title}</span>
                  </h3>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10.5px] font-bold text-slate-200 tabular-nums shrink-0">
                    {section.rows.length.toLocaleString('fa-IR')} مورد
                  </span>
                </div>
                <table aria-label={section.title} className="w-full table-fixed border-collapse text-right text-xs leading-6 sm:text-[13.5px]">
                  <tbody>
                    {section.rows.map(({ label, value }, i) => (
                      <tr
                        key={i}
                        className="border-b border-[#E8EDF2] last:border-0 even:bg-[#F7F9FC] transition-colors hover:bg-[#F26422]/[0.03]"
                      >
                        <th
                          scope="row"
                          className="w-[38%] break-words border-l border-[#E8EDF2]/80 px-3.5 py-2.5 align-top font-bold text-[#102333] sm:px-5 sm:py-3"
                        >
                          {renderBiDiSafeText(label)}
                        </th>
                        <td className="break-words px-3.5 py-2.5 align-top font-medium text-[#334756] tabular-nums sm:px-5 sm:py-3">
                          {renderBiDiSafeText(value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          {product.wiringTable && (
            <div className="mt-5 overflow-hidden rounded-[22px] border border-[#DDE5ED] bg-white/95 shadow-[0_8px_24px_rgba(16,35,51,0.05)]">
              <div className="flex items-center justify-between gap-2 bg-gradient-to-l from-[#142C3F] to-[#0D1E2C] px-4 py-3.5 sm:px-5">
                <h3 id="product-wiring-title" className="flex items-center gap-2.5 text-sm font-extrabold text-white">
                  <span className="h-4 w-1 rounded-full bg-[#F26422] shrink-0" aria-hidden="true" />
                  <span>{product.wiringTable.title}</span>
                </h3>
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10.5px] font-bold text-slate-200 tabular-nums shrink-0">
                  {product.wiringTable.rows.length.toLocaleString('fa-IR')} رشته
                </span>
              </div>
              <div className="overflow-x-auto">
                <table aria-labelledby="product-wiring-title" className="w-full min-w-[420px] border-collapse text-right text-xs leading-6 sm:text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#DDE5ED] bg-[#EFF3F7]">
                      {product.wiringTable.headers.map((header, i) => (
                        <th
                          key={i}
                          scope="col"
                          className={`px-4 py-2.5 font-black text-[#102333] ${i === 0 ? 'w-16 text-center' : ''}`}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {product.wiringTable.rows.map((row, i) => {
                      const WIRE_COLOR_MAP: Record<string, string> = {
                        'قرمز': '#DC2626',
                        'مشکی': '#111827',
                        'زرد': '#EAB308',
                        'زرد پررنگ': '#EAB308',
                        'زرد کمرنگ': '#FEF08A',
                        'سفید': '#FFFFFF',
                        'سبز': '#16A34A',
                        'سبز تیره': '#15803D',
                        'سبز روشن': '#4ADE80',
                        'آبی': '#2563EB',
                        'آبی تیره': '#1D4ED8',
                        'آبی روشن': '#60A5FA',
                        'خاکستری': '#6B7280',
                        'قهوه‌ای': '#92400E',
                        'بنفش': '#9333EA',
                        'صورتی': '#EC4899',
                        'نارنجی': '#F97316',
                        'فیروزه‌ای': '#06B6D4',
                      };
                      return (
                        <tr key={i} className="border-b border-[#E8EDF2] last:border-0 even:bg-[#F7F9FC] transition-colors hover:bg-[#F26422]/[0.03]">
                          {row.map((cell, j) => {
                            const swatch = WIRE_COLOR_MAP[cell.trim()];
                            return (
                              <td
                                key={j}
                                className={`px-4 py-2.5 text-[#334756] tabular-nums ${
                                  j === 0 ? 'text-center font-bold text-[#102333]' : 'font-medium'
                                }`}
                              >
                                {swatch ? (
                                  <span className="inline-flex items-center gap-2">
                                    <span
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5 rounded-full border border-slate-400/50 shadow-inner shrink-0"
                                      style={{ backgroundColor: swatch }}
                                    />
                                    <span>{renderBiDiSafeText(cell)}</span>
                                  </span>
                                ) : (
                                  renderBiDiSafeText(cell)
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!!product.footnotes?.length && (
            <div className="mt-5 rounded-2xl border border-[#DDE5ED] bg-[#F7F9FC] p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#102333] mb-2">
                <Info className="w-4 h-4 text-[#D95114] shrink-0" />
                <span>نکات و منابع فنی</span>
              </div>
              <ul className="list-disc space-y-1.5 ps-5 text-xs leading-6 text-[#526574]">
                {product.footnotes.map((note) => (
                  <li key={note}>{renderBiDiSafeText(note)}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {!!product.faqs.length && (
          <section id="product-faq" aria-labelledby="product-faq-title" className="scroll-mt-24 rounded-[26px] border border-white bg-white/90 p-5 shadow-sm sm:p-8">
            <h2 id="product-faq-title" className="mb-4 text-xl font-black text-[#102333] sm:text-2xl">سؤالات متداول</h2>
            <div className="space-y-2.5">
              {product.faqs.map(({ q, a }) => (
                <details key={q} className="group rounded-xl border border-[#E0E7EE] bg-[#F6F8FB]">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-extrabold text-[#102333]">
                    {renderBiDiSafeText(q)}
                    <ChevronDown size={17} aria-hidden="true" className="shrink-0 text-[#D95114] transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="border-t border-[#E0E7EE] px-4 py-3 text-sm leading-7 text-[#526574]">{renderBiDiSafeText(a)}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <aside className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] bg-gradient-to-l from-[#173547] to-[#0E1F2A] p-5 text-white sm:p-7">
          <div>
            <h2 className="text-lg font-black">استعلام قیمت و نصب</h2>
            <p className="mt-1 text-sm text-slate-200">{product.name} <bdi dir="ltr">{product.seriesCode}</bdi></p>
          </div>
          <button type="button" onClick={inquire} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#C64A13] px-5 text-sm font-bold text-white transition-colors hover:bg-[#AD3C0B]">
            <PhoneCall size={17} aria-hidden="true" />
            درخواست مشاوره
          </button>
        </aside>

        <section aria-labelledby="related-products-title">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="related-products-title" className="text-xl font-black text-[#102333] sm:text-2xl">محصولات دیگر</h2>
            <button type="button" onClick={onBackToCatalog} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold text-[#A13D17] hover:underline">
              همهٔ محصولات <ArrowLeft size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {related.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigatePage('hardware', { productId: item.id })}
                className="group flex min-w-0 cursor-pointer items-center gap-4 rounded-2xl border border-[#DDE5ED] bg-white/95 p-3 text-start shadow-sm transition-colors hover:border-[#F26422] sm:flex-col sm:items-start sm:p-4"
              >
                <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F4F7FA] sm:h-32 sm:w-full">
                  <img src={item.image} alt="" loading="lazy" decoding="async" className="h-full w-full max-h-full max-w-full object-contain p-2" />
                </div>
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold text-[#102333] group-hover:text-[#A13D17]">{item.name}</span>
                  <bdi dir="ltr" className="mt-1 block text-xs font-semibold text-[#526574]">{item.seriesCode}</bdi>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
