# Content link audit · 14 December 2026

This snapshot predates subsequent link fixes. Recheck each URL before making changes.

Checked 315 distinct external URLs from MDX and JSON under `src/content/` with public GET requests, following redirects and retrying failures. Checked local links and assets against a fresh Astro build. No broken local content links found. HTTP success alone cannot establish that a page still contains the intended material.

Candidate replacements returned HTTP 200. The DartPad page and its GitHub gist both responded, but the example was not run. Source locations are relative to `src/content/`.

## HTTP errors (9)

- **400** · `blog/en/clustering.mdx:59`, `blog/th/clustering.mdx:62`
  <https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Global-Diversity-of-Sponges-%28Porifera%29-pone.0035105.s008.tif/lossy-page1-2048px-Global-Diversity-of-Sponges-%28Porifera%29-pone.0035105.s008.tif.jpg>
  Suggested replacement → <https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Global-Diversity-of-Sponges-%28Porifera%29-pone.0035105.s008.tif/lossy-page1-1280px-Global-Diversity-of-Sponges-%28Porifera%29-pone.0035105.s008.tif.jpg>
- **400** · `blog/en/clustering.mdx:82`, `blog/th/clustering.mdx:82`
  <https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Hierarchical_clustering_simple_diagram.svg/2560px-Hierarchical_clustering_simple_diagram.svg.png>
  Suggested replacement → <https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Hierarchical_clustering_simple_diagram.svg/1280px-Hierarchical_clustering_simple_diagram.svg.png>
- **404** · `blog/en/dart-write-better-code-with-analysis-option-file.mdx:78`, `blog/th/dart-write-better-code-with-analysis-option-file.mdx:94`
  <https://dart-lang.github.io/linter/lints/>
  Suggested replacement → <https://dart.dev/tools/linter-rules>
- **404** · `blog/en/python-flask-wtform.mdx:51`, `blog/th/python-flask-wtform.mdx:53`
  <https://flask-wtf.readthedocs.io/en/stable/>
  Suggested replacement → <https://flask-wtf.readthedocs.io/en/1.2.x/>
- **404** · `projects/projects.json:147`
  <https://github.com/Pittawat2542/mmllmad>
- **404** · `projects/projects.json:156`
  <https://github.com/Pittawat2542/dashcam-driving-data-gen>
- **404** · `talks/talks.json:149`
  <https://superai.aiat.or.th/exhibition/>
- **404** · `talks/talks.json:233`
  <https://eventyay.com/e/4c0e0c27/session/9811>
- **404** · `talks/talks.json:84`
  <https://eventyay.com/e/88882f3e/session/10212>

## DNS failures (4)

- **Host did not resolve** · `blog/en/dart-sound-null-safety.mdx:76`, `blog/th/dart-sound-null-safety.mdx:69`
  <https://nullsafety.dartpad.dev/3d9c1769de7912c654bc5d132aff60ac>
  Suggested replacement → <https://dartpad.dev/?id=3d9c1769de7912c654bc5d132aff60ac>
- **Host did not resolve** · `blog/en/review-line-developer-day-2020-the-past-and-future-of-machine-learning-research.mdx:146`, `blog/th/review-line-developer-day-2020-the-past-and-future-of-machine-learning-research.mdx:209`
  <https://linedevday.linecorp.com/2020/en/sessions/6613>
- **Host did not resolve** · `blog/th/flutter-whats-new-in-1-20.mdx:44`
  <https://gallery.flutter.dev/#/>
- **Host did not resolve** · `talks/talks.json:185`
  <https://sitevent.sit.kmutt.ac.th/aihack2025/>

## Missing section anchors (2)

- **Page loads, anchor absent** · `blog/en/dart-cascade-notation.mdx:70`, `blog/th/dart-cascade-notation.mdx:72`
  <https://dart.dev/guides/language/language-tour#cascade-notation->
  Suggested replacement → <https://dart.dev/language/operators#cascade-notation>
- **Page loads, anchor absent** · `blog/en/js-event-bubbling-capture.mdx:114`, `blog/th/js-event-bubbling-capture.mdx:117`
  <https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events#event_bubbling_and_capture>
  Suggested replacement → <https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling>

## Redirect worth reviewing (1)

- **Lands on the general Flutter performance page** · `blog/en/flutter-whats-new-in-1-20.mdx:56`, `blog/th/flutter-whats-new-in-1-20.mdx:61`
  <https://flutter.dev/docs/perf/rendering/shader>

## Unverified destinations (27)

- **403 Forbidden** · `blog/en/flutter-engage-2021-prediction.mdx:48`, `blog/th/flutter-engage-2021-prediction.mdx:46`
  <https://medium.com/dartlang/preparing-the-dart-and-flutter-ecosystem-for-null-safety-e550ce72c010>
