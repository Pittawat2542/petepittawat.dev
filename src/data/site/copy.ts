import { SITE_CONFIG } from '../../lib/constants.ts';
import type { Locale } from '../../lib/locale.ts';

export type SiteLocale = Locale;

export type SiteNavLinkKey = 'home' | 'blog' | 'projects' | 'publications' | 'talks' | 'about';

export interface SiteNavLink {
  readonly key: SiteNavLinkKey;
  readonly href: string;
  readonly label: string;
}

export interface SiteCopy {
  readonly meta: {
    readonly description: string;
  };
  readonly nav: {
    readonly links: readonly SiteNavLink[];
  };
  readonly footer: {
    readonly webringLabel: string;
    readonly siteSummaryLabel: string;
    readonly homeLabel: string;
    readonly backToTopLabel: string;
  };
  readonly article: {
    readonly allPosts: string;
    readonly onlyInEnglish: string;
    readonly onlyInThai: string;
  };
  readonly home: {
    readonly interests: string;
    readonly work: string;
    readonly writing: string;
    readonly activity: string;
    readonly contact: string;
  };
  readonly listingPages: {
    readonly home: {
      readonly path: string;
      readonly title: string;
      readonly searchDescription: string;
    };
    readonly about: {
      readonly path: string;
      readonly title: string;
      readonly metaDescription: string;
      readonly searchDescription: string;
    };
    readonly blog: {
      readonly path: string;
      readonly title: string;
      readonly searchDescription: string;
    };
    readonly projects: {
      readonly path: string;
      readonly title: string;
      readonly metaDescription: string;
      readonly searchDescription: string;
    };
    readonly publications: {
      readonly path: string;
      readonly title: string;
      readonly metaDescription: string;
      readonly searchDescription: string;
      readonly academicServicesTitle: string;
    };
    readonly talks: {
      readonly path: string;
      readonly title: string;
      readonly metaDescription: string;
      readonly searchDescription: string;
    };
  };
}

const siteCopyEn: SiteCopy = {
  meta: {
    description: SITE_CONFIG.description,
  },
  nav: {
    links: [
      { key: 'home', href: '/', label: 'Home' },
      { key: 'blog', href: '/blog/', label: 'Blog' },
      { key: 'projects', href: '/projects/', label: 'Projects' },
      { key: 'publications', href: '/publications/', label: 'Publications' },
      { key: 'talks', href: '/talks/', label: 'Talks' },
      { key: 'about', href: '/about/', label: 'About' },
    ],
  },
  footer: {
    webringLabel: 'Thai Webring',
    siteSummaryLabel: 'Site summary',
    homeLabel: 'Home',
    backToTopLabel: 'Back to top',
  },
  article: {
    allPosts: 'All posts',
    onlyInEnglish: 'This post is currently only available in English.',
    onlyInThai: 'This post is currently only available in Thai.',
  },
  home: {
    interests: 'Research interests',
    work: 'Selected work',
    writing: 'Latest writing',
    activity: 'Recent activity',
    contact: 'Get in touch',
  },
  listingPages: {
    home: {
      path: '/',
      title: 'Home',
      searchDescription: 'Homepage overview, recent writing, and current research directions.',
    },
    about: {
      path: '/about/',
      title: 'About',
      metaDescription:
        'Background, research themes, education, and collaborations of Pittawat Taveekitworachai.',
      searchDescription:
        'Background, research themes, milestones, collaborations, and longer biographical context.',
    },
    blog: {
      path: '/blog/',
      title: 'Blog',
      searchDescription: 'Articles, essays, and technical notes.',
    },
    projects: {
      path: '/projects/',
      title: 'Projects',
      metaDescription:
        'Selected projects by Pittawat Taveekitworachai across language models, reasoning, evaluation, and applied systems.',
      searchDescription: 'Selected research systems, tooling, and prototypes.',
    },
    publications: {
      path: '/publications/',
      title: 'Publications',
      metaDescription:
        'Publications by Pittawat Taveekitworachai on language models, prompting, reasoning, evaluation, and applied AI.',
      searchDescription: 'Research papers, proceedings, and other academic work.',
      academicServicesTitle: 'Academic service',
    },
    talks: {
      path: '/talks/',
      title: 'Talks',
      metaDescription:
        'Talks and workshops by Pittawat Taveekitworachai on language models, reasoning, and AI engineering.',
      searchDescription: 'Presentations, lectures, workshops, and invited sessions.',
    },
  },
};

