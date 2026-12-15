import assert from 'node:assert/strict';
import test from 'node:test';

import { parseAcademicServices, type ServiceEntry } from './academic-service.ts';
import { servicePatch } from './service-patch.ts';

test('servicePatch renders reviewer cloth badge and area chair foil badge cleanly', () => {
  const reviewer: ServiceEntry = {
    badge: 'ACL ARR',
    journal: false,
    eventMonth: 0,
    venue: 'ACL ARR',
    roles: ['Reviewer'],
    role: 'Reviewer',
    url: 'https://aclrollingreview.org/',
    cycles: ['May', 'October'],
  };
  const reviewerHtml = servicePatch(reviewer, 2026, 0, 0, 2026);
  assert.match(reviewerHtml, /class="patch "/);
  assert.match(reviewerHtml, /REVIEWER/);
  assert.match(reviewerHtml, /ACL ARR/);
  assert.match(reviewerHtml, /MAY · 2026/);

  const chair: ServiceEntry = {
    badge: 'WiNLP',
    journal: true,
    eventMonth: 11,
    venue: 'EMNLP Workshop WiNLP',
    roles: ['Reviewer', 'Area chair'],
    role: 'Reviewer · Area chair',
    url: undefined,
    cycles: [],
  };
  const chairHtml = servicePatch(chair, 2025, 1, 0, 2026);
  assert.match(chairHtml, /class="patch foil"/);
  assert.match(chairHtml, /AREA CHAIR/);
  assert.match(chairHtml, /class="edge oct"/);
  assert.match(chairHtml, /calc\(h \+ 21\)/);
});

test('servicePatch preserves unknown badge label safely via XML escaping and computes dynamic year shift', () => {
  const unknown: ServiceEntry = {
    badge: 'ICLR & <Workshop>',
    journal: false,
    eventMonth: 5,
    venue: 'Unknown Conf',
    roles: ['Program Committee'],
    role: 'Program Committee',
    url: undefined,
    cycles: [],
  };
  const html = servicePatch(unknown, 2024, 2, 0, 2026);
  assert.match(html, /ICLR &amp; &lt;Workshop>/);
  assert.match(html, /SERVICE/);
  assert.match(html, /calc\(h \+ 42\)/);
});

test('parseAcademicServices validates month cycles, eventMonth bounds, and non-empty roles', () => {
  assert.throws(() =>
    parseAcademicServices({
      sections: [
        {
          type: 'conferences',
          label: 'Conferences',
          items: [{ venue: 'Test', roles: [], year: 2026 }],
        },
      ],
    })
  );
  assert.throws(() =>
    parseAcademicServices({
      sections: [
        {
          type: 'conferences',
          label: 'Conferences',
          items: [{ venue: 'Test', roles: ['Reviewer'], year: 2026, eventMonth: 13 }],
        },
      ],
    })
  );
  assert.throws(() =>
    parseAcademicServices({
      sections: [
        {
          type: 'conferences',
          label: 'Conferences',
          items: [{ venue: 'Test', roles: ['Reviewer'], year: 2026, cycle: 'Smarch' }],
        },
      ],
    })
  );
});