- **403 Forbidden** · `blog/en/flutter-whats-new-in-1-17.mdx:16`, `blog/th/flutter-whats-new-in-1-17.mdx:16`
  <https://medium.com/flutter/flutter-spring-2020-update-f723d898d7af>
- **403 Forbidden** · `blog/en/flutter-whats-new-in-1-17.mdx:30`, `blog/en/flutter-whats-new-in-1-17.mdx:34`, `blog/en/flutter-whats-new-in-1-17.mdx:46`, `blog/th/flutter-whats-new-in-1-17.mdx:30`, `blog/th/flutter-whats-new-in-1-17.mdx:34`, `blog/th/flutter-whats-new-in-1-17.mdx:46`
  <https://medium.com/flutter/announcing-flutter-1-17-4182d8af7f8e>
- **403 Forbidden** · `blog/en/pub-dev-new-version-jul-2020.mdx:20`, `blog/th/pub-dev-new-version-jul-2020.mdx:20`
  <https://www.npmjs.com>
- **403 Forbidden** · `blog/en/pub-dev-new-version-jul-2020.mdx:39`, `blog/th/pub-dev-new-version-jul-2020.mdx:43`
  <https://medium.com/dartlang/pub-dev-redesign-747406dcb486>
- **403 Forbidden** · `blog/en/the-common-language-of-knowledge.mdx:160`, `blog/th/the-common-language-of-knowledge.mdx:174`
  <https://www.britannica.com/science/history-of-science/Greek-science>
- **Challenge or cookie redirect** · `blog/en/the-common-language-of-knowledge.mdx:164`, `blog/th/the-common-language-of-knowledge.mdx:178`
  <https://www.nature.com/articles/323533a0>
- **403 Forbidden** · `blog/th/wisdom.mdx:111`
  <https://www.researchgate.net/publication/254311648_Sophia_and_Phronesis_in_Psychology_Philosophy_and_Traditional_Wisdom_INTRODUCTION>
- **TLS certificate error** · `blog/th/wisdom.mdx:36`
  <https://dictionary.orst.go.th>
- **202 Accepted** · `projects/projects.json:174`
  <https://ieeexplore.ieee.org/document/10333206>
- **403 Forbidden** · `publications/publications.json:142`, `projects/projects.json:120`
  <https://www.cell.com/heliyon/fulltext/S2405-8440(24)11972-X>
- **403 Forbidden** · `publications/publications.json:159`
  <https://www.cell.com/heliyon/fulltext/S2405-8440(24)08961-8>
- **202 Accepted** · `publications/publications.json:238`
  <https://ieeexplore.ieee.org/document/10810536>
- **202 Accepted** · `publications/publications.json:285`
  <https://ieeexplore.ieee.org/document/10760474>
- **202 Accepted** · `publications/publications.json:301`
  <https://ieeexplore.ieee.org/document/10645609>
- **202 Accepted** · `publications/publications.json:325`, `projects/projects.json:182`
  <https://ieeexplore.ieee.org/document/10645646>
- **202 Accepted** · `publications/publications.json:348`, `projects/projects.json:179`
  <https://ieeexplore.ieee.org/document/10645641>
- **403 Forbidden** · `publications/publications.json:367`
  <https://dl.acm.org/doi/10.1145/3649921.3656991>
- **202 Accepted** · `publications/publications.json:384`
  <https://ieeexplore.ieee.org/document/10588799>
- **202 Accepted** · `publications/publications.json:408`
  <https://ieeexplore.ieee.org/document/10584130>
- **Challenge or cookie redirect** · `publications/publications.json:43`
  <https://openreview.net/forum?id=CGGLbPh6qb>
- **403 Forbidden** · `publications/publications.json:432`
  <https://dl.acm.org/doi/abs/10.1145/3628454.3628456>
- **403 Forbidden** · `publications/publications.json:453`
  <https://dl.acm.org/doi/abs/10.1145/3628454.3629551>
- **403 Forbidden** · `publications/publications.json:62`
  <https://www.tandfonline.com/doi/10.1080/10749357.2023.2165273>
- **403 Forbidden** · `publications/publications.json:73`
  <https://www.tandfonline.com/doi/10.1080/10447318.2025.2528993>
- **202 Accepted** · `publications/publications.json:90`, `projects/projects.json:38`
  <https://ieeexplore.ieee.org/document/10840256>
- **403 Forbidden** · `talks/talks.json:166`
  <https://cmkl.ac.th/news-events/agentic-ai-for-healthcare-hackathon>
