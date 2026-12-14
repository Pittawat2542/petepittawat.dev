import { diagram, label, icon, arrow, hub } from './diagram.ts';

export default diagram(
  ['How research and AI accelerate each other', 'วงจรที่ AI และงานวิจัยเร่งกันและกัน'],
  [
    'AI helps researchers read and code, run more experiments and gather data for the next generation of AI.',
    'AI ช่วยอ่านและเขียนโค้ด ทำให้ทดลองได้มากขึ้นและเก็บข้อมูลเพื่อพัฒนา AI รุ่นถัดไป',
  ],
  t => {
    const steps = [
      [
        221,
        163,
        'book',
        t('Research assistance', 'ผู้ช่วยวิจัย'),
        t('Read, write and code', 'อ่าน เขียน และเขียนโค้ด'),
      ],
      [
        679,
        163,
        'lab',
        t('Faster experiments', 'ทดลองได้เร็วขึ้น'),
        t('Test more ideas', 'ทดสอบแนวคิดได้มากขึ้น'),
      ],
      [
        679,
        457,
        'data',
        t('New evidence', 'หลักฐานใหม่'),
        t('Gather data and refine methods', 'เก็บข้อมูลและปรับวิธีวิจัย'),
      ],
      [
        221,
        457,
        'model',
        t('Better models', 'โมเดลที่ดีขึ้น'),
        t('Train the next generation', 'ฝึก AI รุ่นถัดไป'),
      ],
    ] as const;
    return (
      arrow('M310 166Q450 86 590 166') +
      arrow('M770 289Q829 346 770 410') +
      arrow('M590 466Q450 551 310 466') +
      arrow('M130 410Q71 346 130 289') +
      hub(450, 320) +
      steps
        .map(
          ([x, y, key, name, detail]) =>
            icon(x, y, key, 1.1) + label(x, y + 75, name) + label(x, y + 110, detail, 'detail')
        )
        .join('')
    );
  }
);
