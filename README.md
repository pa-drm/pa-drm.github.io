# PA-DRM Project Page (AAAI 2027)

Static academic project website for **"Payload-Aware Post-Grasp Planning for Open-Vocabulary Manipulation" (PA-DRM)**, modeled after [Academic Project Page Template](https://github.com/eliahuhorwitz/Academic-project-page-template) and configured for **`https://pa-drm.github.io/`**.

## Key Sections & Features

1. **Publication Header (`#overview`)**: Paper title, authors (`Weibing Li*`, `Yuhang Wang`, `Yehui Li` — `Sun Yat-sen University`), AAAI 2027 venue line, and uniform action links (`Paper`, `arXiv`, `Supplement`, `Video`, `Slides`, `Code`, `BibTeX`).
2. **Video Presentation (`#presentation-video`)**: Full `8:04` 720p narrated walkthrough (`pa_drm_presentation.mp4`) rendered via Plyr right below the header with seekbar chapter markers, opt-in WebVTT English subtitles (`pa_drm_presentation.vtt`), and downloadable Beamer slides (`static/pdfs/slides.pdf`).
3. **Experiment Demonstrations & TL;DR (`#demonstration`)**:
   - **Real-World Franka Panda (9 × 1080p MP4s)**: `Zebra`, `Bottle`, `Cow` comparing `Empty-Hand (EH)`, `Fixed Inflation (FI)`, and `PA-DRM (Ours)` side by side with Plyr controls.
   - **MuJoCo Simulation (12 × 480p MP4s)**: `Zebra`, `Cow`, `Cat`, `Knife` across `EH`, `FI`, and `PA-DRM (Ours)`.
   - Concise **TL;DR** summary directly below the video comparison.
4. **Abstract (`#abstract`)**: Full camera-ready paper abstract.
5. **Motivation (`#motivation`)**: The post-grasp execution-feasibility gap with click-to-zoom `motivation.png`.
6. **Method (`#method`)**: PA-DRM system architecture (`framework.png`) and 4-component breakdown (payload proxy $\hat{P}$, intent-constrained goal selection $\mathcal{G}$, consistent DRM planning, and cross-stage failure feedback $c_{\mathrm{A1}}$).
7. **Experiments (`#results`)**:
   - **Quantitative Results**: Tabbed `booktabs`-style tables covering all 5,565 evaluated trials (Tables 3, 2, and 4).
   - **Qualitative Simulation Comparison (`#simulation`)**: Interactive before/after drag slider across 6 shelf tasks (`zebra`, `cracker`, `cow`, `knife`, `mug`, `drill`) plus full 6-pair overview figure.
   - **Real-World Franka Panda Validation (`#hardware`)**: Physical workspace and `w/o PA` vs. `with PA` qualitative figures.
8. **BibTeX (`#BibTeX`) & Footer**: Copy-to-clipboard citation block and standard Academic Project Page / Nerfies / CC BY-SA 4.0 footer.

---

## 1. Pre-Publish Checklist (`TODO` Items)

Before pushing updates to `pa-drm/pa-drm.github.io`, check these optional items in `index.html`, `static/pdfs/`, and `static/videos/`:

- [ ] **Code Repository URL**: Currently the **Code** button links to the `https://github.com/pa-drm` organization page. Update it in `index.html` once the code repository is created under `pa-drm`.
- [ ] **arXiv Link**: Update the **arXiv** button URL once the preprint is live (or remove the button if not applicable).
- [ ] **Camera-Ready PDFs & Slides/Talk Video**: Currently `static/pdfs/paper.pdf`, `static/pdfs/supplement.pdf`, `static/pdfs/slides.pdf`, and Slide 1/Slide 12 of `static/videos/pa_drm_presentation.mp4` still use the anonymous submission PDF/slides builds. Swap in the de-anonymized camera-ready PDFs and slides before public release if desired.

---

## 2. Local Preview

From inside `project_page/`, either a static server with HTTP `206 Partial Content` Range support or Python's built-in HTTP server will work cleanly:

```bash
npx --yes serve -l 8000 .
# or
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser. When running under a server without `Accept-Ranges: bytes` (such as `python3 -m http.server`), `static/js/index.js` automatically detects this and loads active videos via seekable in-memory `blob:` URLs so dragging Plyr progress bars works smoothly both locally and on GitHub Pages.

---

## 3. Deploy to `pa-drm/pa-drm.github.io`

Copy `project_page/` into a clean standalone upload directory so its root (`index.html`, `.nojekyll`, `static/`) pushes directly to `https://github.com/pa-drm/pa-drm.github.io`:

```bash
mkdir -p ~/pa-drm-site
rsync -av --delete /path/to/project_page/ ~/pa-drm-site/
cd ~/pa-drm-site
git init -b main
git add .
git commit -m "Initial PA-DRM project page"
git remote add origin https://github.com/pa-drm/pa-drm.github.io.git
git push -u origin main
```

Then open `https://github.com/pa-drm/pa-drm.github.io` → **Settings** → **Pages**, confirm **Source** is `Deploy from a branch`, **Branch** is `main`, folder is `/ (root)`, wait 1–2 minutes for the GitHub Actions deployment to complete, and visit **`https://pa-drm.github.io/`**.

*(Note: `.nojekyll` is already included at the root so GitHub Pages serves static assets directly without Jekyll processing.)*
