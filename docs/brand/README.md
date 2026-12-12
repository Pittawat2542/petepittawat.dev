# Redesign decisions

## 01 · Browline and Pittawat Blue

Approved on 12 December 2026. This is the starting point for future work on petepittawat.dev.

**Browline** uses the two Ps in PetePittawat. Each P turns 90° clockwise. The stems meet to form the bridge. Use the [transparent mark](pete-mark.svg) or [square icon](pete-icon.svg) with the lowercase wordmark `petepittawat.dev` at weight 500.

**Pittawat Blue** is the solid color `#2C61CE` (RGB 44, 97, 206), previously called Light Mix. Keep the logo tile and primary controls the same blue in both themes. Pair them with white lettering. The secondary palette can evolve as the redesign progresses.

| Role            | CSS source                                           | Light   | Dark    |
| --------------- | ---------------------------------------------------- | ------- | ------- |
| Primary         | `--pittawat-blue`                                    | #2C61CE | #2C61CE |
| Button hover    | `--brand-hover`                                      | #2351AE | #2351AE |
| Links and focus | `--pittawat-blue` / `--brand-link-dark`              | #2C61CE | #9FBBEE |
| Selection       | `--brand-light-selection` / `--brand-dark-selection` | #E9EFFC | #19315F |

The [palette](../../src/styles/brand.css) mixes the primary with white or black in OKLab for interaction states. Text, borders and surfaces retain its hue at lower chroma. Mint, violet and amber use hue offsets and different lightness levels for each theme. Review the [design system](../design-system.html#colors) for the full palette, contrast values and CSS export.

**Motion** starts with one upright P. It splits into two, then both turn clockwise and settle together at the bridge. The [shared spring](../../src/scripts/browline.js) plays once on hover or keyboard focus and takes 880 ms. The complete glasses are visible at rest, with reduced motion and without JavaScript.

Run `pnpm generate-favicons` to regenerate browser and app icons from the approved SVGs. The [original screen captures](../screen-layouts.html) and [previous design notes](https://github.com/Pittawat2542/petepittawat.dev/blob/5e544a93ef9eba87d9d67643e84f32c63bbf6f81/docs/petepittawat.md) document the site before this decision.
