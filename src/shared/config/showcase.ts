import type { Locale } from './locale';

export const showcase = {
  fa: {
    nav: ['شروع', 'کارنامه', 'پروژهٔ شما'],
    journal: 'مجله',
    eyebrow: 'برق کلیک / طراحی و اجرای برق هوشمند',
    title: ['پیش از اجرا،', 'مسیر روشن.'],
    intro:
      'از تأسیسات برق برج‌ها و مجتمع‌ها تا هوشمندسازی یک واحد؛ نیاز را دقیق تعریف می‌کنیم تا اجرا قابل اتکا باشد.',
    work: 'کار را ببینید',
    start: 'از پروژه‌تان بگویید',
    expertise: ['مهندسی و طراحی', 'نصب و اجرا', 'یکپارچه‌سازی هوشمند'],
    powerOn: 'اتصال دوبارهٔ سیستم',
    powerOff: 'قطع جریان سیستم',
    powerHint: 'یک لمس. یک جریان تازه.',
    live: 'سیستم یکپارچه، متصل است',
    pause: 'توقف حرکت',
    resume: 'ادامهٔ حرکت',
    workLabel: '۰۱ / کارهای ما',
    workTitle: 'جزئیات، تفاوت می‌سازند.',
    workIntro: 'از زیرساخت تا تجربهٔ فضا؛ تصویرهایی از کاری که برای ما مهم است.',
    previewNote: 'پیش‌نمایش مفهومی — تصاویر پروژه‌های واقعی به‌زودی اضافه می‌شوند.',
    previous: 'کار قبلی',
    next: 'کار بعدی',
    open: 'نگاه نزدیک‌تر',
    briefLabel: '۰۲ / پروژهٔ شما',
    briefTitle: 'شروع خوب، با یک سؤال.',
    briefIntro: 'چهار تصمیم کوتاه. یک مسیر روشن برای پروژهٔ شما.',
    assistant: 'دستیار برق کلیک',
    assistantIntro: 'دربارهٔ خدمات، روش کار یا پیش‌نویس قرارداد بپرسید.',
  },
  en: {
    nav: ['The idea', 'Selected work', 'Your project'],
    journal: 'Journal',
    eyebrow: 'BARGHCLICK / INTELLIGENT ELECTRICAL WORK',
    title: ['Before power.', 'Clarity.'],
    intro:
      'From towers and complex developments to one intelligent space. Define the scope. Coordinate the work. Deliver with precision.',
    work: 'Explore the work',
    start: 'Tell us what’s next',
    expertise: ['Engineering & design', 'Installation & delivery', 'Intelligent integration'],
    powerOn: 'Reconnect the system',
    powerOff: 'Isolate the system',
    powerHint: 'One touch. A new current.',
    live: 'ONE SYSTEM. CONNECTED.',
    pause: 'Pause motion',
    resume: 'Resume motion',
    workLabel: '01 / SELECTED WORK',
    workTitle: 'The difference is in the details.',
    workIntro:
      'From infrastructure to the experience of a space. A closer look at what matters to us.',
    previewNote: 'Concept previews — real project imagery will be added soon.',
    previous: 'Previous work',
    next: 'Next work',
    open: 'Take a closer look',
    briefLabel: '02 / YOUR NEXT PROJECT',
    briefTitle: 'Good work begins with a question.',
    briefIntro: 'Four considered decisions. A clear direction for your project.',
    assistant: 'BarghClick assistant',
    assistantIntro: 'Ask about our services, process, or a first contract draft.',
  },
} satisfies Record<Locale, unknown>;

export type GalleryItem = {
  id: string;
  titleFa: string;
  titleEn: string;
  categoryFa: string;
  categoryEn: string;
  src: string;
  kind: 'image' | 'video';
  poster: string;
  altFa: string;
  altEn: string;
  year: string;
  location: string;
  descriptionFa: string;
  descriptionEn: string;
  captions?: string;
  captionLanguage?: 'fa' | 'en';
  status: 'draft' | 'published';
  order: number;
  concept: boolean;
  revision: string;
};

export const conceptGallery: GalleryItem[] = [
  {
    id: 'concept-light',
    titleFa: 'روشنایی، بخشی از معماری',
    titleEn: 'Light, built into the architecture',
    categoryFa: 'روشنایی یکپارچه',
    categoryEn: 'ARCHITECTURAL LIGHTING',
    src: '/previews/lighting.webp',
    kind: 'image',
    poster: '',
    altFa: 'پیش‌نمایش مفهومی فضای داخلی با روشنایی خطی',
    altEn: 'Concept preview of an interior with integrated linear lighting',
    year: '',
    location: '',
    descriptionFa: 'پیش‌نمایش زبان بصری گالری؛ پروژهٔ اجراشده نیست.',
    descriptionEn: 'A visual preview of the gallery, not a completed project.',
    status: 'published',
    order: 0,
    concept: true,
    revision: 'concept',
  },
  {
    id: 'concept-control',
    titleFa: 'کنترل، به سادگی یک لمس',
    titleEn: 'Intelligence at your fingertips',
    categoryFa: 'کنترل هوشمند',
    categoryEn: 'INTELLIGENT CONTROL',
    src: '/previews/control.webp',
    kind: 'image',
    poster: '',
    altFa: 'پیش‌نمایش مفهومی یک پنل کنترل هوشمند',
    altEn: 'Concept preview of a minimalist smart control panel',
    year: '',
    location: '',
    descriptionFa: 'تصویر مفهومی؛ با رسانهٔ واقعی شما جایگزین می‌شود.',
    descriptionEn: 'Concept imagery, ready to be replaced with your actual work.',
    status: 'published',
    order: 1,
    concept: true,
    revision: 'concept',
  },
  {
    id: 'concept-detail',
    titleFa: 'دقت، در همهٔ جزئیات',
    titleEn: 'Precision in every detail',
    categoryFa: 'کیفیت اجرا',
    categoryEn: 'INSTALLATION CRAFT',
    src: '/previews/detail.webp',
    kind: 'image',
    poster: '',
    altFa: 'پیش‌نمایش مفهومی ابزار و جزئیات کار برق',
    altEn: 'Concept preview of electrical installation tools and materials',
    year: '',
    location: '',
    descriptionFa: 'نمای مفهومی کیفیت و ظرافت اجرا.',
    descriptionEn: 'A concept study of craft and installation materials.',
    status: 'published',
    order: 2,
    concept: true,
    revision: 'concept',
  },
];