const siteCopyTh: SiteCopy = {
  meta: {
    description:
      'นักวิจัยและนักพัฒนาที่ทำงานด้านโมเดลภาษา การให้เหตุผล การประเมินผล และระบบ AI รวมงานเขียน โปรเจกต์ ผลงานตีพิมพ์ และงานบรรยายของ Pittawat Taveekitworachai',
  },
  nav: {
    links: [
      { key: 'home', href: '/', label: 'หน้าแรก' },
      { key: 'blog', href: '/blog/', label: 'บล็อก' },
      { key: 'projects', href: '/projects/', label: 'โปรเจกต์' },
      { key: 'publications', href: '/publications/', label: 'ผลงานตีพิมพ์' },
      { key: 'talks', href: '/talks/', label: 'งานบรรยาย' },
      { key: 'about', href: '/about/', label: 'เกี่ยวกับ' },
    ],
  },
  footer: {
    webringLabel: 'วงแหวนเว็บไทย',
    siteSummaryLabel: 'สรุปข้อมูลเว็บไซต์',
    homeLabel: 'หน้าแรก',
    backToTopLabel: 'กลับขึ้นด้านบน',
  },
  article: {
    allPosts: 'บทความทั้งหมด',
    onlyInEnglish: 'บทความนี้มีเฉพาะภาษาอังกฤษในขณะนี้',
    onlyInThai: 'บทความนี้มีเฉพาะภาษาไทยในขณะนี้',
  },
  home: {
    interests: 'ความสนใจด้านการวิจัย',
    work: 'ผลงานคัดสรร',
    writing: 'บทความล่าสุด',
    activity: 'กิจกรรมล่าสุด',
    contact: 'ติดต่อผม',
  },
  listingPages: {
    home: {
      path: '/',
      title: 'หน้าแรก',
      searchDescription: 'ภาพรวมหน้าแรก งานเขียนล่าสุด และทิศทางการวิจัยในปัจจุบัน',
    },
    about: {
      path: '/about/',
      title: 'เกี่ยวกับ',
      metaDescription: 'ภูมิหลัง ธีมวิจัย การศึกษา และความร่วมมือของ Pittawat Taveekitworachai',
      searchDescription: 'ภูมิหลัง ธีมวิจัย หมุดหมายสำคัญ ความร่วมมือ และบริบทเชิงชีวประวัติที่ละเอียดขึ้น',
    },
    blog: {
      path: '/blog/',
      title: 'บล็อก',
      searchDescription: 'บทความ ข้อเขียน และบันทึกเชิงเทคนิค',
    },
    projects: {
      path: '/projects/',
      title: 'โปรเจกต์',
      metaDescription:
        'คัดเลือกโปรเจกต์ของ Pittawat Taveekitworachai ด้านโมเดลภาษา reasoning การประเมินผล และระบบ AI ประยุกต์',
      searchDescription: 'โปรเจกต์ระบบวิจัย เครื่องมือ และต้นแบบที่คัดเลือกมา',
    },
    publications: {
      path: '/publications/',
      title: 'ผลงานตีพิมพ์',
      metaDescription:
        'ผลงานตีพิมพ์ของ Pittawat Taveekitworachai ด้านโมเดลภาษา prompting reasoning evaluation และ AI ประยุกต์',
      searchDescription: 'งานวิจัย บทความประชุมวิชาการ และผลงานทางวิชาการอื่น ๆ',
      academicServicesTitle: 'งานรับใช้วิชาการ',
    },
    talks: {
      path: '/talks/',
      title: 'งานบรรยาย',
      metaDescription:
        'งานบรรยายและเวิร์กช็อปของ Pittawat Taveekitworachai ด้านโมเดลภาษา reasoning และ AI engineering',
      searchDescription: 'การบรรยาย เวิร์กช็อป และเซสชันรับเชิญต่าง ๆ',
    },
  },
};

const siteCopyByLocale: Partial<Record<SiteLocale, SiteCopy>> = {
  en: siteCopyEn,
  th: siteCopyTh,
};

export function getSiteCopy(locale: SiteLocale): SiteCopy {
  return siteCopyByLocale[locale] ?? siteCopyEn;
}

export { siteCopyEn };
