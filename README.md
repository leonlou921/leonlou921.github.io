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

## Research spotlight

[MicroBT](https://bmvc2026.bmva.org/proceedings/papers/paper_00175/) is a BMVC 2026 paper by Zhenye Lou and colleagues. The three examples in the interactive panel are windows into Figure 4. The counts in `script.js` are case-specific. The values below them are averages across three tumor types from Tables 1 and 2. The original comparison is in `assets/microbt-fig4.png`.

## Deployment

The existing GitHub Pages workflow deploys the repository root on a push to the default branch. Check the live English and Chinese views, especially layout on small screens, project links and both CV downloads.
