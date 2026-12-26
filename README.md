# Zhenye Lou · 娄臻烨

[Homepage](https://leonlou921.github.io/) · [中文版](https://leonlou921.github.io/?lang=zh)

A bilingual academic portfolio with a static HTML entry point. All images, the Latin font and the two public CVs are served from this repository. No build, third-party scripts or API keys are needed.

## Preview

Open `index.html` directly or run `python3 -m http.server 8000` in the project root and visit `http://localhost:8000`.

## Editing

- Edit both language blocks in `index.html`. Keep matching IDs on project links and their dialogs so direct links such as `#authoring`, `#motion` and `#evaluation` resolve.
- A publication is an `article.paper` with a venue, authors, source links and a BibTeX template. Set `data-kind` to `journal` or `conference` and add the `selected` class for a featured entry. HRMedSeg and HER-Seg share an arXiv identifier.
- The two public CVs live in `assets/Zhenye-Lou-CV.pdf` and `assets/Zhenye-Lou-CV-zh.pdf`. Check links and contact information in both versions before publishing.
- `script.js` handles navigation, language, theme, the original photos and publication controls. `field.js` renders the separate decorative background. It stops off screen and supports reduced motion.
- The three project covers are concept illustrations. The gallery uses the original JPEG files. Inter is distributed under the [SIL Open Font License](assets/OFL-Inter.txt).

## Interactive projects

`demos.js` drives the custom SVG character, exploded rig, turn-taking and blink comparison directly in the browser. These are scripted teaching examples and are independent of the production agents. No camera, audio input, inference API or user data is involved. Each animation can be paused. Offscreen animations and animations behind modal dialogs pause automatically. The original three cover illustrations remain in the detail dialogs.

The permanent project anchors are `#yigou`, `#authoring`, `#motion` and `#evaluation`. The corresponding reading dialogs use the same names with a `-notes` suffix.

## Figures and results

- [HER-Seg, v2](https://arxiv.org/pdf/2504.06205v2#page=6) by Qing Xu, Zhenye Lou et al. The demo uses the full Figure 4, shown in CSS windows. The two selectable models correspond to columns 7 and 2, respectively. Values in Table I are dataset scores. The 0.59 GB training memory and 9.39 GFLOPs inference figures refer to 1,024 × 1,024 images.
- [NuSegDG, v3](https://arxiv.org/pdf/2408.11787v3#page=10) by Zhenye Lou, Qing Xu et al. Semantic and instance modes use Figures 2 and 3. The numbers come from target-domain Tables 2 and 4, ordered S1 to S4 as specified in section 4. The figures use different examples. All three new figures use lossless WebP encoding.


[MicroBT](https://bmvc2026.bmva.org/proceedings/papers/paper_00175/) is a BMVC 2026 paper by Zhenye Lou and colleagues. The three examples in the interactive panel are windows into Figure 4. The counts in `script.js` are case-specific. The values below them are averages across three tumor types from Tables 1 and 2. The original comparison is in `assets/microbt-fig4.png`.

## Deployment

The existing GitHub Pages workflow deploys the repository root on a push to the default branch. Check the live English and Chinese views, especially layout on small screens, project links and both CV downloads.
