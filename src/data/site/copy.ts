const researchAffiliations = [
  {
    label: 'Nanyang Technological University AI Language Group',
    href: 'https://ntu-nail.github.io/people/',
  },
  {
    label: 'Autonomous Agents Research Group',
    href: 'https://agents-lab.org/people/',
  },
] as const;

export type SiteLocale = 'en' | 'th';

export type SiteNavLinkKey = 'home' | 'blog' | 'projects' | 'publications' | 'talks' | 'about';
export type ResearchThemeIcon = 'activity' | 'layers' | 'shield-check' | 'globe';

export interface SiteNavLink {
  readonly key: SiteNavLinkKey;
  readonly href: string;
  readonly label: string;
}

export interface ResearchTheme {
  readonly title: string;
  readonly description: string;
  readonly icon: ResearchThemeIcon;
}

export interface SiteCopy {
  readonly meta: {
    readonly siteTitle: string;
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
  readonly home: {
    readonly interests: string;
    readonly work: string;
    readonly writing: string;
    readonly activity: string;
    readonly contact: string;
  };
  readonly about: {
    readonly intro: {
      readonly title: string;
      readonly subtitle: string;
      readonly role: string;
      readonly location: string;
      readonly summary: string;
      readonly affiliationsLabel: string;
      readonly affiliations: readonly { readonly label: string; readonly href: string }[];
    };
    readonly proofPoints: {
      readonly title: string;
      readonly items: readonly {
        readonly value: string;
        readonly hint: string;
      }[];
    };
    readonly focusAreas: {
      readonly title: string;
      readonly description: string;
      readonly items: readonly ResearchTheme[];
    };
    readonly currentWork: {
      readonly title: string;
      readonly description: string;
      readonly items: readonly string[];
      readonly collaborationTitle: string;
      readonly collaborationPoints: readonly string[];
      readonly communicationTitle: string;
      readonly communicationPoints: readonly string[];
    };
    readonly milestones: {
      readonly title: string;
      readonly description: string;
      readonly educationTitle: string;
      readonly extendedTimelineLabel: string;
      readonly educationEntries: readonly {
        readonly title: string;
        readonly period: string;
        readonly summary: string;
      }[];
    };
    readonly background: {
      readonly title: string;
      readonly description: string;
      readonly paragraphs: readonly string[];
    };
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
      readonly heroTitle: string;
      readonly heroSubtitle: string;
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
      readonly heroSubtitle: string;
      readonly metaDescription: string;
      readonly searchDescription: string;
    };
    readonly publications: {
      readonly path: string;
      readonly title: string;
      readonly heroSubtitle: string;
      readonly metaDescription: string;
      readonly searchDescription: string;
      readonly academicServicesTitle: string;
      readonly academicServicesDescription: string;
    };
    readonly talks: {
      readonly path: string;
      readonly title: string;
      readonly heroSubtitle: string;
      readonly metaDescription: string;
      readonly searchDescription: string;
    };
  };
}

const researchThemes: readonly ResearchTheme[] = [
  {
    title: 'Behavior shaping',
    description:
      'Studying how model behavior changes under context engineering, prompting, supervised fine-tuning, and reinforcement fine-tuning.',
    icon: 'activity',
  },
  {
    title: 'Reasoning models',
    description:
      'Building and analyzing open reasoning models, including Thai and medical settings where reliability matters.',
    icon: 'layers',
  },
  {
    title: 'Evaluation and reliability',
    description:
      'Designing evaluations for structured outputs, failure analysis, robustness, and practical deployment risk.',
    icon: 'shield-check',
  },
  {
    title: 'Applied systems',
    description:
      'Turning research into usable tools, experiments, and prototypes for real teams and domain experts.',
    icon: 'globe',
  },
] as const;

const researchThemesTh: readonly ResearchTheme[] = [
  {
    title: 'การกำหนดพฤติกรรมโมเดล',
    description:
      'ศึกษาว่าพฤติกรรมของโมเดลเปลี่ยนไปอย่างไรภายใต้ context engineering การพรอมป์ต supervised fine-tuning และ reinforcement fine-tuning',
    icon: 'activity',
  },
  {
    title: 'โมเดลให้เหตุผล',
    description:
      'สร้างและวิเคราะห์โมเดลให้เหตุผลแบบเปิด ทั้งในบริบทภาษาไทยและงานทางการแพทย์ที่ความน่าเชื่อถือมีความสำคัญสูง',
    icon: 'layers',
  },
  {
    title: 'การประเมินผลและความน่าเชื่อถือ',
    description:
      'ออกแบบการประเมินผลสำหรับ structured output การวิเคราะห์ความล้มเหลว ความทนทาน และความเสี่ยงในการนำไปใช้งานจริง',
    icon: 'shield-check',
  },
  {
    title: 'ระบบประยุกต์',
    description:
      'เปลี่ยนงานวิจัยให้กลายเป็นเครื่องมือ การทดลอง และต้นแบบที่ทีมงานและผู้เชี่ยวชาญโดเมนสามารถนำไปใช้ต่อได้',
    icon: 'globe',
  },
] as const;

