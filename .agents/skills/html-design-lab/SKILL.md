---
name: html-design-lab
description: Scaffold local HTML design comparators, responsive studies, and interactive review tools for petepittawat.dev. Use for disposable browser experiments before implementing a design or adding it to the maintained design library.
---

# HTML design lab

From the repository root, run one of these commands with a fresh kebab-case name.

```sh
node .agents/skills/html-design-lab/scripts/new.mjs comparator journey
node .agents/skills/html-design-lab/scripts/new.mjs tool type-scale
```

Open the printed file URL. The [working template](assets/lab.html) also opens directly. Both use the checkout’s tokens, palette and local fonts after `pnpm install`. Edit the generated copy in `output/design-lab/`. Keep the shared template generic.

- **Comparator** — State the question in the heading. Replace the example sections with named alternatives. Give each a stable fragment ID and a short `data-label`. The toolbar and number shortcuts follow document order. Share the same content, assets and surrounding context so the design difference is clear. Use production styles where possible.
- **Tool** — Keep one live specimen. Replace the example width control or extend the form with labeled inputs, visible values and a reset. Update the specimen on input. Use an iframe for true viewport media queries. A constrained container only tests wrapping and container queries.
- **Review** — Check 390 and 1200 px, both themes, keyboard controls and direct fragment links. Try long English and Thai copy when relevant. Keep review chrome outside the specimen. For scripted motion, honor reduced motion and stop animation loops while hidden or paused.
- **Handoff** — Share the generated path and relevant fragments. Summarize the tradeoff for each alternative. Move approved work to the site or `docs/app` and record lasting decisions in `docs/brand/README.md` when appropriate. Leave generated studies out of commits.
