# Video Assets (`static/videos/`)

This folder contains **22 faststart-optimized H.264 (`yuv420p`) MP4 videos** plus WebVTT closed captions (`~33 MB` total), with metadata stripped (`-map_metadata -1`):

## 1. Narrated Presentation Video (`#presentation-video`)
- `pa_drm_presentation.mp4` (`1280×720`, `8:04`, loudnorm-adjusted audio `-16 LUFS`, `+faststart`)
- `pa_drm_presentation.vtt` (55 timed English closed-caption cues aligned to the 13 segments)

## 2. Real-World Franka Panda Trial Videos (`#demonstration` — default view, 1080p)
| Object | Empty-Hand (EH) | Fixed Inflation (FI) | PA-DRM / Ours (PP) |
| :--- | :--- | :--- | :--- |
| **Zebra** | `real_zebra_eh.mp4` | `real_zebra_fi.mp4` | `real_zebra_pp.mp4` |
| **Bottle** | `real_bottle_eh.mp4` | `real_bottle_fi.mp4` | `real_bottle_pp.mp4` |
| **Cow** | `real_cow_eh.mp4` | `real_cow_fi.mp4` | `real_cow_pp.mp4` |

## 3. MuJoCo Simulation Trial Videos (`#demonstration` — simulation toggle, `720×480`)
| Task | Empty-Hand (EH) | Fixed Inflation (FI) | PA-DRM / Ours (PP) |
| :--- | :--- | :--- | :--- |
| **Zebra** | `sim_zebra_eh.mp4` | `sim_zebra_fi.mp4` | `sim_zebra_pp.mp4` |
| **Cow** | `sim_cow_eh.mp4` | `sim_cow_fi.mp4` | `sim_cow_pp.mp4` |
| **Cat** | `sim_cat_eh.mp4` | `sim_cat_fi.mp4` | `sim_cat_pp.mp4` |
| **Knife** | `sim_knife_eh.mp4` | `sim_knife_fi.mp4` | `sim_knife_pp.mp4` |
