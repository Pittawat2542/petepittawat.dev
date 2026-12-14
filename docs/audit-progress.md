# Maintenance audit · 575a56a7

The comparison command is `node scripts/browser/compare.mjs BASE_DIST CANDIDATE_DIST`.
Use independently built production directories. Review PNGs and both inventory JSON files under output/playwright/compare. Run the site and library browser entry points for motion and interaction coverage.

| Phase | Evidence or remaining work                                                                                                                                                       |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | 90 site and 60 library tests passed after splitting by feature. Browser comparison, independent builds, library and cross-engine jobs in regression.yml. Remote jobs require CI. |
| 1     | Regression cases in site-regressions and translation tests. All seven failed on the original implementation.                                                                     |
| 2     | Typography, primitive fallbacks, literal review                                                                                                                                  |
| 3     | Listing, anchors, series, tags, translations, profiles, selected work and search types                                                                                           |
| 4     | Homepage, About, editorial lists, reading, search and primitive styles                                                                                                           |
| 5     | Choice navigation, forms, search session, outline, measurement and Card types                                                                                                    |
| 6     | Frontmatter, generation inputs, artwork and delivery policy                                                                                                                      |
| 7     | Verify dynamic and preview usage before deletion. Compare output sizes.                                                                                                          |
| 8     | Preview parity, historical studies, architecture guide and closing inventory                                                                                                     |
