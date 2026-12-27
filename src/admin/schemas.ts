import {
  LayoutDashboard,
  Home,
  Cpu,
  Monitor,
  Building2,
  PhoneCall,
  Image as ImageIcon,
  Inbox,
  Users,
  Settings,
  Activity,
  type LucideIcon,
} from 'lucide-react';

export type FieldType = 'text' | 'textarea' | 'icon' | 'image' | 'image-transform' | 'text-style' | 'navbar-scale' | 'select' | 'tags' | 'kpis' | 'specs' | 'toggle';

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  hint?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  readOnly?: boolean;
  /** For type: 'text-style', item keys concatenated to preview the full line */
  previewKeys?: string[];
}

export interface SectionDef {
  path: string;
  label: string;
  description?: string;
  kind: 'fields' | 'list' | 'strings' | 'product-galleries';
  fields?: FieldDef[];
  itemTitleKey?: string;
  itemSubtitleKey?: string;
  addLabel?: string;
}

export interface GroupDef {
  id: string;
  label: string;
  icon: LucideIcon;
  pagePath?: string;
  adminOnly?: boolean;
  description?: string;
  sections: SectionDef[];
}

export const CONTENT_GROUPS: GroupDef[] = [
  {
    id: 'home',
    label: 'صفحه اصلی',
    icon: Home,
    pagePath: '/',
    description: 'اسلایدهای هیرو، نوار ویژگی‌ها، بخش معرفی، سه کارت راهکار و شاخص‌های KPI',
    sections: [
      {
        path: 'home.hero.slides',
        label: 'اسلایدهای هیرو',
        description: 'هر اسلاید ۵ ثانیه نمایش داده می‌شود؛ ترتیب اسلایدها همان ترتیب نمایش است.',
        kind: 'list',
        itemTitleKey: 'titleLine1',
        itemSubtitleKey: 'eyebrow',
        addLabel: 'افزودن اسلاید',
        fields: [
          { key: 'eyebrow', label: 'برچسب بالای تیتر', type: 'text' },
          { key: 'titleLine1', label: 'خط اول تیتر', type: 'text' },
          {
            key: 'line1Style',
            label: 'تنظیمات کلی خط اول تیتر',
            type: 'text-style',
            previewKeys: ['titleLine1'],
            hint: 'تغییر یکجای سایز، جابه‌جایی، رنگ و وزن فونت پیدا برای کل خط اول (جداگانه برای دسکتاپ و موبایل).',
          },
          { key: 'line2Prefix', label: 'پیشوند خط دوم', type: 'text', placeholder: 'مثلاً: با' },
          { key: 'highlight', label: 'کلمهٔ هایلایت نارنجی', type: 'text' },
          { key: 'titleLine2', label: 'ادامهٔ خط دوم', type: 'text' },
          {
            key: 'line2Style',
            label: 'تنظیمات کلی خط دوم تیتر',
            type: 'text-style',
            previewKeys: ['line2Prefix', 'highlight', 'titleLine2'],
            hint: 'تغییر یکجای سایز، جابه‌جایی، رنگ و وزن فونت پیدا برای کل خط دوم (جداگانه برای دسکتاپ و موبایل).',
          },
          { key: 'image', label: 'تصویر اسلاید', type: 'image' },
          { key: 'imageAlt', label: 'متن جایگزین تصویر (alt)', type: 'text' },
          {
            key: '__imageTransform',
            label: 'تنظیمات نمایش تصویر (سایز، زاویه، موقعیت و پیش‌نمایش زنده)',
            type: 'image-transform',
            hint: 'تغییرات را به‌صورت زنده روی پیش‌نمایش ببینید و در پایان دکمهٔ ذخیره را بزنید.',
          },
          { key: 'description', label: 'توضیح اسلاید', type: 'textarea' },
        ],
      },
      {
        path: 'home.strip.items',
        label: 'نوار ویژگی‌ها',
        description: 'نوار سفید زیر هیرو با ۶ آیتم آیکون‌دار.',
        kind: 'list',
        itemTitleKey: 'label',
        addLabel: 'افزودن ویژگی',
        fields: [
          { key: 'label', label: 'عنوان', type: 'text' },
          { key: 'icon', label: 'آیکون', type: 'icon' },
        ],
      },
      {
        path: 'home.control',
        label: 'بخش «همه چیز تحت کنترل شماست»',
        kind: 'fields',
        fields: [
          { key: 'kicker', label: 'برچسب کوچک بالای تیتر', type: 'text' },
          { key: 'title', label: 'تیتر', type: 'text' },
          { key: 'description', label: 'توضیح', type: 'textarea' },
          { key: 'image', label: 'تصویر بخش', type: 'image' },
          { key: 'imageAlt', label: 'متن جایگزین تصویر (alt)', type: 'text' },
        ],
      },
      {
        path: 'home.pillars',
        label: 'عنوان بخش «سه ضلع راهکار یکپارچه»',
        kind: 'fields',
        fields: [
          { key: 'kicker', label: 'برچسب کوچک', type: 'text' },
          { key: 'title', label: 'تیتر بخش', type: 'text' },
        ],
      },
      {
        path: 'home.pillars.items',
        label: 'کارت‌های سه ضلع راهکار',
        kind: 'list',
        itemTitleKey: 'title',
        itemSubtitleKey: 'theme',
        addLabel: 'افزودن کارت',
        fields: [
          { key: 'icon', label: 'آیکون', type: 'icon' },
          {
            key: 'theme',
            label: 'ظاهر کارت',
            type: 'select',
            options: [
              { value: 'light', label: 'روشن (سفید)' },
              { value: 'dark', label: 'تیره (سرمه‌ای)' },
            ],
          },
          { key: 'title', label: 'عنوان کارت', type: 'text' },
          { key: 'description', label: 'توضیح کارت', type: 'textarea' },
          { key: 'chips', label: 'چیپ‌های فنی', type: 'tags', hint: 'با ویرگول جدا کنید؛ مثلاً: API, ERP' },
        ],
      },
      {
        path: 'home.stats',
        label: 'متن‌ها و تصویر نوار آمار (CTA)',
        kind: 'fields',
        fields: [
          { key: 'ctaTitle', label: 'تیتر دعوت به اقدام', type: 'text' },
          { key: 'ctaButton', label: 'متن دکمه', type: 'text' },
          { key: 'image', label: 'تصویر پس‌زمینه سمت راست (کامیون)', type: 'image' },
          { key: 'imageAlt', label: 'متن جایگزین تصویر (alt)', type: 'text' },
        ],
      },
      {
        path: 'home.stats.kpis',
        label: 'شاخص‌های KPI (دایره‌ها)',
        kind: 'list',
        itemTitleKey: 'value',
        itemSubtitleKey: 'label1',
        addLabel: 'افزودن شاخص',
        fields: [
          { key: 'icon', label: 'آیکون', type: 'icon' },
          { key: 'value', label: 'عدد / مقدار', type: 'text' },
          { key: 'label1', label: 'خط اول برچسب', type: 'text' },
          { key: 'label2', label: 'خط دوم برچسب', type: 'text' },
        ],
      },
      {
        path: 'clients',
        label: 'عنوان بخش مشتریان و سازمان‌های همکار',
        description: 'این بخش مشترک بین صفحهٔ اصلی و صفحهٔ شرکت است؛ با ذخیره کردن، در هر دو صفحه به‌روزرسانی می‌شود.',
        kind: 'fields',
        fields: [
          { key: 'kicker', label: 'برچسب بالای تیتر', type: 'text' },
          { key: 'title', label: 'تیتر بخش', type: 'text' },
        ],
      },
      {
        path: 'clients.items',
        label: 'لیست مشتریان و همراهان آتی‌فرزام',
        description: 'تغییرات این لیست همزمان در صفحهٔ اصلی (Landing) و صفحهٔ شرکت (/company) نمایش داده می‌شود.',
        kind: 'list',
        itemTitleKey: 'name',
        itemSubtitleKey: 'logoSrc',
        addLabel: 'افزودن مشتری / همکار',
        fields: [
          { key: 'name', label: 'نام سازمان / شرکت', type: 'text' },
          { key: 'logoSrc', label: 'لوگوی سازمان (SVG / PNG / WebP)', type: 'image' },
        ],
      },
    ],
  },
  {
    id: 'hardware',
    label: 'صفحه سخت‌افزار',
    icon: Cpu,
    pagePath: '/hardware',
    description: 'تصویر هیرو، هدر، بنر شعاری، اسلایدهای شعار، بج‌ها و کاتالوگ مدل‌های ردیاب',
    sections: [
      {
        path: 'hardware.hero',
        label: 'تصویر هیرو صفحه سخت‌افزار',
        description: 'می‌توانید تصویر حالت بسته و ۳ لایهٔ حالت باز (افکت سه‌بعدی) را عوض کنید، یا یک تصویر تکی دلخواه بگذارید.',
        kind: 'fields',
        fields: [
          {
            key: '__groupTransform',
            label: 'تنظیمات کلی (جابه‌جایی و سایز همزمان همه لایه‌ها)',
            type: 'image-transform',
            hint: 'این تنظیمات به‌صورت یکجا روی کل ردیاب (حالت بسته و هر ۳ لایهٔ حالت باز) اعمال می‌شود؛ تنظیمات تکی هر تصویر هم سر جایش است.',
          },
          { key: 'closedImage', label: 'تصویر حالت بسته ردیاب', type: 'image' },
          { key: 'topImage', label: 'تصویر قاب بالایی (حالت باز)', type: 'image' },
          { key: 'pcbImage', label: 'تصویر برد و باتری (حالت باز)', type: 'image' },
          { key: 'bottomImage', label: 'تصویر قاب پایینی (حالت باز)', type: 'image' },
          {
            key: 'customImage',
            label: 'تصویر تکی جایگزین (اختیاری)',
            type: 'image',
            hint: 'اگر این فیلد پر شود، به‌جای انیمیشن سه‌لایه همین تصویر در هیرو نمایش داده می‌شود.',
          },
          { key: 'imageAlt', label: 'متن جایگزین تصویر (alt)', type: 'text' },
        ],
      },
      {
        path: 'hardware.productGalleries',
        label: 'گالری تصاویر محصولات',
        description: 'یک محصول را انتخاب کنید و چند تصویر را یکجا بارگذاری کنید. اولین تصویر در گالری صفحهٔ محصول نمایش داده می‌شود.',
        kind: 'product-galleries',
      },
      {
        path: 'hardware.header',
        label: 'تیتر هدر صفحه',
        kind: 'fields',
        fields: [
          { key: 'tag', label: 'برچسب بالای هدر', type: 'text' },
          { key: 'titleLine1', label: 'خط اول تیتر', type: 'text' },
          { key: 'highlightWord', label: 'کلمهٔ هایلایت خط اول', type: 'text' },
          {
            key: 'line1Style',
            label: 'تنظیمات کلی خط اول تیتر',
            type: 'text-style',
            previewKeys: ['titleLine1', 'highlightWord'],
            hint: 'تغییر یکجای سایز، جابه‌جایی، رنگ و وزن فونت پیدا برای کل خط اول (همراه با کلمه هایلایت).',
          },
          { key: 'titleLine2', label: 'خط دوم تیتر', type: 'text' },
          { key: 'highlightWord2', label: 'کلمهٔ هایلایت خط دوم', type: 'text' },
          {
            key: 'line2Style',
            label: 'تنظیمات کلی خط دوم تیتر',
            type: 'text-style',
            previewKeys: ['titleLine2', 'highlightWord2'],
            hint: 'تغییر یکجای سایز، جابه‌جایی، رنگ و وزن فونت پیدا برای کل خط دوم (همراه با کلمه هایلایت).',
          },
        ],
      },
      {
        path: 'hardware.banner',
        label: 'بنر شعاری',
        kind: 'fields',
        fields: [
          { key: 'badge', label: 'متن بج برند', type: 'text' },
          { key: 'image', label: 'تصویر پس‌زمینه بنر', type: 'image' },
          { key: 'imageAlt', label: 'متن جایگزین تصویر (alt)', type: 'text' },
          { key: 'ctaLabel', label: 'متن دکمهٔ اصلی', type: 'text' },
          { key: 'ctaSubLabel', label: 'متن فرعی دکمه', type: 'text' },
        ],
      },
      {
        path: 'hardware.sloganSlides',
        label: 'اسلایدهای شعار بنر',
        kind: 'list',
        itemTitleKey: 'part1',
        itemSubtitleKey: 'part2',
        addLabel: 'افزودن شعار',
        fields: [
          { key: 'part1', label: 'بخش اول (سفید)', type: 'text' },
          { key: 'part2', label: 'بخش دوم (نارنجی)', type: 'text' },
          { key: 'subtitle', label: 'زیرنویس', type: 'textarea' },
        ],
      },
      {
        path: 'hardware.badges',
        label: 'بج‌های ویژگی بنر',
        kind: 'strings',
        addLabel: 'افزودن بج',
      },
      {
        path: 'hardware.models',
        label: 'کاتالوگ مدل‌های ردیاب',
        description: 'کارت‌های صفحهٔ اختصاصی سخت‌افزار (/hardware?view=dedicated)',
        kind: 'list',
        itemTitleKey: 'name',
        itemSubtitleKey: 'code',
        addLabel: 'افزودن مدل',
        fields: [
          { key: 'code', label: 'کد مدل', type: 'text', placeholder: 'AF-200' },
          { key: 'name', label: 'نام مدل', type: 'text' },
          { key: 'category', label: 'دسته‌بندی', type: 'text' },
          { key: 'categoryBg', label: 'کلاس رنگ دسته‌بندی', type: 'text', hint: 'کلاس Tailwind مثل bg-[#F26422] یا bg-blue-600' },
          { key: 'tagline', label: 'شعار کوتاه', type: 'textarea' },
          { key: 'targetAudience', label: 'مخاطب هدف', type: 'textarea' },
          { key: 'image', label: 'تصویر مدل', type: 'image' },
          { key: 'accentColor', label: 'رنگ اکسنت (HEX)', type: 'text', placeholder: '#F26422' },
          { key: 'filterStyle', label: 'فیلتر CSS تصویر (اختیاری)', type: 'text', placeholder: 'hue-rotate(330deg) saturate(1.2)' },
          { key: 'specs', label: 'مشخصات فنی (۴ مورد)', type: 'specs' },
        ],
      },
    ],
  },
  {
    id: 'software',
    label: 'صفحه نرم‌افزار',
    icon: Monitor,
    pagePath: '/software',
    description: 'تصویر هیرو، بخش نمایشی MyFarzam، مراحل چهارگانه و گزارش‌های تحلیلی',
    sections: [
      {
        path: 'software.hero',
        label: 'تصویر هیرو صفحه نرم‌افزار',
        description: 'تصویر سه‌بعدی نمایش‌داده‌شده در بخش هیروی صفحه نرم‌افزار.',
        kind: 'fields',
        fields: [
          { key: 'image', label: 'تصویر هیرو', type: 'image' },
          { key: 'imageAlt', label: 'متن جایگزین تصویر (alt)', type: 'text' },
        ],
      },
      {
        path: 'software.header',
        label: 'تیتر هدر صفحه',
        kind: 'fields',
        fields: [
          { key: 'tag', label: 'برچسب بالای هدر', type: 'text' },
          { key: 'title', label: 'تیتر اصلی', type: 'text' },
        ],
      },
      {
        path: 'software.showcase',
        label: 'عنوان بخش نمایشی',
        kind: 'fields',
        fields: [
          { key: 'kicker', label: 'برچسب کوچک', type: 'text' },
          { key: 'title', label: 'تیتر', type: 'text' },
        ],
      },
      {
        path: 'software.showcase.steps',
        label: 'مراحل چهارگانهٔ سامانه',
        kind: 'list',
        itemTitleKey: 'title',
        itemSubtitleKey: 'num',
        addLabel: 'افزودن مرحله',
        fields: [
          { key: 'num', label: 'شماره مرحله', type: 'text', placeholder: '01' },
          { key: 'icon', label: 'آیکون', type: 'icon' },
          { key: 'title', label: 'عنوان', type: 'text' },
          { key: 'desc', label: 'توضیح', type: 'textarea' },
          { key: 'headLeft', label: 'برچسب لاتین پنل', type: 'text' },
          { key: 'headPill', label: 'برچسب کنار پنل', type: 'text' },
          { key: 'kpis', label: 'شاخص‌های پایین پنل (۳ مورد)', type: 'kpis' },
        ],
      },
      {
        path: 'software.showcase.reports',
        label: 'گزارش‌های تحلیلی',
        kind: 'list',
        itemTitleKey: 'title',
        itemSubtitleKey: 'badge',
        addLabel: 'افزودن گزارش',
        fields: [
          { key: 'title', label: 'عنوان گزارش', type: 'text' },
          { key: 'icon', label: 'آیکون', type: 'icon' },
          { key: 'badge', label: 'برچسب کوتاه (اختیاری)', type: 'text', placeholder: 'مثلاً: ویژهٔ ناوگان سازمانی' },
        ],
      },
    ],
  },
  {
    id: 'company',
    label: 'صفحه شرکت',
    icon: Building2,
    pagePath: '/company',
    description: 'تصویر هیرو، نقشه راه استقرار سازمانی و سوالات متداول',
    sections: [
      {
        path: 'company.hero',
        label: 'هدر و تصویر هیرو صفحه شرکت',
        description: 'اگر تصویر دلخواه آپلود کنید به‌جای لوگوی سه‌بعدی شیشه‌ای نمایش داده می‌شود.',
        kind: 'fields',
        fields: [
          { key: 'tag', label: 'برچسب بالای هدر', type: 'text' },
          { key: 'title', label: 'تیتر اصلی', type: 'text' },
          { key: 'description', label: 'توضیح زیر تیتر', type: 'textarea' },
          { key: 'image', label: 'تصویر هیرو جایگزین (اختیاری)', type: 'image' },
          { key: 'imageAlt', label: 'متن جایگزین تصویر (alt)', type: 'text' },
        ],
      },
      {
        path: 'company.process',
        label: 'عنوان نقشه راه استقرار',
        kind: 'fields',
        fields: [
          { key: 'kicker', label: 'برچسب کوچک', type: 'text' },
          { key: 'title', label: 'تیتر', type: 'text' },
          { key: 'description', label: 'توضیح', type: 'textarea' },
        ],
      },
      {
        path: 'company.process.steps',
        label: 'مراحل استقرار',
        kind: 'list',
        itemTitleKey: 'title',
        addLabel: 'افزودن مرحله',
        fields: [
          { key: 'icon', label: 'آیکون', type: 'icon' },
          { key: 'title', label: 'عنوان مرحله', type: 'text' },
          { key: 'body', label: 'توضیح', type: 'textarea' },
        ],
      },
      {
        path: 'company.faqs',
        label: 'سوالات متداول',
        kind: 'list',
        itemTitleKey: 'q',
        addLabel: 'افزودن پرسش',
        fields: [
          { key: 'q', label: 'پرسش', type: 'text' },
          { key: 'a', label: 'پاسخ', type: 'textarea' },
        ],
      },
      {
        path: 'clients',
        label: 'عنوان بخش مشتریان و سازمان‌های همکار',
        description: 'این بخش مشترک بین صفحهٔ شرکت و صفحهٔ اصلی است؛ با ذخیره کردن، در هر دو صفحه به‌روزرسانی می‌شود.',
        kind: 'fields',
        fields: [
          { key: 'kicker', label: 'برچسب بالای تیتر', type: 'text' },
          { key: 'title', label: 'تیتر بخش', type: 'text' },
        ],
      },
      {
        path: 'clients.items',
        label: 'لیست مشتریان و همراهان آتی‌فرزام',
        description: 'تغییرات این لیست همزمان در صفحهٔ شرکت (/company) و صفحهٔ اصلی (Landing) نمایش داده می‌شود.',
        kind: 'list',
        itemTitleKey: 'name',
        itemSubtitleKey: 'logoSrc',
        addLabel: 'افزودن مشتری / همکار',
        fields: [
          { key: 'name', label: 'نام سازمان / شرکت', type: 'text' },
          { key: 'logoSrc', label: 'لوگوی سازمان (SVG / PNG / WebP)', type: 'image' },
        ],
      },
    ],
  },
  {
    id: 'contact',
    label: 'صفحه تماس',
    icon: PhoneCall,
    pagePath: '/contact',
    description: 'تصویر هیرو، برچسب هدر، سنسورهای قابل انتخاب، مقیاس ناوگان و موارد جلسه دمو',
    sections: [
      {
        path: 'contact.hero',
        label: 'تصویر هیرو صفحه تماس',
        description: 'تصویر نمایش‌داده‌شده در بخش هیروی صفحه تماس.',
        kind: 'fields',
        fields: [
          { key: 'image', label: 'تصویر هیرو', type: 'image' },
          { key: 'imageAlt', label: 'متن جایگزین تصویر (alt)', type: 'text' },
        ],
      },
      {
        path: 'contact.header',
        label: 'برچسب هدر صفحه',
        kind: 'fields',
        fields: [{ key: 'tag', label: 'برچسب بالای هدر', type: 'text' }],
      },
      {
        path: 'contact.sensors',
        label: 'گزینه‌های سنسور و قابلیت',
        kind: 'strings',
        addLabel: 'افزودن گزینه',
      },
      {
        path: 'contact.fleetScales',
        label: 'گزینه‌های مقیاس ناوگان',
        kind: 'strings',
        addLabel: 'افزودن گزینه',
      },
      {
        path: 'contact.demoHighlights',
        label: 'موارد ارائه‌شده در جلسه دمو',
        kind: 'strings',
        addLabel: 'افزودن مورد',
      },
    ],
  },
  {
    id: 'settings',
    label: 'تنظیمات سایت',
    icon: Settings,
    adminOnly: true,
    description: 'نام برند، SEO، اطلاعات تماس، فوتر و برچسب‌های منو (فقط مدیر سیستم)',
    sections: [
      {
        path: 'global',
        label: 'هویت برند',
        kind: 'fields',
        fields: [
          { key: 'brandName', label: 'نام برند (فارسی)', type: 'text' },
          { key: 'brandNameEn', label: 'نام برند (انگلیسی)', type: 'text' },
          { key: 'brandFullName', label: 'نام کامل شرکت', type: 'text' },
        ],
      },
      {
        path: 'global.seo',
        label: 'SEO',
        kind: 'fields',
        fields: [
          { key: 'title', label: 'عنوان صفحه (title)', type: 'text' },
          { key: 'description', label: 'توضیحات متا (description)', type: 'textarea' },
        ],
      },
      {
        path: 'global.contact',
        label: 'اطلاعات تماس',
        kind: 'fields',
        fields: [
          { key: 'email', label: 'ایمیل پشتیبانی', type: 'text' },
          { key: 'phone', label: 'تلفن (اختیاری)', type: 'text' },
          { key: 'address', label: 'نشانی (اختیاری)', type: 'text' },
          { key: 'hours', label: 'ساعات پاسخ‌گویی (اختیاری)', type: 'text' },
          { key: 'supportChannelNote', label: 'توضیح کانال پشتیبانی', type: 'textarea' },
        ],
      },
      {
        path: 'global.footer',
        label: 'متن‌های فوتر',
        description: 'همهٔ متن‌های فوتر شامل عنوان کنار لوگو، نشانی دفتر مرکزی، خبرنامه، معرفی کوتاه و کپی‌رایت.',
        kind: 'fields',
        fields: [
          { key: 'brandTagline', label: 'متن کنار لوگو', type: 'text' },
          { key: 'address', label: 'نشانی دفتر مرکزی', type: 'text' },
          { key: 'phone1', label: 'شماره تماس اول (فوتر)', type: 'text', placeholder: '+98 915 109 1882' },
          { key: 'phone2', label: 'شماره تماس دوم (فوتر)', type: 'text', placeholder: '+98 915 005 0160' },
          { key: 'about', label: 'معرفی کوتاه (ردیف پایین)', type: 'text' },
          { key: 'copyright', label: 'متن کپی‌رایت (لاتین)', type: 'text' },
          { key: 'newsletterPlaceholder', label: 'متن راهنمای فیلد خبرنامه', type: 'text' },
          { key: 'newsletterSuccess', label: 'پیام موفقیت ثبت ایمیل', type: 'text' },
          { key: 'newsletterError', label: 'پیام خطای ایمیل نامعتبر', type: 'text' },
          { key: 'newsletterFailed', label: 'پیام خطای ارسال ایمیل', type: 'text' },
        ],
      },
      {
        path: 'global.navbar',
        label: 'سایز نوبار (دسکتاپ و موبایل)',
        description: 'مقیاس کلی نوبار کپسولی بالای صفحات و نوبار شناور را جداگانه برای دسکتاپ و موبایل تنظیم کنید.',
        kind: 'fields',
        fields: [
          {
            key: '__navbarScale',
            label: 'تنظیم سایز نوبار',
            type: 'navbar-scale',
          },
        ],
      },
      {
        path: 'global.nav',
        label: 'برچسب‌های منوی اصلی',
        kind: 'list',
        itemTitleKey: 'label',
        itemSubtitleKey: 'id',
        fields: [
          { key: 'id', label: 'شناسه صفحه (ثابت)', type: 'text', readOnly: true },
          { key: 'label', label: 'عنوان در منو', type: 'text' },
        ],
      },
    ],
  },
];

export const ADMIN_MODULES = [
  { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { id: 'media', label: 'کتابخانه رسانه', icon: ImageIcon },
  { id: 'messages', label: 'صندوق پیام‌ها', icon: Inbox },
  { id: 'users', label: 'کاربران', icon: Users, adminOnly: true },
  { id: 'activity', label: 'گزارش فعالیت‌ها', icon: Activity },
];