const siteCopyEn: SiteCopy = {
  meta: {
    siteTitle: 'PETEPITTAWAT.DEV',
    description:
      'Researcher-builder working on language models, reasoning, evaluation, and AI systems. Writing, projects, publications, and talks by Pittawat Taveekitworachai.',
  },
  nav: {
    links: [
      { key: 'home', href: '/', label: 'Home' },
      { key: 'blog', href: '/blog', label: 'Blog' },
      { key: 'projects', href: '/projects', label: 'Projects' },
      { key: 'publications', href: '/publications', label: 'Publications' },
      { key: 'talks', href: '/talks', label: 'Talks' },
      { key: 'about', href: '/about', label: 'About' },
    ],
  },
  footer: {
    webringLabel: 'Thai Webring',
    siteSummaryLabel: 'Site summary',
    homeLabel: 'Home',
    backToTopLabel: 'Back to top',
  },
  home: {
    interests: 'Research interests',
    work: 'Selected work',
    writing: 'Latest writing',
    activity: 'Recent activity',
    contact: 'Get in touch',
  },
  about: {
    intro: {
      title: 'About Pete',
      subtitle: 'I study how language models reason and where that reasoning breaks down.',
      role: 'PhD student at NTU',
      location: 'Singapore',
      summary:
        'I collaborate with AI Singapore and build tools to test how models behave outside the lab. One question I work on is how reliably they answer medical questions.',
      affiliationsLabel: 'Affiliated with',
      affiliations: researchAffiliations,
    },
    proofPoints: {
      title: 'At a glance',
      items: [
        {
          value: 'Model behavior',
          hint: 'I test how training and prompts change the answers a model gives.',
        },
        {
          value: 'Evaluation tools',
          hint: 'I build prototypes and datasets that other teams can use to repeat experiments.',
        },
        {
          value: 'Talks and writing',
          hint: 'I share what worked, what failed, and how to reproduce the results.',
        },
      ],
    },
    focusAreas: {
      title: 'What drives my work',
      description: 'The main themes connecting the papers, models, tools, and talks.',
      items: researchThemes,
    },
    currentWork: {
      title: 'What I am working on now',
      description:
        'The current work mixes language-model research with the engineering and communication needed to make that work useful to other people.',
      items: [
        'Studying post-training and reasoning behavior in open language models.',
        'Investigating inference-time strategies, context engineering, and agentic workflows.',
        'Working on medical reasoning and robustness in collaboration with domain partners.',
        'Turning current research into talks, notes, and tooling that other teams can reuse.',
      ],
      collaborationTitle: 'How I tend to collaborate',
      collaborationPoints: [
        'I work with academic, clinical, and industry partners on reasoning, prompting, and domain-specific applications.',
        'I like projects that connect research questions to deployable prototypes, datasets, and evaluation workflows.',
        'My default mode is moving between ideas, experiments, implementation, and communication instead of treating them as separate jobs.',
      ],
      communicationTitle: 'How I communicate the work',
      communicationPoints: [
        'I treat public explanation as part of the work, not as an afterthought once the work is done.',
        'I regularly turn experiments into talks, blog posts, internal research sessions, and reusable notes.',
        'I like writing while I learn because it tests whether an idea is clear enough to teach and robust enough to reuse.',
      ],
    },
    milestones: {
      title: 'Selected milestones',
      description:
        'A short view of the education, work, and research moments that shaped how I approach language models and systems-building.',
      educationTitle: 'Education',
      extendedTimelineLabel: 'Read the extended timeline',
      educationEntries: [
        {
          title: 'M.Eng., Intelligent Computer Entertainment Lab, Ritsumeikan University',
          period: '2022 — 2024',
          summary:
            'Valedictorian (4.93/5.00). Thesis: Null-Shot Prompting: Rethinking Prompting Large Language Models With Hallucination.',
        },
        {
          title: 'B.Sc. Computer Science, KMUTT',
          period: '2018 — 2022',
          summary:
            'First-class honours (3.99/4.00). Senior project: COEUS, automatic English mind map generation from text.',
        },
      ],
    },
    background: {
      title: 'Background',
      description: 'The longer arc behind the current research and engineering work.',
      paragraphs: [
        'I am interested in how model behavior changes under human preferences, task constraints, domain requirements, and cultural context.',
        'My recent work concentrates on prompting, context engineering, reasoning, and post-training, especially when these techniques need to hold up outside controlled demos.',
        'Before focusing full-time on research, I spent years building software across mobile, web, data, and developer tooling. That background still shapes how I evaluate ideas: I care about whether they can be implemented, tested, and explained clearly.',
      ],
    },
  },
  listingPages: {
    home: {
      path: '/',
      title: 'Home',
      searchDescription: 'Homepage overview, recent writing, and current research directions.',
    },
    about: {
      path: '/about',
      title: 'About',
      heroTitle: 'About Pete',
      heroSubtitle:
        'I work across language models, evaluation, systems-building, and technical communication.',
      metaDescription:
        'Background, research themes, education, and collaborations of Pittawat Taveekitworachai.',
      searchDescription:
        'Background, research themes, milestones, collaborations, and longer biographical context.',
    },
    blog: {
      path: '/blog',
      title: 'Blog',
      searchDescription: 'Articles, essays, and technical notes.',
    },
    projects: {
      path: '/projects',
      title: 'Projects',
      heroSubtitle:
        'Selected research systems, evaluation tooling, and prototypes across reasoning, healthcare, language technology, and developer workflows.',
      metaDescription:
        'Selected projects by Pittawat Taveekitworachai across language models, reasoning, evaluation, and applied systems.',
      searchDescription: 'Selected research systems, tooling, and prototypes.',
    },
    publications: {
      path: '/publications',
      title: 'Publications',
      heroSubtitle:
        'Papers on prompting, reasoning, evaluation, generative systems, and applied AI across research and domain collaborations.',
      metaDescription:
        'Publications by Pittawat Taveekitworachai on language models, prompting, reasoning, evaluation, and applied AI.',
      searchDescription: 'Research papers, proceedings, and other academic work.',
      academicServicesTitle: 'Academic service',
      academicServicesDescription: 'Reviewer and service roles across conferences and journals.',
    },
    talks: {
      path: '/talks',
      title: 'Talks',
      heroSubtitle:
        'Conference talks, invited lectures, and workshops on language models, reasoning, prompting, and AI engineering.',
      metaDescription:
        'Talks and workshops by Pittawat Taveekitworachai on language models, reasoning, and AI engineering.',
      searchDescription: 'Presentations, lectures, workshops, and invited sessions.',
    },
  },
};

