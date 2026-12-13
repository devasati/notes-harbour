# Prototype dependencies and licences

What the prototype bundles (in `engine/vendor`, `engine/fonts`, `engine/icons`), with versions found in the files and licences found in their licence files. This matters for a **paid product**: permissive licences are fine to ship, but each needs its notice included (CLAUDE.md §5, component 20). Final choices for the new app are made in its own ADRs; this is the as-is record.

## Libraries

| Library                          | Version (from the bundle)              | Licence                                                                            | Used for                                          | Paid product?                                    |
| -------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------ |
| markdown-it                      | 14.1.0                                 | MIT                                                                                | Markdown parsing                                  | ✅ with notice                                   |
| markdown-it-footnote, -sub, -sup | (minified, version not stated)         | MIT                                                                                | footnotes, `~sub~`, `^sup^`                       | ✅ with notice                                   |
| KaTeX                            | 0.16.11                                | MIT                                                                                | maths rendering (+ bundled KaTeX fonts)           | ✅ with notice                                   |
| highlight.js                     | 11.10.0 (+ Dart language pack)         | BSD-3-Clause                                                                       | code highlighting                                 | ✅ with notice                                   |
| DOMPurify                        | 3.1.7                                  | Apache-2.0 or MPL-2.0 (dual)                                                       | HTML sanitising                                   | ✅ with notice                                   |
| Mermaid                          | 11.4.0                                 | MIT (bundles third-party code, e.g. d3/dagre, under their own permissive licences) | diagrams                                          | ✅ with notices (bundle notices to be collected) |
| PDF.js                           | version string "6.4.299" in the bundle | Apache-2.0                                                                         | PDF rendering and text extraction                 | ✅ with notice                                   |
| — PDF.js cmaps                   | —                                      | Adobe (permissive, notice required)                                                | CJK fonts mapping                                 | ✅ with notice                                   |
| — PDF.js standard fonts          | —                                      | Foxit (BSD-style), Liberation (SIL OFL)                                            | standard PDF fonts                                | ✅ with notices                                  |
| — PDF.js wasm decoders           | —                                      | JBIG2 (BSD-style, PDFium), OpenJPEG (BSD-2), qcms (MIT)                            | image decoding, colour                            | ✅ with notices                                  |
| — PDF.js ICC profiles            | —                                      | CC0                                                                                | colour profiles                                   | ✅                                               |
| Python standard library          | —                                      | PSF                                                                                | the local server (no third-party Python packages) | not shipped in the desktop app                   |

**No copyleft (GPL/AGPL) code found.** All licence files are present in `engine/vendor/*/`.

## Fonts

| Font                                   | Licence                   | Notes                                                                                                                     |
| -------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Shantell Sans 400/700 (`engine/fonts`) | SIL Open Font License 1.1 | **The licence file is not in `engine/fonts/`** — add it when the font is bundled in the product. Free for commercial use. |
| Georgia, system-ui                     | system fonts              | not bundled                                                                                                               |

## Icon library (`engine/icons`, ~7,000 SVGs)

**Not audited in detail: the owner will provide the icon set and its terms when the Icons feature is built.** For the record, `NOTICE.md` lists the sources, and the shipped terms already show the topic needs care in a paid product:

| Set                | Source                                                    | Note                                                                                                                                                                                   |
| ------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AWS (736)          | AWS Architecture Icons                                    | provider terms; review before shipping                                                                                                                                                 |
| Azure (630)        | Azure Public Service Icons V24 (terms PDF + FAQ included) | the FAQ says icons **may not be rotated or modified**, should be **labelled with the service name**, and may only represent the Microsoft product — the prototype allows rotating them |
| Google Cloud (26)  | category icons                                            | provider terms; review before shipping                                                                                                                                                 |
| Tech logos (3,466) | Simple Icons                                              | SVG data CC0, but **brand logos are trademarks** with their own guidelines                                                                                                             |
| General (2,159)    | Lucide                                                    | ISC (permissive); also used for the prototype's own toolbar icons                                                                                                                      |

## Own assets

| Asset                                                     | Notes                                                                                     |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `engine/img/logo.svg`, `logo-mark.svg`, `logo-source.svg` | Notes Harbour logo (owner's). Colours will need updating to the brand palette (ADR-0004). |

## Action items for the product (later stages)

1. Keep a **third-party notices** file in the product (all libraries above that ship) and an "Open-source licences" screen in About.
2. Collect Mermaid's bundled third-party notices if Mermaid ships.
3. Add the OFL licence file with Shantell Sans.
4. Icons: decide with the owner's supplied set and terms (and remove rotation for logos whose terms forbid it).