const siteCopyTh: SiteCopy = {
  meta: {
    siteTitle: 'PETEPITTAWAT.DEV',
    description:
      'นักวิจัยและนักพัฒนาที่ทำงานด้านโมเดลภาษา การให้เหตุผล การประเมินผล และระบบ AI รวมงานเขียน โปรเจกต์ ผลงานตีพิมพ์ และงานบรรยายของ Pittawat Taveekitworachai',
  },
  nav: {
    links: [
      { key: 'home', href: '/', label: 'หน้าแรก' },
      { key: 'blog', href: '/blog', label: 'บล็อก' },
      { key: 'projects', href: '/projects', label: 'โปรเจกต์' },
      { key: 'publications', href: '/publications', label: 'ผลงานตีพิมพ์' },
      { key: 'talks', href: '/talks', label: 'งานบรรยาย' },
      { key: 'about', href: '/about', label: 'เกี่ยวกับ' },
    ],
  },
  footer: {
    webringLabel: 'วงแหวนเว็บไทย',
    siteSummaryLabel: 'สรุปข้อมูลเว็บไซต์',
    homeLabel: 'หน้าแรก',
    backToTopLabel: 'กลับขึ้นด้านบน',
  },
  home: {
    interests: 'ความสนใจด้านการวิจัย',
    work: 'ผลงานคัดสรร',
    writing: 'บทความล่าสุด',
    activity: 'กิจกรรมล่าสุด',
    contact: 'ติดต่อผม',
  },
  about: {
    intro: {
      title: 'เกี่ยวกับพีท',
      subtitle: 'ผมศึกษาว่าโมเดลภาษาให้เหตุผลอย่างไร และมักพลาดตรงไหน',
      role: 'นักศึกษาปริญญาเอกที่ NTU',
      location: 'สิงคโปร์',
      summary:
        'ผมทำวิจัยร่วมกับ AI Singapore และสร้างเครื่องมือทดสอบพฤติกรรมของโมเดลเมื่อใช้งานจริง หนึ่งในคำถามที่ผมศึกษาคือโมเดลตอบคำถามทางการแพทย์ได้อย่างน่าเชื่อถือแค่ไหน',
      affiliationsLabel: 'สังกัด',
      affiliations: researchAffiliations,
    },
    proofPoints: {
      title: 'ภาพรวมแบบสั้น',
      items: [
        {
          value: 'พฤติกรรมของโมเดล',
          hint: 'ผมทดสอบว่าการฝึกโมเดลและการเขียนพรอมต์ส่งผลต่อคำตอบอย่างไร',
        },
        {
          value: 'เครื่องมือประเมินผล',
          hint: 'ผมสร้างต้นแบบและชุดข้อมูลที่ทีมอื่นนำไปทดลองซ้ำได้',
        },
        {
          value: 'งานบรรยายและบทความ',
          hint: 'ผมเล่าทั้งสิ่งที่ได้ผล สิ่งที่พลาด และวิธีทดลองซ้ำ',
        },
      ],
    },
    focusAreas: {
      title: 'อะไรคือแรงขับของงานผม',
      description: 'ธีมหลักที่เชื่อมงานตีพิมพ์ โมเดล เครื่องมือ และงานบรรยายเข้าด้วยกัน',
      items: researchThemesTh,
    },
    currentWork: {
      title: 'ตอนนี้กำลังทำอะไรอยู่',
      description:
        'งานปัจจุบันของผมผสมทั้งการวิจัยด้าน language model เข้ากับงานวิศวกรรมและการสื่อสารที่ทำให้งานเหล่านั้นมีคุณค่าต่อคนอื่นจริง',
      items: [
        'ศึกษาพฤติกรรมหลัง post-training และการให้เหตุผลในโมเดลภาษาแบบเปิด',
        'สำรวจกลยุทธ์ช่วง inference, context engineering และ agentic workflow',
        'ทำงานด้าน medical reasoning และความทนทานของโมเดลร่วมกับพาร์ตเนอร์ในโดเมน',
        'เปลี่ยนงานวิจัยปัจจุบันให้กลายเป็นงานบรรยาย บันทึก และเครื่องมือที่ทีมอื่นนำไปใช้ต่อได้',
      ],
      collaborationTitle: 'รูปแบบการทำงานร่วมกับผู้อื่น',
      collaborationPoints: [
        'ผมทำงานร่วมกับพาร์ตเนอร์จากภาควิชาการ คลินิก และอุตสาหกรรมในประเด็นด้าน reasoning, prompting และงานประยุกต์เฉพาะโดเมน',
        'ผมชอบโปรเจกต์ที่เชื่อมคำถามวิจัยเข้ากับต้นแบบ ชุดข้อมูล และ workflow การประเมินผลที่ใช้งานต่อได้จริง',
        'วิธีทำงานตามธรรมชาติของผมคือขยับไปมาระหว่างไอเดีย การทดลอง การลงมือทำ และการสื่อสาร มากกว่ามองสิ่งเหล่านี้เป็นงานแยกส่วน',
      ],
      communicationTitle: 'วิธีที่ผมสื่อสารงาน',
      communicationPoints: [
        'สำหรับผม การอธิบายงานสู่สาธารณะเป็นส่วนหนึ่งของงาน ไม่ใช่สิ่งที่ค่อยทำทีหลังเมื่อทุกอย่างเสร็จแล้ว',
        'ผมมักแปลงผลการทดลองให้กลายเป็นงานบรรยาย บล็อกโพสต์ เซสชันวิจัยภายใน และบันทึกที่ผู้อื่นนำไปใช้ต่อได้',
        'ผมชอบเขียนไปพร้อมกับการเรียนรู้ เพราะมันช่วยทดสอบว่าไอเดียนั้นชัดพอจะสอนได้หรือยัง และแข็งแรงพอจะนำไปใช้ต่อได้หรือไม่',
      ],
    },
    milestones: {
      title: 'หมุดหมายสำคัญ',
      description:
        'มุมมองแบบย่อของช่วงการศึกษา งาน และจุดเปลี่ยนที่หล่อหลอมวิธีคิดของผมต่อภาษาโมเดลและการสร้างระบบ',
      educationTitle: 'การศึกษา',
      extendedTimelineLabel: 'ดูไทม์ไลน์แบบเต็ม',
      educationEntries: [
        {
          title: 'M.Eng., Intelligent Computer Entertainment Lab, Ritsumeikan University',
          period: '2022 — 2024',
          summary:
            'จบอันดับหนึ่งของรุ่น (4.93/5.00) วิทยานิพนธ์: Null-Shot Prompting: Rethinking Prompting Large Language Models With Hallucination',
        },
        {
          title: 'B.Sc. Computer Science, KMUTT',
          period: '2018 — 2022',
          summary:
            'จบเกียรตินิยมอันดับหนึ่ง (3.99/4.00) โปรเจกต์จบ: COEUS ระบบสร้าง mind map ภาษาอังกฤษจากข้อความโดยอัตโนมัติ',
        },
      ],
    },
    background: {
      title: 'ภูมิหลัง',
      description: 'ภาพรวมระยะยาวที่อยู่เบื้องหลังงานวิจัยและงานวิศวกรรมที่ผมทำในปัจจุบัน',
      paragraphs: [
        'ผมสนใจว่าพฤติกรรมของโมเดลเปลี่ยนไปอย่างไรภายใต้ความต้องการของมนุษย์ ข้อจำกัดของงาน ข้อกำหนดเฉพาะโดเมน และบริบททางวัฒนธรรม',
        'งานช่วงหลังของผมเน้นไปที่ prompting, context engineering, reasoning และ post-training โดยเฉพาะเมื่อเทคนิคเหล่านี้ต้องใช้งานได้จริงนอกเหนือจากเดโมที่ควบคุมสภาพแวดล้อมไว้',
        'ก่อนจะมาทำงานวิจัยเต็มตัว ผมใช้เวลาหลายปีสร้างซอฟต์แวร์ทั้งฝั่ง mobile, web, data และ developer tooling พื้นฐานเหล่านี้ยังมีอิทธิพลต่อวิธีคิดของผมเสมอ เพราะผมสนใจว่างานหนึ่ง ๆ จะถูกนำไปสร้าง ทดสอบ และอธิบายต่อได้ดีแค่ไหน',
      ],
    },
  },
  listingPages: {
    home: {
      path: '/',
      title: 'หน้าแรก',
      searchDescription: 'ภาพรวมหน้าแรก งานเขียนล่าสุด และทิศทางการวิจัยในปัจจุบัน',
    },
    about: {
      path: '/about',
      title: 'เกี่ยวกับ',
      heroTitle: 'เกี่ยวกับพีท',
      heroSubtitle: 'ผมทำงานคร่อมระหว่างโมเดลภาษา การประเมินผล การสร้างระบบ และการสื่อสารเชิงเทคนิค',
      metaDescription: 'ภูมิหลัง ธีมวิจัย การศึกษา และความร่วมมือของ Pittawat Taveekitworachai',
      searchDescription: 'ภูมิหลัง ธีมวิจัย หมุดหมายสำคัญ ความร่วมมือ และบริบทเชิงชีวประวัติที่ละเอียดขึ้น',
    },
    blog: {
      path: '/blog',
      title: 'บล็อก',
      searchDescription: 'บทความ ข้อเขียน และบันทึกเชิงเทคนิค',
    },
    projects: {
      path: '/projects',
      title: 'โปรเจกต์',
      heroSubtitle:
        'คัดเลือกโปรเจกต์ด้านระบบวิจัย เครื่องมือประเมินผล และต้นแบบที่ครอบคลุม reasoning เฮลท์แคร์ language technology และ workflow สำหรับนักพัฒนา',
      metaDescription:
        'คัดเลือกโปรเจกต์ของ Pittawat Taveekitworachai ด้านโมเดลภาษา reasoning การประเมินผล และระบบ AI ประยุกต์',
      searchDescription: 'โปรเจกต์ระบบวิจัย เครื่องมือ และต้นแบบที่คัดเลือกมา',
    },
    publications: {
      path: '/publications',
      title: 'ผลงานตีพิมพ์',
      heroSubtitle:
        'งานตีพิมพ์ด้าน prompting reasoning evaluation ระบบเชิงกำเนิด และ AI ประยุกต์ที่เกิดจากทั้งงานวิจัยและความร่วมมือเฉพาะโดเมน',
      metaDescription:
        'ผลงานตีพิมพ์ของ Pittawat Taveekitworachai ด้านโมเดลภาษา prompting reasoning evaluation และ AI ประยุกต์',
      searchDescription: 'งานวิจัย บทความประชุมวิชาการ และผลงานทางวิชาการอื่น ๆ',
      academicServicesTitle: 'งานรับใช้วิชาการ',
      academicServicesDescription: 'บทบาทผู้รีวิวและงานรับใช้วิชาชีพในงานประชุมและวารสาร',
    },
    talks: {
      path: '/talks',
      title: 'งานบรรยาย',
      heroSubtitle:
        'งานบรรยายในงานประชุม บรรยายรับเชิญ และเวิร์กช็อปด้านโมเดลภาษา reasoning prompting และ AI engineering',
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
